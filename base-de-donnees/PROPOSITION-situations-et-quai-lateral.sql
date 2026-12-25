-- APPLIQUÉE sur gatl-dev le 25/12/2026 avec l'accord écrit d'Alix (migration « situations_et_quai_lateral_modules »). Jamais sur gatl-pilote.
-- But : recevoir les notes des neuf situations professionnelles et du déchargement latéral 3D.
-- Aucune table créée ou modifiée. Aucune ligne d'élève, d'enseignant ou de note lue ou changée.
-- Retour en arrière : ANNULATION-situations-et-quai-lateral.sql
begin;

-- 1. Liste des modules acceptés par gatl_module_submit : les 20 existants, à l'identique, puis 10 nouveaux.
--    Garde-fou : si la liste en place n'est plus celle relue le 25/12/2026, tout s'arrête sans rien changer.
do $garde$
begin
  if (select array_agg(k order by k) from jsonb_object_keys(public.gatl__modules_entrainement()) k) is distinct from
     (select array_agg(k order by k) from unnest(array['plateau-visite','plateau','risques','reception','adressage','stocks','inventaire','palettisation','emballage','picking',
       'plaque','chargement','cmr','incoterms','modes','tournee','conduite','cout','indicateurs','quiz']) k) then
    raise exception 'LISTE_DES_MODULES_DIFFERENTE : relire la fonction avant de continuer';
  end if;
end $garde$;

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
           "indicateurs":"Indicateurs logistiques","quiz":"Quiz de révision",
           "situation-chaine":"Situation · Suivre un produit dans la chaîne logistique",
           "situation-reception":"Situation · Prévoir l’équipe et le matériel d’une réception",
           "situation-degroupage":"Situation · Dégrouper et reconditionner une palette",
           "situation-produits":"Situation · Lire les caractéristiques d’un produit",
           "situation-ligne":"Situation · Mesurer l’effet d’une panne sur la production",
           "situation-rupture":"Situation · Annoncer une rupture de stock à un client",
           "situation-poste":"Situation · Améliorer un poste de travail",
           "situation-equipe":"Situation · Animer un point d’équipe",
           "situation-finposte":"Situation · Terminer son poste avec un chariot",
           "quai-lateral":"Déchargement latéral d’un camion (3D)"}'::jsonb
$function$;

-- 2. Compétences travaillées, lues par le Bilan CPro. Une correspondance déjà réglée par un professeur est gardée.
insert into public.cel_cpro_map(source, ref, codes) values
  ('module', 'situation-chaine', array['C1.1']),
  ('module', 'situation-reception', array['C1.3.1','C1.3.2']),
  ('module', 'situation-degroupage', array['C1.5.2']),
  ('module', 'situation-produits', array['C2.1.1','C3.1']),
  ('module', 'situation-ligne', array['C2.3.1','C2.3.2']),
  ('module', 'situation-rupture', array['C2.2.2','C3.4.1','C3.4.2']),
  ('module', 'situation-poste', array['C3.3.3','C3.3.2']),
  ('module', 'situation-equipe', array['C3.4.3','C3.4.4']),
  ('module', 'situation-finposte', array['C4.4.1','C4.4.2','C4.4.3']),
  ('module', 'quai-lateral', array['C1.3.2','C1.4.1','C4.2.2'])
on conflict (source, ref) do nothing;

commit;
