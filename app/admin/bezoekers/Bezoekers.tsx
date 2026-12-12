import type { CSSProperties } from "react";
import { LEDEN, PERIODES, WEBSITE, perDag, top, totaal, venster, type Dag, type Periode as Dagen, type Rij } from "@/lib/bezoekers";
import Periode from "./Periode";

const getal = (n: number) => n.toLocaleString("nl-NL");
const tel = (n: number, een: string, meer: string) => `${getal(n)} ${n === 1 ? een : meer}`;
const datum = (dag: string, opties: Intl.DateTimeFormatOptions) => new Date(`${dag}T00:00:00Z`).toLocaleDateString("nl-NL", { timeZone: "UTC", ...opties });

const PAGINAS: Record<string, string> = {
  "/": "Home", "/agenda": "Agenda", "/nieuws": "Nieuws", "/media": "Media", "/over-ons": "Over ons", "/contact": "Contact",
  "/leden": "Start", "/leden/opnames": "Oefenbestanden", "/leden/choreo": "Choreografie", "/leden/fotos": "Foto's & video's",
  "/leden/nieuwsbrieven": "Nieuwsbrieven", "/leden/wie-is-wie": "Wie is wie", "/leden/instellingen": "Instellingen",
};
const APPARATEN: Record<string, string> = { desktop: "Computer", mobile: "Telefoon", tablet: "Tablet" };
const landen = new Intl.DisplayNames(["nl"], { type: "region" });
const land = (code: string) => { try { return landen.of(code) ?? code; } catch { return code; } };

const OVERIG = "Others";
const naamPagina   = (w: string) => (w === OVERIG ? "Overige pagina's" : PAGINAS[w] ?? w);
const naamHerkomst = (w: string) => (w === OVERIG ? "Overige" : w ? w.replace(/^www\./, "") : "Direct of onbekend");
const naamApparaat = (w: string) => APPARATEN[w] ?? (w === OVERIG ? "Overige" : w || "Onbekend");
const naamLand     = (w: string) => (w === OVERIG ? "Overige" : w ? land(w) : "Onbekend");

// Wat Beheer → Bezoekers laat zien; page.tsx controleert eerst of je beheerder bent.
export default async function Bezoekers({ dagen }: { dagen: Dagen }) {
  const v = venster(dagen);

  let cijfers;
  try {
    const [website, leden, reeks, paginas, herkomst, apparaten, landenTop, ledenPaginas] = await Promise.all([
      totaal(v, WEBSITE),
      totaal(v, LEDEN),
      perDag(v, WEBSITE),
      top(v, WEBSITE, "requestPath"),
      top(v, WEBSITE, "referrerHostname", 6),
      top(v, WEBSITE, "deviceType", 4),
      top(v, WEBSITE, "country", 6),
      top(v, LEDEN, "requestPath"),
    ]);
    cijfers = { website, leden, reeks, paginas, herkomst, apparaten, landenTop, ledenPaginas };
  } catch (e) {
    console.error("Bezoekerscijfers ophalen mislukt:", e);
  }

  return (
    <div className="adm-page">
      <header className="adm-head">
        <div>
          <h1>Bezoekers</h1>
          <p className="adm-sub">{datum(v.since, { day: "numeric", month: "long" })} t/m {datum(v.tot, { day: "numeric", month: "long" })}</p>
        </div>
      </header>

      <Periode dagen={dagen} keuzes={PERIODES} />

      <div className="adm-content">
        {!cijfers ? (
          <section className="adm-blok">
            <div className="adm-blok-kop"><h2>Niet beschikbaar</h2></div>
            <p className="adm-blok-leeg">
              {process.env.VERCEL_TOKEN ? "Vercel geeft de bezoekerscijfers nu niet door. Probeer het later opnieuw." : "VERCEL_TOKEN ontbreekt in de instellingen van de server."}
            </p>
          </section>
        ) : (
          <>
            <section className="adm-blok adm-blok--ruimte">
              <dl className="adm-cijfers adm-cijfers--vier adm-cijfers--los">
                <div><dt>Bezoekers website</dt><dd>{getal(cijfers.website.visitors)}</dd></div>
                <div><dt>Paginaweergaven website</dt><dd>{getal(cijfers.website.pageviews)}</dd></div>
                <div><dt>Bezoekers ledenomgeving</dt><dd>{getal(cijfers.leden.visitors)}</dd></div>
                <div><dt>Paginaweergaven ledenomgeving</dt><dd>{getal(cijfers.leden.pageviews)}</dd></div>
              </dl>
            </section>

            <section className="adm-blok adm-blok--ruimte adm-blok--grafiek">
              <div className="adm-blok-kop"><h2>Paginaweergaven website per dag</h2></div>
              <PerDag reeks={cijfers.reeks} />
            </section>

            <div className="adm-grid-overzicht">
              <div>
                <Ranglijst titel="Meest bekeken op de website" eenheid="weergaven" rijen={cijfers.paginas} naam={naamPagina} maat="pageviews" />
                <Ranglijst titel="Meest bekeken in de ledenomgeving" eenheid="weergaven" rijen={cijfers.ledenPaginas} naam={naamPagina} maat="pageviews" />
              </div>
              <div>
                <Ranglijst titel="Herkomst" eenheid="bezoekers" rijen={cijfers.herkomst} naam={naamHerkomst} maat="visitors" />
                <Ranglijst titel="Apparaat" eenheid="bezoekers" rijen={cijfers.apparaten} naam={naamApparaat} maat="visitors" />
                <Ranglijst titel="Land" eenheid="bezoekers" rijen={cijfers.landenTop} naam={naamLand} maat="visitors" />
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// Eén kolom per dag, de drukste dag met zijn aantal erboven; de rest staat in de tooltip
function PerDag({ reeks }: { reeks: Dag[] }) {
  const max = Math.max(...reeks.map((d) => d.pageviews));
  if (!max) return <p className="adm-blok-leeg">Nog geen bezoekers in deze periode.</p>;
  const piek = reeks.findIndex((d) => d.pageviews === max);
  const stap = reeks.length > 10 ? 7 : 1;

  return (
    <div className="adm-dagkolommen">
      <ol aria-label="Paginaweergaven per dag">
        {reeks.map((d, i) => {
          const wanneer = datum(d.dag, { weekday: "short", day: "numeric", month: "short" });
          const kant = i < 3 ? "links" : i > reeks.length - 4 ? "rechts" : undefined;
          return (
            <li key={d.dag} tabIndex={0} aria-label={`${wanneer}: ${tel(d.pageviews, "weergave", "weergaven")}, ${tel(d.visitors, "bezoeker", "bezoekers")}`} data-kant={kant} style={{ "--h": `${(d.pageviews / max) * 100}%` } as CSSProperties}>
              <span className="adm-dagkolom-vak">
                {i === piek && <span className="adm-dagkolom-piek" aria-hidden="true">{getal(max)}</span>}
                {d.pageviews > 0 && <span className="adm-dagkolom" />}
                <span className="adm-dagkolom-tip" aria-hidden="true">
                  <strong>{wanneer}</strong>
                  <span>{tel(d.pageviews, "weergave", "weergaven")}</span>
                  <span>{tel(d.visitors, "bezoeker", "bezoekers")}</span>
                </span>
              </span>
              <span className="adm-dagkolom-as" aria-hidden="true">
                {(reeks.length - 1 - i) % stap === 0 ? (stap === 1 ? datum(d.dag, { weekday: "short" }) : datum(d.dag, { day: "numeric", month: "short" })) : ""}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function Ranglijst({ titel, eenheid, rijen, naam, maat }: {
  titel: string;
  eenheid: string;
  rijen: Rij[];
  naam: (w: string) => string;
  maat: "pageviews" | "visitors";
}) {
  // "Overige" is een optelling van meerdere waarden: geen balk, anders lijkt die de grootste
  const max = Math.max(0, ...rijen.filter((r) => r.waarde !== OVERIG).map((r) => r[maat]));
  const leeg = !rijen.some((r) => r[maat] > 0);
  return (
    <section className="adm-blok">
      <div className="adm-blok-kop"><h2>{titel}</h2><span className="adm-blok-eenheid">{eenheid}</span></div>
      {leeg ? (
        <p className="adm-blok-leeg">Nog niets in deze periode.</p>
      ) : (
        <ol className="adm-rang">
          {rijen.map((r) => (
            <li key={r.waarde} data-overig={r.waarde === OVERIG || undefined}>
              <span className="adm-rang-naam" title={r.waarde || undefined}>{naam(r.waarde)}</span>
              <span className="adm-rang-getal">{getal(r[maat])}</span>
              {r.waarde !== OVERIG && <span className="adm-rang-balk" aria-hidden="true"><span style={{ width: `${Math.max((r[maat] / max) * 100, 1)}%` }} /></span>}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
