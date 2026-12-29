# Règles du projet

- `main` est la production. Travailler sur une branche, puis fusionner quand `npm run build` passe.
- Interface et documentation en français.
- Site 100 % statique : pas de serveur, pas de cookie, pas de ressource tierce, pas de secret dans le dépôt (il est public).
- Ne jamais modifier `data/` à la main. Une correction passe par `scripts/corrections.json`, avec sa source.
- `convertir.mjs` et `verifier.py` doivent rester indépendants : ne pas partager de code entre les deux.
- Le navigateur ne reçoit que `src/generated/resume.json`, calculé au build. Ne pas importer `data/` depuis `src/`.
- Ne jamais laisser entendre qu'une analyse des tirages passés augmente les chances de gagner. Garder le message d'aide aux joueurs dans le pied de page.
- Toute règle de calcul dans `src/lib/` a un test.
- Interface : navigable au clavier, contrastes AA, `prefers-reduced-motion` respecté, vérifiée à 320 px de large.
- Mettre à jour `docs/` dans le même commit que le changement concerné.
