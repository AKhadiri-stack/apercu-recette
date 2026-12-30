# RC9 · résultats sur autorisation, barèmes, classement (30/12/2026, `gatl-dev` uniquement)

Aucune copie, note ou donnée d’élève n’est modifiée : seules des fonctions changent. Migrations déjà appliquées, à ne pas rejouer.

- `rc9_33_sauvegarde_fonctions_resultats` : copie des 11 fonctions d’avant dans `sauvegarde_rc9_20261230.fonctions_avant_rc9_34`.
- `rc9_34_resultats_capr_3d_sur_autorisation`
  - `gatl__resultats_ids()` : résultats réglables. CAP-R : `CAPR-LIGNE95`, `CAPR-MOTS`, `CAPR-INFO`, `CAPR-RECLAM`, `CAPR-ROLES`. 3D : `PORT-WMS-…`, `3D-QUAI`, `3D-MAGASIN`, `3D-CARNET`.
  - Sans réglage, un résultat est **fermé**. Le réglage est rangé dans `cel_corrige_access`, comme pour les corrigés.
  - `capr_open`, `capr_mine`, `capr_submit`, `cel_game_progress`, `cel_game_submit`, `gatl_module_submit` : la note est toujours enregistrée, mais n’est renvoyée à l’élève que si le professeur a ouvert le résultat.
  - `gatl_s_resultats_ouverts` : liste, pour l’élève connecté, de ce qui est ouvert.
  - `gatl_t_corrections` : ajoute les lignes CAP-R et 3D dans l’onglet « Corrections ».
  - `gatl__classement_publie` : un résultat 3D compte dans le classement seulement s’il est ouvert.
- `rc9_35_bareme_questions_non_affichees_et_classement`
  - `gatl__cle_affichee` : une question « Imprévu » jamais affichée et sans réponse ne compte plus dans le maximum. `CMD150-03` : 11 au lieu de 13. `CMD150-07` : 11 au lieu de 15. S’applique aux **prochaines** remises ; les copies déjà remises ne sont pas recalculées.
  - `gatl_student_leaderboard` : la moyenne n’est envoyée que pour l’élève connecté.

Retour arrière (à lancer seulement si nécessaire, sur `gatl-dev`) :

```sql
do $$ declare f record; begin
  for f in select definition from sauvegarde_rc9_20261230.fonctions_avant_rc9_34 loop execute f.definition; end loop;
end $$;
```
Remettre aussi les pages d’avant (étiquette `rc9-auditee-2026-12-30`), sinon les pages demanderaient des réglages que les anciennes fonctions ignorent.
