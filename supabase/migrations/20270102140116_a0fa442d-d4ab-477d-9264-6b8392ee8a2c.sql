CREATE OR REPLACE FUNCTION public.connect_wallet_account(p_wallet_address text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
    VALUES (v_account_id, v_account_id, p_wallet_address, now(), now(), 'Active')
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
$function$;

CREATE OR REPLACE FUNCTION public.on_auth_account()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
    VALUES (v_account_id, v_account_id, NEW.id, NEW.created_at, NEW.created_at, 'Active')
    ON CONFLICT(auth_user_id) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$function$;

UPDATE public.profiles SET account_status = 'Active' WHERE account_status = 'active';