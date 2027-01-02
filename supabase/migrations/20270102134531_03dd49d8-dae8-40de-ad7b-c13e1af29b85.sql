CREATE UNIQUE INDEX profiles_wallet_address_key ON public.profiles (wallet_address) WHERE wallet_address <> '';

DROP FUNCTION public.connect_wallet_account(uuid, text);

-- The wallet address is the account key. Returns display identity only, because
-- address ownership is not proven by a signature.
CREATE FUNCTION public.connect_wallet_account(p_wallet_address text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_profile public.profiles%ROWTYPE;
  v_account_id text;
BEGIN
  IF p_wallet_address IS NULL OR p_wallet_address !~ '^T[1-9A-HJ-NP-Za-km-z]{33}$' THEN
    RAISE EXCEPTION 'Invalid TRON wallet address';
  END IF;

  UPDATE public.profiles
  SET last_login_at = now()
  WHERE wallet_address = p_wallet_address
  RETURNING * INTO v_profile;

  IF NOT FOUND THEN
    v_account_id := public.generate_account_id();
    INSERT INTO public.profiles(account_id, username, wallet_address, registered_at, last_login_at, account_status)
    VALUES (v_account_id, v_account_id, p_wallet_address, now(), now(), 'active')
    ON CONFLICT (wallet_address) WHERE wallet_address <> ''
    DO UPDATE SET last_login_at = now()
    RETURNING * INTO v_profile;
  END IF;

  RETURN jsonb_build_object(
    'username', COALESCE(NULLIF(v_profile.username, ''), v_profile.account_id),
    'walletAddress', v_profile.wallet_address,
    'registeredAt', COALESCE(v_profile.registered_at, v_profile.created_at)
  );
END;
$$;

REVOKE ALL ON FUNCTION public.connect_wallet_account(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.connect_wallet_account(text) TO service_role;