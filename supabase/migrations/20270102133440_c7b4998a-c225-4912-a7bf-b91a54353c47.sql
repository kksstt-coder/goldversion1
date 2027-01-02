CREATE OR REPLACE FUNCTION public.generate_account_id()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id text;
BEGIN
  LOOP
    v_id := 'GV'
      || lpad(floor(random() * 1000000)::bigint::text, 6, '0')
      || chr(65 + floor(random() * 26)::integer)
      || chr(65 + floor(random() * 26)::integer);
    EXIT WHEN NOT EXISTS (SELECT 1 FROM public.profiles WHERE account_id = v_id);
  END LOOP;
  RETURN v_id;
END;
$$;

REVOKE ALL ON FUNCTION public.generate_account_id() FROM PUBLIC;

CREATE OR REPLACE FUNCTION public.on_auth_account()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_account_id text;
BEGIN
  IF EXISTS (SELECT 1 FROM public.admin_access_emails WHERE email = lower(NEW.email)) THEN
    IF NEW.email_confirmed_at IS NOT NULL THEN
      INSERT INTO public.user_roles(user_id, role)
      VALUES (NEW.id, 'admin')
      ON CONFLICT(user_id, role) DO NOTHING;
    END IF;
  ELSE
    v_account_id := public.generate_account_id();
    INSERT INTO public.profiles(account_id, username, auth_user_id, registered_at, last_login_at, account_status)
    VALUES (v_account_id, v_account_id, NEW.id, NEW.created_at, NEW.created_at, 'active')
    ON CONFLICT(auth_user_id) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.connect_wallet_account(p_wallet_address text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_profile public.profiles%ROWTYPE;
  v_account_id text;
  v_other_id bigint;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  IF p_wallet_address IS NULL OR p_wallet_address !~ '^T[1-9A-HJ-NP-Za-km-z]{33}$' THEN
    RAISE EXCEPTION 'Invalid TRON wallet address';
  END IF;

  SELECT * INTO v_profile
  FROM public.profiles
  WHERE auth_user_id = v_uid
  FOR UPDATE;

  IF NOT FOUND THEN
    v_account_id := public.generate_account_id();
    INSERT INTO public.profiles(account_id, username, auth_user_id, registered_at, last_login_at, account_status)
    VALUES (v_account_id, v_account_id, v_uid, now(), now(), 'active')
    ON CONFLICT(auth_user_id) DO NOTHING;

    SELECT * INTO v_profile
    FROM public.profiles
    WHERE auth_user_id = v_uid
    FOR UPDATE;
  END IF;

  SELECT id INTO v_other_id
  FROM public.profiles
  WHERE wallet_address = p_wallet_address
    AND auth_user_id IS DISTINCT FROM v_uid
  LIMIT 1;

  IF v_other_id IS NOT NULL THEN
    RAISE EXCEPTION 'This wallet is already linked to another account';
  END IF;

  IF v_profile.wallet_address <> '' AND v_profile.wallet_address <> p_wallet_address THEN
    RAISE EXCEPTION 'This account is already linked to a different wallet';
  END IF;

  v_account_id := v_profile.account_id;
  IF v_account_id IS NULL
    OR v_account_id !~ '^GV[0-9]{6}[A-Z]{2}$'
    OR v_profile.username IS NULL
    OR v_profile.username = '' THEN
    v_account_id := public.generate_account_id();
  END IF;

  UPDATE public.profiles
  SET account_id = v_account_id,
      username = v_account_id,
      wallet_address = p_wallet_address,
      registered_at = COALESCE(v_profile.registered_at, v_profile.created_at, now()),
      last_login_at = now(),
      account_status = CASE WHEN v_profile.account_status = '' THEN 'active' ELSE v_profile.account_status END
  WHERE id = v_profile.id
  RETURNING * INTO v_profile;

  RETURN jsonb_build_object(
    'profileId', v_profile.id,
    'accountId', v_profile.account_id,
    'username', v_profile.username,
    'walletAddress', v_profile.wallet_address,
    'registeredAt', v_profile.registered_at,
    'lastLoginAt', v_profile.last_login_at,
    'balanceUsd', COALESCE((SELECT sum(amount_usd) FROM public.wallet_ledger WHERE profile_id = v_profile.id), 0)
  );
END;
$$;

REVOKE ALL ON FUNCTION public.connect_wallet_account(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.connect_wallet_account(text) TO authenticated, service_role;