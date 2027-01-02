CREATE TABLE public.kyc_submissions (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  profile_id bigint NOT NULL REFERENCES public.profiles(id),
  full_name text NOT NULL,
  document_type text NOT NULL CHECK (document_type IN ('nrc','passport','driving_license')),
  document_number text NOT NULL,
  front_path text NOT NULL,
  back_path text,
  selfie_path text NOT NULL,
  wallet_signed boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  note text NOT NULL DEFAULT '',
  handled_by uuid,
  handled_at timestamptz,
  submitted_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.kyc_submissions TO authenticated;
GRANT ALL ON public.kyc_submissions TO service_role;
ALTER TABLE public.kyc_submissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY kyc_admin_read ON public.kyc_submissions FOR SELECT TO authenticated
  USING (public.has_role((SELECT auth.uid()), 'admin'));
CREATE INDEX kyc_profile_idx ON public.kyc_submissions (profile_id, id DESC);
CREATE INDEX kyc_status_idx ON public.kyc_submissions (status, submitted_at DESC);
-- One open or approved KYC per account; a rejected one may be sent again.
CREATE UNIQUE INDEX kyc_one_active_idx ON public.kyc_submissions (profile_id) WHERE status IN ('pending','approved');
CREATE TRIGGER kyc_touch BEFORE UPDATE ON public.kyc_submissions FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE POLICY kyc_documents_admin_read ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'kyc-documents' AND public.has_role((SELECT auth.uid()), 'admin'));

CREATE OR REPLACE FUNCTION public.admin_kyc_action(p_id bigint, p_action text, p_note text DEFAULT '')
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Admin access required' USING ERRCODE='42501'; END IF;
  IF p_action NOT IN ('approved','rejected') THEN RAISE EXCEPTION 'Invalid action'; END IF;
  IF length(p_note) > 200 THEN RAISE EXCEPTION 'Note too long'; END IF;
  UPDATE public.kyc_submissions
     SET status=p_action, note=btrim(p_note), handled_by=auth.uid(), handled_at=now()
   WHERE id=p_id AND (status='pending' OR (status='approved' AND p_action='rejected'));
  IF NOT FOUND THEN RAISE EXCEPTION 'KYC is no longer pending'; END IF;
  INSERT INTO public.admin_audit_logs(actor_id,entity,entity_id,action) VALUES(auth.uid(),'kyc',p_id::text,p_action);
END
$function$;
REVOKE ALL ON FUNCTION public.admin_kyc_action(bigint,text,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_kyc_action(bigint,text,text) TO authenticated, service_role;

DROP FUNCTION public.submit_withdrawal_order(text,text,text,numeric,numeric,text,text,text,text,text,numeric,integer);

CREATE FUNCTION public.submit_withdrawal_order(
  p_wallet_address text,
  p_order_id text,
  p_method text,
  p_amount numeric,
  p_fee numeric,
  p_signed boolean,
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
  v_kyc_signed boolean;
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

  SELECT wallet_signed INTO v_kyc_signed FROM public.kyc_submissions
   WHERE profile_id = v_profile_id AND status = 'approved';
  IF NOT FOUND THEN RAISE EXCEPTION 'KYC_REQUIRED'; END IF;
  -- A wallet that signed its KYC can sign, so an unsigned request is probably not its owner.
  IF v_kyc_signed AND NOT COALESCE(p_signed, false) THEN RAISE EXCEPTION 'SIGNATURE_REQUIRED'; END IF;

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
     p_network, p_to_address, p_bank_name, p_account_holder, p_account_number, p_amount, p_fee,
     CASE WHEN p_signed THEN '' ELSE 'NO WALLET SIGNATURE - confirm with the customer before paying' END)
  RETURNING id INTO v_id;

  INSERT INTO public.wallet_ledger (profile_id, amount_usd, entry_type, reference)
  VALUES (v_profile_id, -p_amount, 'withdrawal_hold', 'withdrawal:' || v_id || ':hold');

  RETURN p_order_id;
END;
$function$;
REVOKE ALL ON FUNCTION public.submit_withdrawal_order(text,text,text,numeric,numeric,boolean,text,text,text,text,text,numeric,integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_withdrawal_order(text,text,text,numeric,numeric,boolean,text,text,text,text,text,numeric,integer) TO service_role;