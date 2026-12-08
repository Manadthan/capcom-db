import { describe, expect, it } from "vitest";
import type { ObjetCatalogue } from "@/lib/catalogue/types";
import { ensemblePossessions } from "@/lib/collection/collection";
import { calculerSuivi, verifierJetonSuivi } from "./suivi";

const BASE = {
  titreOriginal: null,
  edition: null,
  numero: null,
  dateSortie: null,
  reference: null,
  details: null,
  lienOfficiel: null,
  imagePath: null,
};

const OBJETS: ObjetCatalogue[] = [
  {
    ...BASE,
    id: "o1",
    slug: "street-fighter-2-world-warrior-arcade-jap",
    categorie: "arcade",
    ere: "street-fighter",
    marche: "JAP",
    titre: "Street Fighter II: The World Warrior",
    editeur: "Capcom",
    edition: "Arcade (CPS-1)",
    numero: 2,
    annee: 1991,
    reference: "CPS-014",
    imageUrl: "https://exemple.fr/sf2-680.webp",
  },
  {
    ...BASE,
    id: "o2",
    slug: "street-fighter-2-turbo-arcade-jap",
    categorie: "arcade",
    ere: "street-fighter",
    marche: "JAP",
    titre: "Street Fighter II' Turbo: Hyper Fighting",
    editeur: "Capcom",
    edition: "Arcade (CPS-1)",
    numero: 2,
    annee: 1992,
    reference: "CPS-022",
    imageUrl: null,
  },
  {
    ...BASE,
    id: "o3",
    slug: "resident-evil-ps1-jap",
    categorie: "playstation",
    ere: "resident-evil",
    marche: "JAP",
    titre: "Resident Evil",
    editeur: "Capcom",
    edition: "PlayStation",
    numero: 1,
    annee: 1996,
    imageUrl: "https://exemple.fr/re1.webp",
  },
];

describe("verifierJetonSuivi", () => {
  it("valide le jeton Bearer en temps constant", () => {
    expect(verifierJetonSuivi("Bearer capcom-secret", "capcom-secret")).toBe(
      true,
    );
    expect(verifierJetonSuivi("Bearer faux", "capcom-secret")).toBe(false);
    expect(verifierJetonSuivi(null, "capcom-secret")).toBe(false);
    expect(verifierJetonSuivi("Bearer capcom-secret", "")).toBe(false);
  });
});

describe("calculerSuivi", () => {
  const possessions = ensemblePossessions([{ objet_id: "o1" }]);

  it("calcule possédés, total, couverture, titre suggéré avec ?edition= et retire ?collection=", () => {
    expect(
      calculerSuivi({
        search:
          "?plateforme=arcade&serie=street-fighter&marche=jap&edition=Arcade+(CPS-1)&collection=manquants",
        objets: OBJETS,
        possessions,
      }),
    ).toEqual({
      source: "capcom-db",
      owned: 1,
      total: 2,
      coverUrl: "https://exemple.fr/sf2-680.webp",
      suggestedTitle:
        "Arcade (CPS / Naomi) · Street Fighter · Arcade (CPS-1) · Japon",
      url: "https://capcom-db.vercel.app/?categorie=arcade&ere=street-fighter&marche=jap&edition=Arcade+%28CPS-1%29",
    });
  });

  it("retombe sur « Capcom DB » sans filtre", () => {
    const res = calculerSuivi({ search: "", objets: OBJETS, possessions });
    expect(res.suggestedTitle).toBe("Capcom DB");
    expect(res.owned).toBe(1);
    expect(res.total).toBe(3);
    expect(res.url).toBe("https://capcom-db.vercel.app/");
    expect(res.items).toBeUndefined();
  });

  it("inclut le détail des items possédés et manquants quand ?items=1 est demandé", () => {
    const res = calculerSuivi({
      search:
        "?categorie=arcade&ere=street-fighter&marche=jap&edition=Arcade+(CPS-1)&items=1",
      objets: OBJETS,
      possessions,
    });
    expect(res.url).toBe(
      "https://capcom-db.vercel.app/?categorie=arcade&ere=street-fighter&marche=jap&edition=Arcade+%28CPS-1%29",
    );
    expect(res.items).toEqual([
      {
        id: "o1",
        title: "Street Fighter II: The World Warrior",
        imageUrl: "https://exemple.fr/sf2-680.webp",
        owned: true,
        url: "https://capcom-db.vercel.app/objets/street-fighter-2-world-warrior-arcade-jap",
      },
      {
        id: "o2",
        title: "Street Fighter II' Turbo: Hyper Fighting",
        imageUrl: null,
        owned: false,
        url: "https://capcom-db.vercel.app/objets/street-fighter-2-turbo-arcade-jap",
      },
    ]);
  });
});
