-- Store optional household-member contact, medical, and emergency details.

alter table public.household_members
  add column if not exists phone text,
  add column if not exists email text,
  add column if not exists allergies text,
  add column if not exists blood_type text,
  add column if not exists medical_aid text,
  add column if not exists emergency_contact_name text,
  add column if not exists emergency_contact_phone text,
  add column if not exists home_address text;

update public.household_members
set medical_notes = null
where medical_notes = 'Blood: Update in profile | Allergies: None listed';

drop function if exists public.create_household_for_member(
  text,
  text,
  public.member_role,
  text
);
drop function if exists public.join_household_by_invite_code(
  text,
  text,
  public.member_role
);

create function public.create_household_for_member(
  p_family_name text,
  p_display_name text,
  p_role public.member_role,
  p_primary_profile jsonb,
  p_second_member jsonb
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
  v_profile jsonb := coalesce(p_primary_profile, '{}'::jsonb);
  v_second_profile jsonb;
  v_age_bracket text;
  v_second_age_bracket text;
  v_second_name text;
begin
  if auth.uid() is null then
    raise exception 'AUTH_REQUIRED';
  end if;
  if nullif(trim(p_family_name), '') is null
    or nullif(trim(p_display_name), '') is null then
    raise exception 'FAMILY_AND_MEMBER_NAMES_REQUIRED';
  end if;
  if char_length(trim(p_family_name)) > 100
    or char_length(trim(p_display_name)) > 100 then
    raise exception 'NAME_TOO_LONG';
  end if;
  if jsonb_typeof(v_profile) <> 'object' then
    raise exception 'INVALID_MEMBER_PROFILE';
  end if;

  v_age_bracket := coalesce(
    nullif(v_profile->>'age_bracket', ''),
    case when p_role = 'kid' then 'kid' else 'adult' end
  );
  if v_age_bracket not in ('kid', 'teen', 'adult') then
    raise exception 'INVALID_AGE_BRACKET';
  end if;

  if char_length(coalesce(v_profile->>'phone', '')) > 32
    or char_length(coalesce(v_profile->>'email', '')) > 254
    or char_length(coalesce(v_profile->>'allergies', '')) > 2000
    or char_length(coalesce(v_profile->>'medical_notes', '')) > 2000
    or char_length(coalesce(v_profile->>'blood_type', '')) > 50
    or char_length(coalesce(v_profile->>'medical_aid', '')) > 100
    or char_length(coalesce(v_profile->>'emergency_contact_name', '')) > 100
    or char_length(coalesce(v_profile->>'emergency_contact_phone', '')) > 32
    or char_length(coalesce(v_profile->>'home_address', '')) > 500 then
    raise exception 'MEMBER_PROFILE_FIELD_TOO_LONG';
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
    phone,
    email,
    allergies,
    medical_notes,
    blood_type,
    medical_aid,
    emergency_contact_name,
    emergency_contact_phone,
    home_address
  )
  values (
    v_household.id,
    auth.uid(),
    trim(p_display_name),
    p_role,
    v_age_bracket::public.age_bracket_type,
    'Home Safe',
    100,
    'Home',
    nullif(trim(v_profile->>'phone'), ''),
    nullif(trim(v_profile->>'email'), ''),
    nullif(trim(v_profile->>'allergies'), ''),
    nullif(trim(v_profile->>'medical_notes'), ''),
    nullif(trim(v_profile->>'blood_type'), ''),
    nullif(trim(v_profile->>'medical_aid'), ''),
    nullif(trim(v_profile->>'emergency_contact_name'), ''),
    nullif(trim(v_profile->>'emergency_contact_phone'), ''),
    nullif(trim(v_profile->>'home_address'), '')
  )
  returning * into v_primary_member;

  if p_second_member is not null then
    if jsonb_typeof(p_second_member) <> 'object' then
      raise exception 'INVALID_SECOND_MEMBER';
    end if;

    v_second_name := nullif(trim(p_second_member->>'display_name'), '');
    if v_second_name is not null then
      if char_length(v_second_name) > 100 then
        raise exception 'NAME_TOO_LONG';
      end if;

      v_second_profile := coalesce(p_second_member->'profile', '{}'::jsonb);
      if jsonb_typeof(v_second_profile) <> 'object' then
        raise exception 'INVALID_MEMBER_PROFILE';
      end if;

      v_second_age_bracket := coalesce(
        nullif(v_second_profile->>'age_bracket', ''),
        'kid'
      );
      if v_second_age_bracket not in ('kid', 'teen', 'adult') then
        raise exception 'INVALID_AGE_BRACKET';
      end if;

      if char_length(coalesce(v_second_profile->>'phone', '')) > 32
        or char_length(coalesce(v_second_profile->>'email', '')) > 254
        or char_length(coalesce(v_second_profile->>'allergies', '')) > 2000
        or char_length(coalesce(v_second_profile->>'medical_notes', '')) > 2000
        or char_length(coalesce(v_second_profile->>'blood_type', '')) > 50
        or char_length(coalesce(v_second_profile->>'medical_aid', '')) > 100
        or char_length(coalesce(v_second_profile->>'emergency_contact_name', '')) > 100
        or char_length(coalesce(v_second_profile->>'emergency_contact_phone', '')) > 32
        or char_length(coalesce(v_second_profile->>'home_address', '')) > 500 then
        raise exception 'MEMBER_PROFILE_FIELD_TOO_LONG';
      end if;

      insert into public.household_members (
        household_id,
        display_name,
        role,
        age_bracket,
        current_status,
        battery_level,
        last_location_label,
        phone,
        email,
        allergies,
        medical_notes,
        blood_type,
        medical_aid,
        emergency_contact_name,
        emergency_contact_phone,
        home_address
      )
      values (
        v_household.id,
        v_second_name,
        'kid',
        v_second_age_bracket::public.age_bracket_type,
        'Home Safe',
        95,
        'Home',
        nullif(trim(v_second_profile->>'phone'), ''),
        nullif(trim(v_second_profile->>'email'), ''),
        nullif(trim(v_second_profile->>'allergies'), ''),
        nullif(trim(v_second_profile->>'medical_notes'), ''),
        nullif(trim(v_second_profile->>'blood_type'), ''),
        nullif(trim(v_second_profile->>'medical_aid'), ''),
        nullif(trim(v_second_profile->>'emergency_contact_name'), ''),
        nullif(trim(v_second_profile->>'emergency_contact_phone'), ''),
        nullif(trim(v_second_profile->>'home_address'), '')
      )
      returning * into v_second_member;
    end if;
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

create function public.join_household_by_invite_code(
  p_invite_code text,
  p_display_name text,
  p_role public.member_role,
  p_profile jsonb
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
  v_profile jsonb := coalesce(p_profile, '{}'::jsonb);
  v_age_bracket text;
begin
  if auth.uid() is null then
    raise exception 'AUTH_REQUIRED';
  end if;
  if nullif(trim(p_display_name), '') is null then
    raise exception 'MEMBER_NAME_REQUIRED';
  end if;
  if char_length(trim(p_display_name)) > 100 then
    raise exception 'NAME_TOO_LONG';
  end if;
  if jsonb_typeof(v_profile) <> 'object' then
    raise exception 'INVALID_MEMBER_PROFILE';
  end if;

  v_age_bracket := coalesce(
    nullif(v_profile->>'age_bracket', ''),
    case when p_role = 'kid' then 'kid' else 'adult' end
  );
  if v_age_bracket not in ('kid', 'teen', 'adult') then
    raise exception 'INVALID_AGE_BRACKET';
  end if;

  if char_length(coalesce(v_profile->>'phone', '')) > 32
    or char_length(coalesce(v_profile->>'email', '')) > 254
    or char_length(coalesce(v_profile->>'allergies', '')) > 2000
    or char_length(coalesce(v_profile->>'medical_notes', '')) > 2000
    or char_length(coalesce(v_profile->>'blood_type', '')) > 50
    or char_length(coalesce(v_profile->>'medical_aid', '')) > 100
    or char_length(coalesce(v_profile->>'emergency_contact_name', '')) > 100
    or char_length(coalesce(v_profile->>'emergency_contact_phone', '')) > 32
    or char_length(coalesce(v_profile->>'home_address', '')) > 500 then
    raise exception 'MEMBER_PROFILE_FIELD_TOO_LONG';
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
    phone,
    email,
    allergies,
    medical_notes,
    blood_type,
    medical_aid,
    emergency_contact_name,
    emergency_contact_phone,
    home_address
  )
  values (
    v_household.id,
    auth.uid(),
    trim(p_display_name),
    p_role,
    v_age_bracket::public.age_bracket_type,
    'Home Safe',
    100,
    'Home',
    nullif(trim(v_profile->>'phone'), ''),
    nullif(trim(v_profile->>'email'), ''),
    nullif(trim(v_profile->>'allergies'), ''),
    nullif(trim(v_profile->>'medical_notes'), ''),
    nullif(trim(v_profile->>'blood_type'), ''),
    nullif(trim(v_profile->>'medical_aid'), ''),
    nullif(trim(v_profile->>'emergency_contact_name'), ''),
    nullif(trim(v_profile->>'emergency_contact_phone'), ''),
    nullif(trim(v_profile->>'home_address'), '')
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

revoke all on function public.create_household_for_member(
  text,
  text,
  public.member_role,
  jsonb,
  jsonb
) from public;
revoke all on function public.join_household_by_invite_code(
  text,
  text,
  public.member_role,
  jsonb
) from public;
grant execute on function public.create_household_for_member(
  text,
  text,
  public.member_role,
  jsonb,
  jsonb
) to authenticated;
grant execute on function public.join_household_by_invite_code(
  text,
  text,
  public.member_role,
  jsonb
) to authenticated;
