import { describe, expect, it } from "vitest";
import {
  anneesProposees,
  editeursProposes,
  editionsProposees,
  filtrerObjets,
  filtresDepuisParametres,
  SANS_FILTRE,
  versParametres,
} from "./filtres";
import { formaterDateSortie, type ObjetCatalogue } from "./types";

const BASE = {
  edition: null,
  numero: null,
  dateSortie: null,
  details: null,
  lienOfficiel: null,
  imagePath: null,
  imageUrl: null,
};

const OBJETS: ObjetCatalogue[] = [
  {
    ...BASE,
    id: "1",
    slug: "mega-man-2-nes-jap",
    categorie: "nes-snes",
    ere: "mega-man",
    marche: "JAP",
    titre: "Mega Man 2",
    titreOriginal: "ロックマン2 Dr.ワイリーの謎",
    editeur: "Capcom",
    edition: "Famicom",
    annee: 1988,
    reference: "CAP-XR",
  },
  {
    ...BASE,
    id: "2",
    slug: "street-fighter-2-world-warrior-arcade-jap",
    categorie: "arcade",
    ere: "street-fighter",
    marche: "JAP",
    titre: "Street Fighter II: The World Warrior",
    titreOriginal: "ストリートファイターII",
    editeur: "Capcom",
    edition: "Arcade (CPS-1)",
    numero: 2,
    annee: 1991,
    dateSortie: "1991-02-06",
    reference: "CPS-014",
    details: "Phénomène mondial · Ryu et Ken",
  },
  {
    ...BASE,
    id: "3",
    slug: "resident-evil-ps1-jap",
    categorie: "playstation",
    ere: "resident-evil",
    marche: "JAP",
    titre: "Resident Evil",
    titreOriginal: "バイオハザード",
    editeur: "Capcom",
    edition: "PlayStation",
    numero: 1,
    annee: 1996,
    reference: "SLPS-00222",
    details: "Survival horror de Shinji Mikami",
  },
];

describe("filtres URL capcom-db", () => {
  it("lit et sérialise les filtres (y compris ?plateforme=, ?serie=, ?region=, ?edition= et ?tri=)", () => {
    const f = filtresDepuisParametres(
      "?plateforme=arcade&serie=street-fighter&region=jap&editeur=Capcom&edition=Arcade+(CPS-1)&annee=1991&q=ryu&collection=possedes",
    );
    expect(f).toEqual({
      categorie: "arcade",
      ere: "street-fighter",
      marche: "JAP",
      editeur: "Capcom",
      edition: "Arcade (CPS-1)",
      annee: "1991",
      q: "ryu",
      collection: "possedes",
      tri: "anciens",
    });
    expect(versParametres(f)).toBe(
      "?categorie=arcade&ere=street-fighter&marche=jap&editeur=Capcom&edition=Arcade+%28CPS-1%29&annee=1991&q=ryu&collection=possedes",
    );

    const fTrie = filtresDepuisParametres("?categorie=playstation&tri=recents");
    expect(fTrie.tri).toBe("recents");
    expect(versParametres(fTrie)).toBe("?categorie=playstation&tri=recents");

    const fSouhaits = filtresDepuisParametres("?collection=souhaits");
    expect(fSouhaits.collection).toBe("souhaits");
    expect(versParametres(fSouhaits)).toBe("?collection=souhaits");
  });

  it("ignore les valeurs inconnues", () => {
    expect(
      filtresDepuisParametres(
        "?categorie=inconnu&ere=xyz&marche=uk&annee=99&collection=tout&tri=aleatoire",
      ),
    ).toEqual(SANS_FILTRE);
  });

  it("filtre par plateforme / édition et cherche dans les détails", () => {
    expect(
      filtrerObjets(OBJETS, {
        ...SANS_FILTRE,
        categorie: "arcade",
        edition: "Arcade (CPS-1)",
      }).map((o) => o.slug),
    ).toEqual(["street-fighter-2-world-warrior-arcade-jap"]);

    expect(
      filtrerObjets(OBJETS, { ...SANS_FILTRE, q: "mikami" }).map((o) => o.slug),
    ).toEqual(["resident-evil-ps1-jap"]);
  });

  it("propose éditeurs, systèmes/éditions et années triées", () => {
    expect(editeursProposes(OBJETS)).toEqual(["Capcom"]);
    expect(editionsProposees(OBJETS)).toEqual([
      "Arcade (CPS-1)",
      "Famicom",
      "PlayStation",
    ]);
    expect(anneesProposees(OBJETS)).toEqual(["1996", "1991", "1988"]);
  });

  it("formate les dates de sortie en français", () => {
    expect(formaterDateSortie("1991-02-06")).toBe("6 février 1991");
    expect(formaterDateSortie("invalide")).toBeNull();
    expect(formaterDateSortie(null)).toBeNull();
  });
});
