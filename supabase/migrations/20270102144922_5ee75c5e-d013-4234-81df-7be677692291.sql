-- Trade orders need the duration and market so an order left open by a closed app can still be settled.
alter table public.trade_orders
  add column if not exists duration_seconds integer,
  add column if not exists market text not null default '',
  add column if not exists settled_at timestamp with time zone;

-- Start a trade: check the real balance, take the stake out and record the order, all in one transaction.
create or replace function public.start_trade_order(
  p_wallet_address text,
  p_amount numeric,
  p_duration_seconds integer,
  p_profit_usd numeric,
  p_market text
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_profile_id bigint;
  v_balance numeric;
  v_order_id text;
begin
  if p_amount is null or p_amount <= 0 or p_amount <> floor(p_amount) then
    raise exception 'INVALID_AMOUNT';
  end if;
  if p_duration_seconds is null or p_duration_seconds not in (60, 120, 180, 300, 600) then
    raise exception 'INVALID_DURATION';
  end if;
  if p_profit_usd is null or p_profit_usd < 0 or p_profit_usd > p_amount then
    raise exception 'INVALID_PROFIT';
  end if;

  select id into v_profile_id
    from public.profiles
   where wallet_address = p_wallet_address
   limit 1;

  if v_profile_id is null then
    raise exception 'NO_ACCOUNT';
  end if;

  -- One account at a time, so two taps cannot both pass the balance check.
  perform pg_advisory_xact_lock(v_profile_id);

  select coalesce(sum(amount_usd), 0) into v_balance
    from public.wallet_ledger
   where profile_id = v_profile_id;

  if v_balance < p_amount then
    raise exception 'INSUFFICIENT_BALANCE';
  end if;

  v_order_id := 'TRD' || to_char(now(), 'YYMMDDHH24MISS') ||
                upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  insert into public.trade_orders
      (profile_id, order_id, amount_usd, profit_usd, status, duration_seconds, market)
  values
      (v_profile_id, v_order_id, p_amount, p_profit_usd, 'pending', p_duration_seconds, p_market);

  insert into public.wallet_ledger (profile_id, amount_usd, entry_type, reference)
  values (v_profile_id, -p_amount, 'trade_stake', v_order_id || ':stake');

  return jsonb_build_object(
    'orderId', v_order_id,
    'amount', p_amount,
    'profit', p_profit_usd,
    'balance', v_balance - p_amount,
    'startedAt', now()
  );
end;
$$;

-- Settle a trade: return the stake with its profit, once and only once.
create or replace function public.settle_trade_order(p_order_id text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.trade_orders%rowtype;
  v_payout numeric;
begin
  if p_order_id is null or p_order_id = '' then
    raise exception 'INVALID_ORDER';
  end if;

  select * into v_order
    from public.trade_orders
   where order_id = p_order_id
     for update;

  if not found then
    raise exception 'NO_ORDER';
  end if;

  if v_order.status <> 'pending' then
    return jsonb_build_object(
      'orderId', p_order_id,
      'status', v_order.status,
      'amount', v_order.amount_usd,
      'profit', v_order.profit_usd,
      'payout', 0,
      'alreadySettled', true
    );
  end if;

  -- The owner chose win-only for now: the stake comes back together with its profit.
  v_payout := v_order.amount_usd + v_order.profit_usd;

  insert into public.wallet_ledger (profile_id, amount_usd, entry_type, reference)
  values (v_order.profile_id, v_payout, 'trade_payout', p_order_id || ':payout');

  update public.trade_orders
     set status = 'completed', settled_at = now()
   where id = v_order.id;

  return jsonb_build_object(
    'orderId', p_order_id,
    'status', 'completed',
    'amount', v_order.amount_usd,
    'profit', v_order.profit_usd,
    'payout', v_payout,
    'alreadySettled', false
  );
end;
$$;

-- Orders still waiting for their countdown, so a closed app does not strand a stake.
create or replace function public.pending_trade_orders(p_wallet_address text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_profile_id bigint;
begin
  select id into v_profile_id
    from public.profiles
   where wallet_address = p_wallet_address
   limit 1;

  if v_profile_id is null then
    return '[]'::jsonb;
  end if;

  return coalesce(
    (select jsonb_agg(jsonb_build_object(
              'orderId', order_id,
              'amount', amount_usd,
              'profit', profit_usd,
              'durationSeconds', duration_seconds,
              'market', market,
              'startedAt', created_at
            ) order by created_at)
       from public.trade_orders
      where profile_id = v_profile_id
        and status = 'pending'),
    '[]'::jsonb
  );
end;
$$;

-- Only the app's own server code may run these; a phone cannot call them directly.
revoke execute on function public.start_trade_order(text, numeric, integer, numeric, text) from public, anon, authenticated;
revoke execute on function public.settle_trade_order(text) from public, anon, authenticated;
revoke execute on function public.pending_trade_orders(text) from public, anon, authenticated;

grant execute on function public.start_trade_order(text, numeric, integer, numeric, text) to service_role;
grant execute on function public.settle_trade_order(text) to service_role;
grant execute on function public.pending_trade_orders(text) to service_role;