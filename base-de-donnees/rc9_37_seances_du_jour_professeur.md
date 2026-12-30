# rc9_37 · Séances du jour : modifications du professeur

- **Base** : `gatl-dev` seulement, installée le 30/12/2026. Jamais appliquée à `gatl-pilote`.
- **Ajoute** : la table `gatl_teacher_sessions`, les fonctions `gatl_t_seances()` (lecture) et `gatl_t_seance_set(clé, document)` (enregistrement ; document vide : retrait de sa propre séance).
- **Ne modifie** aucune table existante. Aucune note, copie, résultat ni donnée d'élève.
- **Accès** : RLS active, professeur connecté et propriétaire de la ligne uniquement ; visiteurs non connectés refusés.

## Installation

```sql
-- GATL · RC9 · Séances du jour : modifications du professeur.
-- BASE DE RECETTE SEULEMENT (gatl-dev). Installé le 30/12/2026, ne pas relancer. Ne modifie aucune table existante.
-- Aucune donnée d'élève. Chaque professeur ne lit et n'écrit que ses propres lignes.
create table public.gatl_teacher_sessions (
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  session_key text not null check (char_length(session_key) between 1 and 200),
  document jsonb not null check (jsonb_typeof(document) = 'object' and pg_column_size(document) < 65536),
  updated_at timestamptz not null default now(),
  primary key (owner_id, session_key)
);
comment on table public.gatl_teacher_sessions is 'Séances du jour : modifications du professeur (exercices, horaires, consignes). Aucune donnée d''élève.';
alter table public.gatl_teacher_sessions enable row level security;
revoke all on public.gatl_teacher_sessions from anon, authenticated;
grant select, insert, update, delete on public.gatl_teacher_sessions to authenticated;
create policy gatl_teacher_owns_sessions on public.gatl_teacher_sessions for all to authenticated
  using (owner_id = (select auth.uid()) and (select public.cel_is_teacher()))
  with check (owner_id = (select auth.uid()) and (select public.cel_is_teacher()));

create function public.gatl_t_seances() returns jsonb language plpgsql stable set search_path to '' as $f$
begin
  perform public.cel__require_teacher();
  return coalesce((select jsonb_object_agg(s.session_key, s.document) from public.gatl_teacher_sessions s where s.owner_id = (select auth.uid())), '{}'::jsonb);
end $f$;

create function public.gatl_t_seance_set(p_key text, p_document jsonb default null) returns jsonb language plpgsql set search_path to '' as $f$
begin
  perform public.cel__require_teacher();
  if p_document is null then
    delete from public.gatl_teacher_sessions where owner_id = (select auth.uid()) and session_key = p_key;
  else
    insert into public.gatl_teacher_sessions(owner_id, session_key, document) values ((select auth.uid()), p_key, p_document)
    on conflict (owner_id, session_key) do update set document = excluded.document, updated_at = now();
  end if;
  return jsonb_build_object('ok', true);
end $f$;
revoke all on function public.gatl_t_seances() from public, anon;
revoke all on function public.gatl_t_seance_set(text, jsonb) from public, anon;
grant execute on function public.gatl_t_seances() to authenticated, service_role;
grant execute on function public.gatl_t_seance_set(text, jsonb) to authenticated, service_role;
```

## Retour arrière

```sql
-- GATL · RC9 · Retour arrière de rc9_37 (séances du jour). BASE DE RECETTE SEULEMENT (gatl-dev).
-- Efface les séances modifiées par le professeur. Ne touche à aucune autre table.
-- 1. Avant : garder une copie du résultat de cette requête.
select owner_id, session_key, document, updated_at from public.gatl_teacher_sessions order by updated_at;
-- 2. Puis, séparément, retirer les deux fonctions et la table.
-- drop function public.gatl_t_seance_set(text, jsonb);
-- drop function public.gatl_t_seances();
-- drop table public.gatl_teacher_sessions;
-- L'onglet « Séances du jour » continue de fonctionner : il garde alors les modifications sur l'ordinateur.
-- Les ouvertures d'exercices déjà faites ne sont pas annulées par ce retour arrière.
```
