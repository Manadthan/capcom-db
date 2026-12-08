import { describe, expect, it } from "vitest";
import { genererSlug, validerObjetFormulaire } from "./formulaire";

function form(champs: Record<string, string>): FormData {
  const fd = new FormData();
  for (const [k, v] of Object.entries(champs)) fd.set(k, v);
  return fd;
}

describe("formulaire d'objet capcom-db", () => {
  it("génère un slug propre sans accents ni caractères spéciaux", () => {
    expect(genererSlug("Ōkami — Édition HD (2012)!")).toBe(
      "okami-edition-hd-2012",
    );
    expect(genererSlug("  Street Fighter II': Champion Edition ")).toBe(
      "street-fighter-ii-champion-edition",
    );
  });

  it("valide une saisie complète et déduit l'année depuis la date de sortie", () => {
    const res = validerObjetFormulaire(
      form({
        titre: "Street Fighter II: The World Warrior",
        categorie: "arcade",
        ere: "street-fighter",
        marche: "jap",
        editeur: "Capcom",
        edition: "Arcade (CPS-1)",
        numero: "2",
        date_sortie: "1991-02-06",
        reference: "CPS-014",
        lien_officiel: "https://www.capcom-games.com/streetfighter/",
        details: "Phénomène mondial sur CPS-1",
      }),
    );
    expect(res).toEqual({
      ok: true,
      donnees: {
        slug: "street-fighter-ii-the-world-warrior",
        categorie: "arcade",
        ere: "street-fighter",
        marche: "JAP",
        titre: "Street Fighter II: The World Warrior",
        titre_original: null,
        editeur: "Capcom",
        edition: "Arcade (CPS-1)",
        numero: 2,
        annee: 1991,
        date_sortie: "1991-02-06",
        reference: "CPS-014",
        details: "Phénomène mondial sur CPS-1",
        lien_officiel: "https://www.capcom-games.com/streetfighter/",
        image_url: null,
      },
    });
  });

  it("rejette les valeurs invalides (titre vide, année hors bornes, URL javascript, épisode négatif)", () => {
    const res = validerObjetFormulaire(
      form({
        titre: "   ",
        slug: "../hack",
        categorie: "inconnue",
        ere: "inconnue",
        marche: "FR",
        numero: "0",
        annee: "1980",
        date_sortie: "06/02/1991",
        lien_officiel: "javascript:alert(1)",
        image_url: "ftp://example.com/a.jpg",
      }),
    );
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.erreurs.length).toBeGreaterThanOrEqual(8);
    }
  });
});
