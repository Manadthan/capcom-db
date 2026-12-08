import "server-only";
import { supabaseEnvOptionnel } from "@/lib/supabase/env";
import { toutesLesPages } from "@/lib/supabase/pages";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import { resoudreImageObjet } from "@/lib/visuels/stockage";
import type { Database } from "@/types/database";
import { TRI_PAR_DEFAUT, trierObjets } from "./tri";
import type { ObjetCatalogue } from "./types";

type LigneObjet = Database["capcom"]["Tables"]["objets"]["Row"];

/** Jeu de démonstration utilisé uniquement si Supabase n'est pas encore configuré (ex. 1er build Vercel). */
export const OBJETS_DEPART: ObjetCatalogue[] = [
  {
    id: "00000000-0000-0000-0000-000000000001",
    slug: "mega-man-2-nes-jap",
    categorie: "nes-snes",
    ere: "mega-man",
    marche: "JAP",
    titre: "Mega Man 2",
    titreOriginal: "ロックマン2 Dr.ワイリーの謎",
    editeur: "Capcom",
    edition: "Famicom",
    numero: 2,
    annee: 1988,
    dateSortie: "1988-12-24",
    reference: "CAP-XR",
    details:
      "8 Robot Masters, bande-son légendaire et opus le plus vendu de la série classique",
    lienOfficiel: null,
    imagePath: null,
    imageUrl: null,
  },
  {
    id: "00000000-0000-0000-0000-000000000002",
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
    details: "Phénomène mondial qui a défini le jeu de combat 2D moderne",
    lienOfficiel: null,
    imagePath: null,
    imageUrl: null,
  },
  {
    id: "00000000-0000-0000-0000-000000000003",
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
    dateSortie: "1996-03-22",
    reference: "SLPS-00222",
    details:
      "Acte fondateur du survival horror moderne par Shinji Mikami · Manoir Spencer",
    lienOfficiel: null,
    imagePath: null,
    imageUrl: null,
  },
  {
    id: "00000000-0000-0000-0000-000000000004",
    slug: "devil-may-cry-ps2-jap",
    categorie: "playstation",
    ere: "devil-may-cry",
    marche: "JAP",
    titre: "Devil May Cry",
    titreOriginal: "デビル メイ クライ",
    editeur: "Capcom",
    edition: "PlayStation 2",
    numero: 1,
    annee: 2001,
    dateSortie: "2001-08-23",
    reference: "SLPM-65038",
    details:
      "Créé par Hideki Kamiya · Acte fondateur du beat 'em all stylisé en 3D",
    lienOfficiel: null,
    imagePath: null,
    imageUrl: null,
  },
  {
    id: "00000000-0000-0000-0000-000000000005",
    slug: "monster-hunter-wilds-ps5-jap",
    categorie: "playstation",
    ere: "monster-hunter",
    marche: "JAP",
    titre: "Monster Hunter Wilds",
    titreOriginal: "モンスターハンターワイルズ",
    editeur: "Capcom",
    edition: "PlayStation 5",
    numero: 6,
    annee: 2025,
    dateSortie: "2025-02-28",
    reference: "ELJM-30562",
    details:
      "Terres interdites aux écosystèmes dynamiques, monture Seikret et cross-play complet",
    lienOfficiel: null,
    imagePath: null,
    imageUrl: null,
  },
];

function versObjet(l: LigneObjet): ObjetCatalogue {
  const imagePath = l.image_path ?? null;
  const imageUrl = l.image_url ?? null;
  return {
    id: l.id,
    slug: l.slug,
    categorie: l.categorie,
    ere: l.ere,
    marche: l.marche,
    titre: l.titre,
    titreOriginal: l.titre_original ?? null,
    editeur: l.editeur ?? null,
    edition: l.edition ?? null,
    numero: l.numero ?? null,
    annee: l.annee ?? null,
    dateSortie: l.date_sortie ?? null,
    reference: l.reference ?? null,
    details: l.details ?? null,
    lienOfficiel: l.lien_officiel ?? null,
    imagePath,
    imageUrl: resoudreImageObjet({ imagePath, imageUrl }),
  };
}

export async function chargerCatalogue(): Promise<ObjetCatalogue[]> {
  if (!supabaseEnvOptionnel())
    return trierObjets(OBJETS_DEPART, TRI_PAR_DEFAUT);
  const supabase = createSupabasePublicClient();
  const lignes = await toutesLesPages<LigneObjet>(
    (de, a) =>
      supabase
        .from("objets")
        .select("*")
        .order("annee", { ascending: true, nullsFirst: false })
        .order("titre")
        .order("id")
        .range(de, a),
    "Catalogue Capcom",
  );
  return trierObjets(lignes.map(versObjet), TRI_PAR_DEFAUT);
}

export async function chargerObjetParSlug(
  slug: string,
): Promise<ObjetCatalogue | null> {
  if (!supabaseEnvOptionnel()) {
    return OBJETS_DEPART.find((o) => o.slug === slug) ?? null;
  }
  const { data, error } = await createSupabasePublicClient()
    .from("objets")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw new Error(`Objet ${slug} illisible : ${error.message}`);
  return data ? versObjet(data) : null;
}
