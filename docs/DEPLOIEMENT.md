# Mise en ligne sur Cloudflare

Même principe que `paulbompard.fr` : un projet Cloudflare relié au dépôt GitHub.

| Réglage | Valeur |
|---|---|
| Dépôt | `Jukebox7/pi-phi-42` |
| Branche de production | `main` |
| Commande de build | `npm run build` |
| Dossier de sortie | `dist` (déclaré dans `wrangler.jsonc`) |
| Variables d'environnement | aucune |

Ajouter ensuite le domaine personnalisé `loto.paulbompard.fr` au projet.

Les chemins du build sont relatifs : le site fonctionne aussi sous un chemin, par exemple `paulbompard.fr/loto/`. L'en-tête `frame-ancestors` autorise `paulbompard.fr` à l'intégrer dans un cadre.
