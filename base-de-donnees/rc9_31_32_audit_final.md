# RC9 · migrations de l’audit final (30/12/2026, `gatl-dev` uniquement)

Aucune donnée modifiée : seules des fonctions changent. Définitions précédentes : `sauvegarde_rc9_20261230.fonctions_avant_audit`.

- `rc9_31_audit_propositions_importees_et_classement_publie`
  - `gatl__proposition_importee(cel_grades)` : reconnaît une proposition importée sur une copie remise, non publiée et jamais enregistrée par le professeur.
  - `gatl_t_grades` : ces lignes portent l’origine `proposition-copie` (ou `non-rendu`) et la date de remise de la copie.
  - `cel_t_attempts` : pas de note pour ces lignes ; la proposition est donnée à part (`proposition_score`, `proposition_max`).
  - `gatl_t_cpro_preuves`, `gatl_t_historique_2026`, `gatl__classement` : proposition ignorée tant qu’elle n’est pas enregistrée.
  - `gatl_student_leaderboard` : lit `gatl__classement_publie`, limité aux notes publiées (et aux résultats des exercices 3D).
- `rc9_32_audit_quiz_classe_du_professeur` : `cel_t_quiz_create` n’accepte que les classes du professeur connecté.

Retour arrière (à lancer seulement si nécessaire, sur `gatl-dev`) :

```sql
do $$ declare f record; begin
  for f in select definition from sauvegarde_rc9_20261230.fonctions_avant_audit loop execute f.definition; end loop;
end $$;
```
