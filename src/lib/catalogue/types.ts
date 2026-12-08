import type { Database } from "@/types/database";

export type CategorieObjet = Database["capcom"]["Enums"]["categorie_objet"];
export type EreCapcom = Database["capcom"]["Enums"]["ere_capcom"];
export type Marche = Database["capcom"]["Enums"]["marche"];

export const CATEGORIES: readonly {
  valeur: CategorieObjet;
  libelle: string;
  court: string;
}[] = [
  { valeur: "arcade", libelle: "Arcade (CPS / Naomi)", court: "Arcade" },
  { valeur: "nes-snes", libelle: "NES / SNES", court: "NES/SNES" },
  { valeur: "playstation", libelle: "PlayStation", court: "PlayStation" },
  { valeur: "nintendo", libelle: "Nintendo", court: "Nintendo" },
  { valeur: "sega", libelle: "Sega", court: "Sega" },
  { valeur: "xbox-pc", libelle: "Xbox / PC", court: "Xbox/PC" },
];

export const ERES: readonly { valeur: EreCapcom; libelle: string }[] = [
  { valeur: "street-fighter", libelle: "Street Fighter" },
  { valeur: "mega-man", libelle: "Mega Man" },
  { valeur: "resident-evil", libelle: "Resident Evil" },
  { valeur: "monster-hunter", libelle: "Monster Hunter" },
  { valeur: "devil-may-cry", libelle: "Devil May Cry" },
  { valeur: "ace-attorney", libelle: "Ace Attorney" },
  { valeur: "ghosts-n-goblins", libelle: "Ghosts 'n Goblins" },
  { valeur: "vs-fighting", libelle: "Vs. Fighting" },
  { valeur: "autre", libelle: "Autres licences" },
];

export const MARCHES: readonly { valeur: Marche; libelle: string }[] = [
  { valeur: "JAP", libelle: "Japon" },
  { valeur: "US", libelle: "États-Unis" },
  { valeur: "EU", libelle: "Europe" },
];

export type ObjetCatalogue = {
  id: string;
  slug: string;
  categorie: CategorieObjet;
  ere: EreCapcom;
  marche: Marche;
  titre: string;
  titreOriginal: string | null;
  editeur: string | null;
  edition: string | null;
  numero: number | null;
  annee: number | null;
  dateSortie: string | null;
  reference: string | null;
  details: string | null;
  lienOfficiel: string | null;
  imagePath: string | null;
  imageUrl: string | null;
};

export const libelleCategorie = (c: CategorieObjet) =>
  CATEGORIES.find((x) => x.valeur === c)?.libelle ?? c;

export const libelleEre = (e: EreCapcom) =>
  ERES.find((x) => x.valeur === e)?.libelle ?? e;

export const libelleMarche = (m: Marche) =>
  MARCHES.find((x) => x.valeur === m)?.libelle ?? m;

const FORMAT_DATE_FR = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/** Formate une date ISO (`YYYY-MM-DD`) en français (`6 février 1991`). */
export function formaterDateSortie(iso: string | null): string | null {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const date = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return null;
  return FORMAT_DATE_FR.format(date);
}
