import { redirect } from "next/navigation";
import { huidigeSessie } from "@/lib/auth";
import { NL, Zin, dagVan, voegSamen } from "../_components/activiteit";
import Paginas from "../_components/Paginas";
import Filters from "./Filters";

const PER_PAGINA = 50;
const PER_KEER = 1000;   // meer geeft Supabase niet in één keer

const FILTERS = [
  { id: "",          label: "Alles",          soorten: null },
  { id: "agenda",    label: "Agenda",         soorten: ["optreden"] },
  { id: "nieuws",    label: "Nieuws",         soorten: ["bericht"] },
  { id: "media",     label: "Foto's & video's", soorten: ["album", "foto", "video"] },
  { id: "bestanden", label: "Ledenomgeving",  soorten: ["bestand", "groep"] },
  { id: "gebruikers", label: "Gebruikers",    soorten: ["lid"] },
];

const dagTitel = (iso: string, nu: Date) => {
  const gisteren = new Date(nu.getTime() - 864e5);
  if (dagVan(new Date(iso)) === dagVan(nu)) return "Vandaag";
  if (dagVan(new Date(iso)) === dagVan(gisteren)) return "Gisteren";
  const t = new Date(iso).toLocaleDateString("nl-NL", { timeZone: NL, weekday: "long", day: "numeric", month: "long", year: "numeric" });
  return t.charAt(0).toUpperCase() + t.slice(1);
};

export default async function ActiviteitPage({ searchParams }: { searchParams: Promise<{ soort?: string; wie?: string; pagina?: string }> }) {
  const { soort = "", wie = "", pagina: gevraagd } = await searchParams;
  const pagina = Math.max(1, Math.floor(Number(gevraagd)) || 1);
  const ik = await huidigeSessie();
  if (ik?.rol !== "admin") redirect("/admin");
  const { supabase } = ik;

  const filter = FILTERS.find((f) => f.id === soort) ?? FILTERS[0];
  const lees = (vanaf: number) => {
    let q = supabase.from("activiteit").select("id, wanneer, wie, wie_naam, actie, soort, item_id, item_naam", { count: "exact" }).order("id", { ascending: false }).range(vanaf, vanaf + PER_KEER - 1);
    if (filter.soorten) q = q.in("soort", filter.soorten);
    if (wie) q = q.eq("wie", wie);
    return q;
  };
  const [{ data, count }, { data: mensen }] = await Promise.all([
    lees(0),
    supabase.from("activiteit").select("wie, wie_naam").order("id", { ascending: false }).limit(500),
  ]);

  // Eerst alles samenvoegen en dan pas in pagina's delen: anders valt een reeks op
  // de grens van twee pagina's uit elkaar en is de ene pagina veel korter dan de andere.
  const rest = await Promise.all(Array.from({ length: Math.ceil((count ?? 0) / PER_KEER) - 1 }, (_, i) => lees((i + 1) * PER_KEER)));
  const alle = voegSamen([data ?? [], ...rest.map((r) => r.data ?? [])].flat());
  const totaal = Math.ceil(alle.length / PER_PAGINA);

  // De eerste pagina van deze keuze; Paginas.tsx zet er het paginanummer achter
  const keuze = new URLSearchParams(Object.entries({ soort, wie }).filter(([, v]) => v)).toString();
  const basis = `/admin/activiteit${keuze ? `?${keuze}` : ""}`;
  // Een paginanummer dat niet (meer) bestaat
  if (pagina > 1 && pagina > totaal) redirect(basis);

  const regels = alle.slice((pagina - 1) * PER_PAGINA, pagina * PER_PAGINA);
  const personen = [...new Map((mensen ?? []).filter((m) => m.wie).map((m) => [m.wie!, m.wie_naam ?? "Onbekend"])).entries()];
  const nu = new Date();

  const dagen: { titel: string; regels: typeof regels }[] = [];
  for (const r of regels) {
    const titel = dagTitel(r.wanneer, nu);
    const laatste = dagen[dagen.length - 1];
    if (laatste?.titel === titel) laatste.regels.push(r);
    else dagen.push({ titel, regels: [r] });
  }

  return (
    <div className="adm-page">
      <header className="adm-head">
        <div>
          <h1>Activiteit</h1>
          <p className="adm-sub">Wie wat heeft gedaan in de admin. Alleen beheerders zien dit.</p>
        </div>
      </header>

      <Filters soort={filter.id} wie={wie} soorten={FILTERS} personen={personen} />

      <div className="adm-content">
        {dagen.length === 0 ? (
          <div className="adm-empty"><p className="adm-empty-title">Geen activiteit gevonden</p><p>Wijzigingen in de admin verschijnen hier vanzelf.</p></div>
        ) : dagen.map((d) => (
          <section key={d.titel} className="adm-group">
            <h2 className="adm-group-title">{d.titel}</h2>
            <ul className="adm-list adm-logboek">
              {d.regels.map((r) => (
                <li key={r.id}>
                  <time dateTime={r.wanneer}>{new Date(r.wanneer).toLocaleTimeString("nl-NL", { timeZone: NL, hour: "2-digit", minute: "2-digit" })}</time>
                  <span><Zin a={r} /></span>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <Paginas pagina={pagina} totaal={totaal} basis={basis} label="Pagina's met activiteit" />
      </div>
    </div>
  );
}
