// Bezoekerscijfers uit Vercel Web Analytics, voor Beheer → Bezoekers.
// De meting zelf doet <Analytics /> in app/layout.tsx; hier lezen we alleen.
// https://vercel.com/docs/analytics/web-analytics-api

const API = "https://api.vercel.com/v1/query/web-analytics/visits";
const PROJECT = "prj_HJA4qEjWtUaLuqETwC05aCCDs9YC";
const TEAM = "team_OMrTCA4qpeJlSbSQi9SYG7PT";

// Het Hobby-abonnement van Vercel geeft alleen de laatste 31 dagen prijs
export const PERIODES = [7, 30] as const;
export type Periode = (typeof PERIODES)[number];

// Wat bij de openbare website hoort en wat bij de ledenomgeving; de admin telt niet mee
export const WEBSITE = "not startswith(requestPath,'/admin') and not startswith(requestPath,'/leden')";
export const LEDEN = "startswith(requestPath,'/leden') and requestPath ne '/leden/login'";

export type Totaal = { pageviews: number; visitors: number };
export type Rij = Totaal & { waarde: string };
export type Dag = Totaal & { dag: string };

// since en until gaan naar Vercel; tot is de laatste dag die we tonen (vandaag)
type Venster = { since: string; until: string; tot: string };

async function vraag<T>(pad: string, params: Record<string, string>): Promise<T> {
  const token = process.env.VERCEL_TOKEN;
  if (!token) throw new Error("VERCEL_TOKEN ontbreekt");
  const q = new URLSearchParams({ teamId: TEAM, projectId: PROJECT, ...params });
  const res = await fetch(`${API}/${pad}?${q}`, {
    headers: { Authorization: `Bearer ${token}` },
    next: { revalidate: 300 },
  });
  if (!res.ok) throw new Error(`Vercel ${res.status}: ${await res.text().catch(() => "")}`);
  return ((await res.json()) as { data: T }).data;
}

// De laatste n dagen, vandaag meegerekend (Vercel rekent in UTC-dagen).
// Als einde geven we morgen mee: met until = vandaag laat Vercel bij de
// ranglijsten vandaag weg (dan telt het tot 01:00), bij een tijdstip juist
// bij de totalen. Met morgen zit vandaag er overal in.
export function venster(n: Periode, nu = new Date()): Venster {
  const dag = (d: Date) => d.toISOString().slice(0, 10);
  return { since: dag(new Date(nu.getTime() - (n - 1) * 864e5)), until: dag(new Date(nu.getTime() + 864e5)), tot: dag(nu) };
}

const periode = (v: Venster) => ({ since: v.since, until: v.until });

export const totaal = (v: Venster, filter: string) => vraag<Totaal>("count", { ...periode(v), filter });

export async function perDag(v: Venster, filter: string): Promise<Dag[]> {
  const rijen = await vraag<(Totaal & { timestamp: string })[]>("aggregate", { ...periode(v), filter, by: "day" });
  return rijen
    .map((r) => ({ dag: r.timestamp.slice(0, 10), pageviews: r.pageviews, visitors: r.visitors }))
    .filter((r) => r.dag >= v.since && r.dag <= v.tot);
}

// De grootste waarden van één kenmerk (pagina, herkomst, land...), "Others" als laatste
export async function top(v: Venster, filter: string, by: string, limit = 8): Promise<Rij[]> {
  const rijen = await vraag<(Totaal & Record<string, string | number>)[]>("aggregate", { ...periode(v), filter, by, limit: String(limit) });
  return rijen
    .map((r) => ({ waarde: String(r[by] ?? ""), pageviews: r.pageviews, visitors: r.visitors }))
    .filter((r) => r.pageviews > 0)
    .sort((a, b) => Number(a.waarde === "Others") - Number(b.waarde === "Others") || b.pageviews - a.pageviews);
}
