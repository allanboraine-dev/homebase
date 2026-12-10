-- Route household creation and joining through authenticated functions so
-- invite codes and household rows are not publicly readable or writable.

drop policy if exists "Anyone can create a household" on public.households;
drop policy if exists "Anyone can look up household by invite_code" on public.households;
drop policy if exists "Anyone can join a household as a member" on public.household_members;

create or replace function public.create_household_for_member(
  p_family_name text,
  p_display_name text,
  p_role public.member_role,
  p_second_member_name text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_household public.households;
  v_primary_member public.household_members;
  v_second_member public.household_members;
  v_invite_code text;
  v_members jsonb;
begin
  if auth.uid() is null then
    raise exception 'AUTH_REQUIRED';
  end if;
  if nullif(trim(p_family_name), '') is null
    or nullif(trim(p_display_name), '') is null then
    raise exception 'FAMILY_AND_MEMBER_NAMES_REQUIRED';
  end if;

  loop
    v_invite_code := 'HB' || (floor(random() * 9000)::integer + 1000)::text;
    begin
      insert into public.households (name, invite_code, table_lock_streak)
      values (trim(p_family_name), v_invite_code, 1)
      returning * into v_household;
      exit;
    exception when unique_violation then
      -- Generate another code if this one is already in use.
    end;
  end loop;

  insert into public.household_members (
    household_id,
    user_id,
    display_name,
    role,
    age_bracket,
    current_status,
    battery_level,
    last_location_label,
    medical_notes
  )
  values (
    v_household.id,
    auth.uid(),
    trim(p_display_name),
    p_role,
    case when p_role = 'kid' then 'kid'::public.age_bracket_type else 'adult'::public.age_bracket_type end,
    'Home Safe',
    100,
    'Home',
    'Blood: Update in profile | Allergies: None listed'
  )
  returning * into v_primary_member;

  if nullif(trim(p_second_member_name), '') is not null then
    insert into public.household_members (
      household_id,
      display_name,
      role,
      age_bracket,
      current_status,
      battery_level,
      last_location_label,
      medical_notes
    )
    values (
      v_household.id,
      trim(p_second_member_name),
      'kid',
      'kid',
      'Home Safe',
      95,
      'Home',
      'Blood: Update in profile | Allergies: None listed'
    )
    returning * into v_second_member;
  end if;

  select jsonb_agg(to_jsonb(hm) order by hm.updated_at)
  into v_members
  from public.household_members hm
  where hm.household_id = v_household.id;

  return jsonb_build_object(
    'household', to_jsonb(v_household),
    'members', v_members,
    'activeMemberId', v_primary_member.id
  );
end;
$$;

create or replace function public.join_household_by_invite_code(
  p_invite_code text,
  p_display_name text,
  p_role public.member_role
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_household public.households;
  v_new_member public.household_members;
  v_members jsonb;
begin
  if auth.uid() is null then
    raise exception 'AUTH_REQUIRED';
  end if;
  if nullif(trim(p_display_name), '') is null then
    raise exception 'MEMBER_NAME_REQUIRED';
  end if;

  select * into v_household
  from public.households
  where invite_code = upper(trim(p_invite_code));

  if not found then
    raise exception 'INVITE_CODE_NOT_FOUND';
  end if;

  insert into public.household_members (
    household_id,
    user_id,
    display_name,
    role,
    age_bracket,
    current_status,
    battery_level,
    last_location_label,
    medical_notes
  )
  values (
    v_household.id,
    auth.uid(),
    trim(p_display_name),
    p_role,
    case when p_role = 'kid' then 'kid'::public.age_bracket_type else 'adult'::public.age_bracket_type end,
    'Home Safe',
    100,
    'Home',
    'Blood: Update in profile | Allergies: None listed'
  )
  returning * into v_new_member;

  select jsonb_agg(to_jsonb(hm) order by hm.updated_at)
  into v_members
  from public.household_members hm
  where hm.household_id = v_household.id;

  return jsonb_build_object(
    'household', to_jsonb(v_household),
    'members', v_members,
    'activeMemberId', v_new_member.id
  );
end;
$$;

revoke all on function public.create_household_for_member(text, text, public.member_role, text) from public;
revoke all on function public.join_household_by_invite_code(text, text, public.member_role) from public;
grant execute on function public.create_household_for_member(text, text, public.member_role, text) to authenticated;
grant execute on function public.join_household_by_invite_code(text, text, public.member_role) to authenticated;
