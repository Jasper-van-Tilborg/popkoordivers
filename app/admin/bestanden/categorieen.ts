// De onderdelen van de ledenomgeving die uit Bestanden komen. Elk heeft een
// eigen pagina in de admin (/admin/bestanden/<id>) en een eigen knop in de zijbalk.
export const CATEGORIEEN = [
  { id: "opnames",       label: "Oefenbestanden", enkel: "oefenbestand",      uitleg: "Oefenbestanden per stemgroep." },
  { id: "choreo",        label: "Choreografie",  enkel: "choreografie", uitleg: "Bewegingen en opstellingen bij de liedjes." },
  { id: "nieuwsbrieven", label: "Nieuwsbrieven", enkel: "nieuwsbrief", uitleg: "Nieuwsbrieven voor de leden." },
  { id: "alv",           label: "ALV-stukken",   enkel: "ALV-stuk",    uitleg: "Agenda, notulen en jaarstukken van de algemene ledenvergadering." },
] as const;

// Bij deze categorieën hoort elk bestand bij een stemgroep (of bij het hele koor)
export const MET_STEMGROEP: readonly string[] = ["opnames"];

// Bij deze categorieën hoort een bestand bij een liednummer uit de map van het koor
export const MET_LIEDNUMMER: readonly string[] = ["opnames", "choreo"];

// Documenten met een eigen datum (verschenen op / datum van de vergadering); daarop sorteren ze
export const MET_DATUM: readonly string[] = ["nieuwsbrieven", "alv"];

export type CategorieId = (typeof CATEGORIEEN)[number]["id"];
export const categorie = (id: string) => CATEGORIEEN.find((c) => c.id === id);
