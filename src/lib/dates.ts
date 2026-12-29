import { JEUX } from './jeux.ts';
import type { Jeu } from './types.ts';

const jour = (iso: string) => new Date(`${iso}T12:00:00Z`);

export const dateLongue = (iso: string) =>
  new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(jour(iso));

export const dateCourte = (iso: string) =>
  new Intl.DateTimeFormat('fr-FR', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(jour(iso));

/** Prochain tirage régulier, à l'heure de Paris (les prises de jeu ferment à 20 h 15). */
export function prochainTirage(jeu: Jeu, maintenant = new Date()) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(maintenant)
      .map((x) => [x.type, x.value]),
  );
  const d = jour(`${p.year}-${p.month}-${p.day}`);
  if (Number(p.hour) * 60 + Number(p.minute) >= 20 * 60 + 15) d.setUTCDate(d.getUTCDate() + 1);
  while (!JEUX[jeu].jours.includes(d.getUTCDay())) d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}
