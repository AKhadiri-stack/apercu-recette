-- NON APPLIQUÉE. Préparée pour relecture par Alix. À lancer sur gatl-dev seulement, après un accord écrit. Jamais sur gatl-pilote.
-- But : recevoir les notes de la livraison express, du pont mobile, de la tente et du chariot embarqué.
-- Aucune table créée ou modifiée. Aucune ligne d'élève, d'enseignant ou de note lue ou changée.
-- Avant : VERIFICATIONS-quai-nouveaux-cas.sql. Retour en arrière : ANNULATION-quai-nouveaux-cas.sql
begin;
set local lock_timeout = '5s';

-- 1. Garde-fou : la liste en place doit être exactement celle des 30 modules appliquée le 25/12/2026. Sinon, rien ne change.
do $garde$
begin
  if public.gatl__modules_entrainement() is distinct from '{"plateau-visite":"Plateau 3D · visite guidée","plateau":"Plateau 3D · préparation de commande","risques":"Chasse aux risques",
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
           "quai-lateral":"Déchargement latéral d’un camion (3D)"}'::jsonb then
    raise exception 'LISTE_DES_MODULES_DIFFERENTE : relire la fonction avant de continuer';
  end if;
end $garde$;

-- 2. Les 30 modules à l'identique, puis 4 nouveaux.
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
           "quai-lateral":"Déchargement latéral d’un camion (3D)",
           "quai-express":"Livraison express, une palette (3D)",
           "quai-pont-mobile":"Pont mobile, quai occupé (3D)",
           "quai-tente":"Déchargement sous la tente du parking (3D)",
           "quai-embarque":"Contrôle après déchargement par le transporteur (3D)"}'::jsonb
$function$;

-- 3. Compétences lues par le Bilan CPro. Codes PROVISOIRES (Alix, 29/12/2026), examen mission par mission : COMPETENCES-QUAI.md.
--    Une correspondance déjà réglée par un professeur est gardée.
insert into public.cel_cpro_map(source, ref, codes) values
  ('module', 'quai-express', array['C1.3.2','C1.4.1','C4.2.2']),
  ('module', 'quai-pont-mobile', array['C1.3.2','C1.4.1','C4.2.2']),
  ('module', 'quai-tente', array['C1.3.2','C1.4.1','C4.2.2']),
  ('module', 'quai-embarque', array['C1.3.2','C1.4.1','C4.2.2'])
on conflict (source, ref) do nothing;

commit;
