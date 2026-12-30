# Retour arrière · rc9_41 (remise des TP par compte élève) et rc9_42 (fermeture du code partagé) · gatl-dev uniquement

Avant intervention (30/12/2026) : `tp_reception_copies` et `tp_stock_copies` vides ; `gatl_tp_results` vide ; pages du site au commit `1dc8a8f` (étiquette `rc9-avant-remise-tp`).

1. Rouvrir l'ancien accès (rc9_42) :
```sql
grant select on public.tp_reception_copies, public.tp_stock_copies to anon;
grant insert (id, eleve, groupe, reponses) on public.tp_reception_copies to anon;
grant insert (id, eleve, groupe, reponses) on public.tp_stock_copies to anon;
```
2. Revenir aux anciennes pages : `git revert` du commit de remise par compte (ne pas effacer l'historique).
3. Contrainte des sources (rc9_41) : la laisser. Elle ajoute seulement deux noms d'exercices ; la retirer échouerait s'il existe des copies, et aucune copie ne doit être supprimée.
