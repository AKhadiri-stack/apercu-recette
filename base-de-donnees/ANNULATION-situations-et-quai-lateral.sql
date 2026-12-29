-- Retour en arrière de PROPOSITION-situations-et-quai-lateral.sql.
-- Les notes déjà reçues restent dans gatl_platform.module_runs : elles ne sont plus affichées par le Bilan CPro, rien n'est effacé.
begin;
create or replace function public.gatl__modules_entrainement()
 returns jsonb
 language sql
 immutable
 set search_path to ''
as $function$
  select '{"plateau-visite":"Plateau 3D · visite guidée","plateau":"Plateau 3D · préparation de commande","risques":"Chasse aux risques",
           "reception":"Réception de marchandises","adressage":"Adressage des emplacements","stocks":"Gestion des stocks","inventaire":"Inventaire et écarts",
           "palettisation":"Plan de palettisation","emballage":"Emballage et étiquetage","picking":"Le parcours du préparateur","plaque":"Plaque de charge du chariot",
           "chargement":"Chargement de la semi-remorque","cmr":"Lettre de voiture CMR","incoterms":"Incoterms 2020","modes":"Choisir le mode de transport",
           "tournee":"Plan de tournée chauffeur","conduite":"Temps de conduite et de repos","cout":"Coût de revient d’un transport",
           "indicateurs":"Indicateurs logistiques","quiz":"Quiz de révision"}'::jsonb
$function$;
delete from public.cel_cpro_map where source = 'module' and (ref like 'situation-%' or ref = 'quai-lateral');
commit;
