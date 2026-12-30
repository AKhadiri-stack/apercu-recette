# Retour arrière · rc9_40_anciens_acces (gatl-dev uniquement)

État avant intervention, relevé le 30/12/2026 :
- `public.cel_student_login(text,text,text)` : sessions de `interval '120 days'` ; droits postgres, service_role, anon, authenticated. Seule cette durée change.
- `public.tp_expedition_g1` (0 ligne), droits anon par colonne : `id` lecture, `mise_a_jour` lecture, `reponses` modification. Droits du professeur connecté (authenticated) inchangés. Règles RLS conservées.
- `tp_reception_copies` et `tp_stock_copies` : NON modifiées, utilisées par `tp-quai-2.html` et `tp-stock-disponible.html`.

À lancer seulement pour revenir en arrière :

```sql
do $$
declare d text := pg_get_functiondef('public.cel_student_login(text,text,text)'::regprocedure);
begin
  if (length(d) - length(replace(d, 'interval ''12 hours''', ''))) <> length('interval ''12 hours''') then
    raise exception 'Définition inattendue';
  end if;
  execute replace(d, 'interval ''12 hours''', 'interval ''120 days''');
end $$;
grant select (id, mise_a_jour), update (reponses) on public.tp_expedition_g1 to anon;
```
