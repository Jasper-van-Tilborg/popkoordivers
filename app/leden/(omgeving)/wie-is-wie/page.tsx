import { downloadUrl } from "@/lib/r2";
import { Kop, Sectie } from "../Kop";
import { STEMGROEPEN, db, initialen, sessie } from "../data";
import { gewoon } from "./naam";
import Smoelenboek from "./Smoelenboek";

// Een rond portret, of de initialen als er geen foto is
function Avatar({ naam, foto, className }: { naam: string; foto: string | null; className: string }) {
  return (
    <span className={`leden-avatar ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {foto ? <img src={foto} alt="" loading="lazy" /> : initialen(naam)}
    </span>
  );
}

// Smoelenboek en portretten staan uit tot het bestuur erover besluit (AP Diny).
// Ze blijven in Admin → Wie is wie beheerbaar; op true zetten toont ze weer.
const SMOELENBOEK_TONEN = false;

const Chevron = () => (
  <span className="leden-album__chevron" aria-hidden="true">
    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth={2.2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" /></svg>
  </span>
);

export default async function WieIsWiePage() {
  const supabase = await db();
  // sessie() hoort erbij: zonder login gaat die naar de loginpagina voordat er iets getoond wordt
  const [, { data: groepenRaw }] = await Promise.all([
    sessie(),
    supabase.from("groepen").select("id, naam, soort, toelichting, contactpersoon_id, volgorde, leden:groepsleden!groepsleden_groep_id_fkey(id, naam, functie, volgorde, foto_key)").order("volgorde"),
  ]);

  // Bestuur, smoelenboek en commissies (Admin → Wie is wie)
  const groepen = (groepenRaw ?? []).map((g) => ({ ...g, leden: [...g.leden].sort((a, b) => a.volgorde - b.volgorde) }));
  const bestuursleden = groepen.find((g) => g.soort === "bestuur")?.leden ?? [];
  const commissies = groepen
    .filter((g) => (g.soort === "commissie" || g.soort === "overig") && g.leden.length > 0)
    .sort((a, b) => Number(a.soort === "overig") - Number(b.soort === "overig") || a.volgorde - b.volgorde)
    .map((g) => ({ ...g, contact: bestuursleden.find((l) => l.id === g.contactpersoon_id)?.naam ?? null }));
  const smoelenboek = groepen.find((g) => g.soort === "smoelenboek");
  // Portretten staan in de privé bucket: tijdelijke links (1 uur geldig)
  const leden = !SMOELENBOEK_TONEN ? [] : await Promise.all((smoelenboek?.leden ?? []).map(async (l) => ({
    id: l.id, naam: l.naam, functie: l.functie, initialen: initialen(l.naam), foto: l.foto_key ? await downloadUrl(l.foto_key) : null,
  })));
  // Bestuur en commissies krijgen het portret uit het smoelenboek, als de naam daar (ongeveer) zo in staat
  const fotos = new Map(leden.filter((l) => l.foto).map((l) => [gewoon(l.naam), l.foto]));
  const fotoVan = (naam: string) => fotos.get(gewoon(naam)) ?? null;

  return (
    <>
      <Kop titel="Wie is wie" tekst={SMOELENBOEK_TONEN ? "Het bestuur, de commissies en wie erin zitten, en het smoelenboek van het koor." : "Het bestuur, de commissies en wie erin zitten."}>
        <nav className="wiw-sprong" aria-label="Naar een onderdeel">
          <a href="#bestuur">Bestuur</a>
          {commissies.length > 0 && <a href="#commissies">Commissies</a>}
          {SMOELENBOEK_TONEN && <a href="#smoelenboek">{smoelenboek?.naam ?? "Smoelenboek"}{leden.length > 0 && <span>{leden.length}</span>}</a>}
        </nav>
      </Kop>

      <Sectie titel="Bestuur" id="bestuur" direct>
        {bestuursleden.length === 0 ? (
          <p className="leden-leeg">Binnenkort beschikbaar.</p>
        ) : (
          <div className="bestuur-grid">
            {bestuursleden.map((l) => (
              <div key={l.id} className="leden-kaart bestuur-kaart">
                <Avatar naam={l.naam} foto={fotoVan(l.naam)} className="bestuur-avatar" />
                <div style={{ minWidth: 0 }}>
                  <p className="bestuur-naam">{l.naam}</p>
                  <p className="bestuur-functie">{l.functie ?? "Bestuurslid"}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </Sectie>

      {commissies.length > 0 && (
        <Sectie titel="Commissies" id="commissies">
          {/* Twee losse kolommen: een commissie openklappen duwt alleen die kolom omlaag */}
          <div className="commissie-kolommen">
            {[0, 1].map((k) => (
              <div key={k} className="commissie-kolom">
                {commissies.map((c, i) => ({ c, i })).filter(({ i }) => i % 2 === k).map(({ c, i }) => (
                  <details key={c.id} className="leden-kaart commissie" style={{ order: i }}>
                    <summary>
                      <div style={{ minWidth: 0 }}>
                        <p className="commissie-naam">{c.naam}</p>
                        <p className="commissie-meta">
                          {c.soort === "overig" ? `${c.leden.length} ${c.leden.length === 1 ? "taak" : "taken"}` : `${c.leden.length} ${c.leden.length === 1 ? "lid" : "leden"}`}
                          {c.toelichting && <span className="commissie-toelichting">{c.toelichting}</span>}
                          {c.contact && <span>Contact: {c.contact}</span>}
                        </p>
                      </div>
                      <Chevron />
                    </summary>
                    <ul className="commissie-leden">
                      {c.leden.map((l) => (
                        <li key={l.id}>
                          <Avatar naam={l.naam} foto={fotoVan(l.naam)} className="commissie-avatar" />
                          <span>{l.naam}</span>
                          {l.functie && <span className="commissie-functie">{l.functie}</span>}
                        </li>
                      ))}
                    </ul>
                  </details>
                ))}
              </div>
            ))}
          </div>
        </Sectie>
      )}

      {SMOELENBOEK_TONEN && <Sectie titel={smoelenboek?.naam ?? "Smoelenboek"} aantal={leden.length} id="smoelenboek">
        {leden.length === 0 ? (
          <p className="leden-leeg">Binnenkort beschikbaar.</p>
        ) : (
          <Smoelenboek leden={leden} stemgroepen={[...STEMGROEPEN]} />
        )}
      </Sectie>}
    </>
  );
}
