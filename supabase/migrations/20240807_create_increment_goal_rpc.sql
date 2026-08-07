-- Create increment_goal RPC function with security hardening
-- This function atomically increments a goal's saved_cents amount

create or replace function increment_goal(goal_id uuid, amount integer)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  result jsonb;
begin
  update goals
  set saved_cents = saved_cents + amount
  where id = goal_id
  and user_id = auth.uid()
  returning jsonb_build_object(
    'id', id,
    'user_id', user_id,
    'label', label,
    'target_cents', target_cents,
    'saved_cents', saved_cents,
    'color_token', color_token,
    'target_date', target_date,
    'created_at', created_at
  ) into result;

  if result is null then
    raise exception 'Goal not found' using errcode = 'P0001';
  end if;

  return result;
end;
$$;
