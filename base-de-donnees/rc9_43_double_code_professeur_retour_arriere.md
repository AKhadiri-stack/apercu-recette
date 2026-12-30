# Double code professeur · rc9_43 · gatl-dev uniquement

Facultatif : sans appareil enregistré, rien ne change. Avec un appareil, la base exige le second code (niveau `aal2`).

## Téléphone perdu, sans second appareil
Dans Supabase, projet **gatl-dev** (`bknuhbaitmtmtvkfeyxf`), ouvre SQL Editor et lance :
```sql
delete from auth.mfa_factors where user_id in (select user_id from public.cel_teachers);
```
Cela retire seulement les appareils du second code. Le mot de passe et toutes les données restent. Protège donc bien ton compte Supabase.

## Retour arrière complet
```sql
create or replace function public.cel_is_teacher() returns boolean language sql stable security definer set search_path to 'public' as $function$
  select exists (select 1 from public.cel_teachers where user_id = auth.uid())
$function$;
create or replace function public.cel__my_class(p_class uuid) returns boolean language sql stable security definer set search_path to 'public' as $function$
  select exists (select 1 from public.cel_classes where id = p_class and teacher_id = auth.uid())
$function$;
create or replace function public.gatl_dst_is_teacher() returns boolean language sql stable security definer set search_path to '' as $function$
  select exists(select 1 from public.cel_teachers t where t.user_id=auth.uid())
$function$;
drop policy if exists gatl_double_code on public.cel_classes;
drop policy if exists gatl_double_code on public.gatl_teacher_week_planning;
drop policy if exists gatl_double_code on public.tp_expedition_g1;
drop function if exists public.gatl__double_code_ok();
```
Pages : `git revert` du commit « Double code professeur ». Étiquette avant intervention : `rc9-avant-double-code`.
