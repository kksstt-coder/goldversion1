CREATE OR REPLACE FUNCTION public.submit_withdrawal_order(
  p_wallet_address text,
  p_order_id text,
  p_method text,
  p_amount numeric,
  p_fee numeric,
  p_signed boolean DEFAULT false,
  p_network text DEFAULT ''::text,
  p_to_address text DEFAULT ''::text,
  p_bank_name text DEFAULT ''::text,
  p_account_holder text DEFAULT ''::text,
  p_account_number text DEFAULT ''::text,
  p_daily_limit numeric DEFAULT NULL::numeric,
  p_daily_count integer DEFAULT NULL::integer
)
RETURNS text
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

  IF NOT EXISTS (
    SELECT 1 FROM public.kyc_submissions
     WHERE profile_id = v_profile_id AND status = 'approved'
  ) THEN
    RAISE EXCEPTION 'KYC_REQUIRED';
  END IF;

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
    (profile_id, "orderId", method, coin, network, "walletAddress", "bankName", "accountHolder", "accountNumber", amount, fee, note)
  VALUES
    (v_profile_id, p_order_id, p_method,
     CASE WHEN p_method = 'crypto' THEN 'USDT' ELSE '' END,
     p_network, p_to_address, p_bank_name, p_account_holder, p_account_number, p_amount, p_fee, '')
  RETURNING id INTO v_id;

  INSERT INTO public.wallet_ledger (profile_id, amount_usd, entry_type, reference)
  VALUES (v_profile_id, -p_amount, 'withdrawal_hold', 'withdrawal:' || v_id || ':hold');

  RETURN p_order_id;
END;
$function$;