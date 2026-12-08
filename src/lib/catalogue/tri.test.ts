import { describe, expect, it } from "vitest";
import { estTriCatalogue, TRI_PAR_DEFAUT, trierObjets } from "./tri";
import type { ObjetCatalogue } from "./types";

const BASE: Omit<
  ObjetCatalogue,
  "id" | "slug" | "titre" | "annee" | "dateSortie" | "numero"
> = {
  categorie: "nes-snes",
  ere: "mega-man",
  marche: "JAP",
  titreOriginal: null,
  editeur: "Capcom",
  edition: "Famicom",
  reference: null,
  details: null,
  lienOfficiel: null,
  imagePath: null,
  imageUrl: null,
};

const OBJETS: ObjetCatalogue[] = [
  {
    ...BASE,
    id: "a",
    slug: "mega-man-10",
    titre: "Mega Man 10",
    annee: 2010,
    dateSortie: "2010-03-01",
    numero: 10,
  },
  {
    ...BASE,
    id: "b",
    slug: "mega-man-2",
    titre: "Mega Man 2",
    annee: 1988,
    dateSortie: "1988-12-24",
    numero: 2,
  },
  {
    ...BASE,
    id: "c",
    slug: "capcom-sans-date",
    titre: "Anthologie Capcom",
    annee: null,
    dateSortie: null,
    numero: null,
  },
  {
    ...BASE,
    id: "d",
    slug: "mega-man-1",
    titre: "Mega Man 1",
    annee: 1988,
    dateSortie: "1988-02-10",
    numero: 1,
  },
  {
    ...BASE,
    id: "e",
    slug: "guide-1988-sans-jour",
    titre: "Guide Mega Man",
    annee: 1988,
    dateSortie: null,
    numero: null,
  },
  {
    ...BASE,
    id: "f",
    slug: "street-fighter-6",
    titre: "Street Fighter 6",
    annee: 2023,
    dateSortie: "2023-06-02",
    numero: 6,
  },
];

describe("tri du catalogue capcom-db", () => {
  it("valide les clés de tri connues", () => {
    expect(TRI_PAR_DEFAUT).toBe("anciens");
    expect(estTriCatalogue("anciens")).toBe(true);
    expect(estTriCatalogue("recents")).toBe(true);
    expect(estTriCatalogue("az")).toBe(true);
    expect(estTriCatalogue("za")).toBe(true);
    expect(estTriCatalogue("numero")).toBe(true);
    expect(estTriCatalogue("inconnu")).toBe(false);
    expect(estTriCatalogue(null)).toBe(false);
  });

  it("trie du plus ancien au plus récent en gardant les objets sans date à la fin", () => {
    const ordre = trierObjets(OBJETS, "anciens").map((o) => o.slug);
    expect(ordre).toEqual([
      "mega-man-1",
      "mega-man-2",
      "guide-1988-sans-jour",
      "mega-man-10",
      "street-fighter-6",
      "capcom-sans-date",
    ]);
  });

  it("trie du plus récent au plus ancien en gardant les objets sans date à la fin", () => {
    const ordre = trierObjets(OBJETS, "recents").map((o) => o.slug);
    expect(ordre).toEqual([
      "street-fighter-6",
      "mega-man-10",
      "mega-man-2",
      "mega-man-1",
      "guide-1988-sans-jour",
      "capcom-sans-date",
    ]);
  });

  it("trie par titre A → Z avec tri numérique naturel (Mega Man 2 avant Mega Man 10)", () => {
    const ordre = trierObjets(OBJETS, "az").map((o) => o.slug);
    expect(ordre).toEqual([
      "capcom-sans-date",
      "guide-1988-sans-jour",
      "mega-man-1",
      "mega-man-2",
      "mega-man-10",
      "street-fighter-6",
    ]);
  });

  it("trie par titre Z → A avec tri numérique naturel", () => {
    const ordre = trierObjets(OBJETS, "za").map((o) => o.slug);
    expect(ordre).toEqual([
      "street-fighter-6",
      "mega-man-10",
      "mega-man-2",
      "mega-man-1",
      "guide-1988-sans-jour",
      "capcom-sans-date",
    ]);
  });

  it("trie par numéro croissant et place les objets sans numéro à la fin", () => {
    const ordre = trierObjets(OBJETS, "numero").map((o) => o.slug);
    expect(ordre).toEqual([
      "mega-man-1",
      "mega-man-2",
      "street-fighter-6",
      "mega-man-10",
      "capcom-sans-date",
      "guide-1988-sans-jour",
    ]);
  });

  it("ne mute pas le tableau d'entrée", () => {
    const avant = OBJETS.map((o) => o.slug);
    trierObjets(OBJETS, "recents");
    expect(OBJETS.map((o) => o.slug)).toEqual(avant);
  });
});
