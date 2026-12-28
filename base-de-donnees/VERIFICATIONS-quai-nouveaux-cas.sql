-- LECTURE SEULE, NON LANCÉE. À exécuter sur gatl-dev avant puis après la proposition, seulement si Alix lève la pause sur la base.
-- Comparer les deux résultats : seules les lignes 1 et 3 doivent changer.
begin transaction read only;
-- 1. Nombre de modules : 30 avant, 34 après.
select count(*) as modules from jsonb_object_keys(public.gatl__modules_entrainement());
-- 2. Droits de la fonction : identiques.
select proacl::text as droits from pg_proc where oid = 'public.gatl__modules_entrainement()'::regprocedure;
-- 3. Correspondances des nouveaux modules : 0 ligne avant, 4 après.
select ref, codes from public.cel_cpro_map where source = 'module' and ref like 'quai-%' and ref <> 'quai-lateral' order by ref;
-- 4. Toutes les autres correspondances : empreinte identique.
select count(*) as autres, md5(string_agg(source || '|' || ref || '|' || codes::text, ';' order by source, ref)) as empreinte
  from public.cel_cpro_map where not (source = 'module' and ref in ('quai-express', 'quai-pont-mobile', 'quai-tente', 'quai-embarque'));
-- 5. Notes de modules : nombre et empreinte identiques, sans afficher aucune note.
select count(*) as notes, md5(string_agg(id::text || module || score::text || max_points::text, ';' order by id)) as empreinte from gatl_platform.module_runs;
-- 6. Fonctions d'ouverture : relire si elles acceptent WMS-QUAI-SIDE, WMS-QUAI-LIVRAISON, WMS-QUAI-PONT, WMS-QUAI-TENTE, WMS-QUAI-TRANSPORTEUR, et ce que vaut une activité sans règle.
select p.proname, pg_get_functiondef(p.oid) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.proname in ('gatl_activity_state', 'gatl_t_activity_access', 'gatl_t_activity_access_set', 'gatl_student_open_activities');
rollback;
