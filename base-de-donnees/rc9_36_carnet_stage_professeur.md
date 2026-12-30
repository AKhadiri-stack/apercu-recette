# RC9 · carnet de stage 3D côté professeur (30/12/2026, `gatl-dev` uniquement)

Migration `rc9_36_carnet_stage_lecture_professeur`, déjà appliquée, à ne pas rejouer. Deux fonctions ajoutées, en lecture seule. Aucune donnée ni fonction existante modifiée.

- `gatl_t_carnet_classe(p_class)` : résultats des entraînements par élève, pour le professeur de la classe.
- `gatl_t_carnet_eleve(p_student)` : carnet complet d'un élève, pour le professeur de sa classe.
- Refusées sans connexion et à tout compte qui n'est pas professeur de la classe.

Retour arrière (seulement si nécessaire, sur `gatl-dev`) :

```sql
drop function public.gatl_t_carnet_classe(uuid);
drop function public.gatl_t_carnet_eleve(uuid);
```
