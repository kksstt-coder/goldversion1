CREATE OR REPLACE FUNCTION public.submit_withdrawal_order(
  p_wallet_address text,
  p_order_id text,
  p_method text,
  p_amount numeric,
  p_fee numeric,
  p_network text DEFAULT '',
  p_to_address text DEFAULT '',
  p_bank_name text DEFAULT '',
  p_account_holder text DEFAULT '',
  p_account_number text DEFAULT '',
  p_daily_limit numeric DEFAULT NULL,
  p_daily_count integer DEFAULT NULL
) RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_profile_id bigint;
  v_owner bigint;
  v_balance numeric;
  v_id bigint;
  v_today_sum numeric;
  v_today_count integer;
BEGIN
  IF p_amount IS NULL OR p_amount <= 0 OR p_fee IS NULL OR p_fee < 0 OR p_fee >= p_amount THEN
    RAISE EXCEPTION 'INVALID_AMOUNT';
  END IF;

  SELECT id INTO v_profile_id FROM public.profiles WHERE wallet_address = p_wallet_address LIMIT 1;
  IF v_profile_id IS NULL THEN RAISE EXCEPTION 'NO_ACCOUNT'; END IF;

  -- Same lock as start_trade_order, so a trade and a withdrawal cannot spend the same money.
  PERFORM pg_advisory_xact_lock(v_profile_id);

  -- A repeated request finds the first order instead of taking the money twice.
  SELECT profile_id INTO v_owner FROM public.withdrawal_orders WHERE "orderId" = p_order_id;
  IF FOUND THEN
    IF v_owner <> v_profile_id THEN RAISE EXCEPTION 'DUPLICATE_ORDER'; END IF;
    RETURN p_order_id;
  END IF;

  SELECT COALESCE(sum(amount), 0), count(*) INTO v_today_sum, v_today_count
    FROM public.withdrawal_orders
   WHERE profile_id = v_profile_id
     AND status <> 'rejected'
     AND "requestedAt" >= date_trunc('day', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC';
  IF p_daily_limit IS NOT NULL AND v_today_sum + p_amount > p_daily_limit THEN
    RAISE EXCEPTION 'DAILY_LIMIT';
  END IF;
  IF p_daily_count IS NOT NULL AND v_today_count >= p_daily_count THEN
    RAISE EXCEPTION 'DAILY_COUNT';
  END IF;

  SELECT COALESCE(sum(amount_usd), 0) INTO v_balance
    FROM public.wallet_ledger WHERE profile_id = v_profile_id;
  IF v_balance < p_amount THEN RAISE EXCEPTION 'INSUFFICIENT_BALANCE'; END IF;

  INSERT INTO public.withdrawal_orders
    (profile_id, "orderId", method, coin, network, "walletAddress", "bankName", "accountHolder", "accountNumber", amount, fee)
  VALUES
    (v_profile_id, p_order_id, p_method,
     CASE WHEN p_method = 'crypto' THEN 'USDT' ELSE '' END,
     p_network, p_to_address, p_bank_name, p_account_holder, p_account_number, p_amount, p_fee)
  RETURNING id INTO v_id;

  INSERT INTO public.wallet_ledger (profile_id, amount_usd, entry_type, reference)
  VALUES (v_profile_id, -p_amount, 'withdrawal_hold', 'withdrawal:' || v_id || ':hold');

  RETURN p_order_id;
END;
$function$;

REVOKE ALL ON FUNCTION public.submit_withdrawal_order(text,text,text,numeric,numeric,text,text,text,text,text,numeric,integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_withdrawal_order(text,text,text,numeric,numeric,text,text,text,text,text,numeric,integer) TO service_role;

-- Unchanged apart from releasing the amount held at submission when a withdrawal is finished.
CREATE OR REPLACE FUNCTION public.admin_order_action(p_kind text, p_id bigint, p_action text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  d public.deposit_orders;
  w public.withdrawal_orders;
  next_status text;
  balance numeric;
BEGIN
  IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Admin access required' USING ERRCODE='42501'; END IF;
  IF p_kind='deposits' THEN
    SELECT * INTO d FROM public.deposit_orders WHERE id=p_id FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'Order not found'; END IF;
    IF d.status<>'pending' OR p_action NOT IN ('approved','rejected') THEN RAISE EXCEPTION 'Order is no longer pending'; END IF;
    PERFORM 1 FROM public.profiles WHERE id=d.profile_id FOR UPDATE;
    IF p_action='approved' THEN
      INSERT INTO public.wallet_ledger(profile_id,amount_usd,entry_type,reference) VALUES(d.profile_id,d.usd_amount,'deposit','deposit:'||d.id);
    END IF;
    UPDATE public.deposit_orders SET status=p_action,"handledAt"=now(),handled_by=auth.uid() WHERE id=d.id;
  ELSIF p_kind='withdrawals' THEN
    SELECT * INTO w FROM public.withdrawal_orders WHERE id=p_id FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'Order not found'; END IF;
    IF NOT ((p_action='approve' AND w.status IN ('pending','processing'))
         OR (p_action='complete' AND w.status IN ('processing','approved'))
         OR (p_action='reject' AND w.status IN ('pending','processing','approved'))
         OR (p_action='processing' AND w.status='pending')
         OR (p_action='verify' AND w.status='pending' AND NOT w."verificationRequested")) THEN
      RAISE EXCEPTION 'Action is not allowed for current status';
    END IF;
    next_status:=CASE p_action WHEN 'approve' THEN 'completed' WHEN 'complete' THEN 'completed' WHEN 'reject' THEN 'rejected' WHEN 'processing' THEN 'processing' ELSE w.status END;
    PERFORM 1 FROM public.profiles WHERE id=w.profile_id FOR UPDATE;
    IF next_status IN ('completed','rejected') THEN
      INSERT INTO public.wallet_ledger(profile_id,amount_usd,entry_type,reference)
      SELECT h.profile_id,-h.amount_usd,'withdrawal_hold','withdrawal:'||w.id||':release'
        FROM public.wallet_ledger h WHERE h.reference='withdrawal:'||w.id||':hold';
    END IF;
    IF next_status='completed' THEN
      SELECT COALESCE(sum(amount_usd),0) INTO balance FROM public.wallet_ledger WHERE profile_id=w.profile_id;
      IF balance<w.amount THEN RAISE EXCEPTION 'Insufficient USD balance'; END IF;
      INSERT INTO public.wallet_ledger(profile_id,amount_usd,entry_type,reference) VALUES(w.profile_id,-w.amount,'withdrawal','withdrawal:'||w.id);
    END IF;
    UPDATE public.withdrawal_orders
       SET status=next_status,
           "transferStatus"=CASE next_status WHEN 'completed' THEN 'success' WHEN 'rejected' THEN 'failed' ELSE "transferStatus" END,
           "completedAt"=CASE WHEN next_status IN ('completed','rejected') THEN now() ELSE "completedAt" END,
           handled_by=auth.uid(),
           "verificationRequested"=("verificationRequested" OR p_action='verify')
     WHERE id=w.id;
  ELSE
    RAISE EXCEPTION 'Invalid order type';
  END IF;
  INSERT INTO public.admin_audit_logs(actor_id,entity,entity_id,action) VALUES(auth.uid(),p_kind,p_id::text,p_action);
END
$function$;