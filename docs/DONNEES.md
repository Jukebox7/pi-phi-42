# Données

Source : archives ZIP publiées par la FDJ ([Loto](https://www.fdj.fr/jeux-de-tirage/loto/historique), [EuroMillions](https://www.fdj.fr/jeux-de-tirage/euromillions-my-million/historique)). Le Grand Loto n'est pas inclus.

| Fichier | Contenu |
|---|---|
| `data/loto.json` | Loto et Super Loto, 5 numéros + Chance, depuis octobre 2008 |
| `data/euromillions.json` | EuroMillions depuis février 2004 |
| `data/loto-ancien.json` | Loto à 6 numéros, 1976-2008 (pas encore utilisé par le site) |

| Champ | Sens |
|---|---|
| `d` | date |
| `n` | numéros, triés |
| `c`, `e`, `k` | Chance, étoiles, complémentaire |
| `g`, `gf` | gagnants par rang (Europe pour l'EuroMillions), gagnants en France |
| `s` | 1 si Super Loto |
| `n2` | second tirage du Loto |
| `t` | 1er ou 2e tirage du jour (ancien Loto) |
| `x` | 1 si le tirage vient de `scripts/corrections.json` |

Le nombre de rangs change selon l'époque : 6 puis 9 au Loto, 12 puis 13 à l'EuroMillions.

## Ce que reçoit le navigateur

`scripts/resume.ts` écrit `src/generated/resume.json` au build. Il contient les statistiques, et pour chaque tirage une ligne compacte : jour (`AAAAMMJJ`), les 5 numéros, puis la Chance ou les étoiles (rien pour un second tirage du Loto). Les gagnants ne sont pas embarqués.

Cette liste sert à dire si une grille est déjà sortie et à repérer les combinaisons sorties deux fois. Les seconds tirages du Loto comptent comme des tirages à part entière.

## Mise à jour automatique

`.github/workflows/maj.yml` tourne deux fois par jour. `scripts/maj.mjs` :

1. télécharge les 15 archives ;
2. les convertit (`convertir.mjs`) ;
3. relit les CSV avec un second programme et compare (`verifier.py`) ;
4. refuse la mise à jour si un tirage déjà publié disparaît ou change de numéros.

À la moindre anomalie, le workflow échoue et le site garde ses dernières données valides.

Si la FDJ publie un jour un tirage présent dans `corrections.json`, la vérification échouera volontairement : retirer alors la correction devenue inutile.
