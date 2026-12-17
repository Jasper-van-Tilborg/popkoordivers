"use client";

import { useLayoutEffect, useRef } from "react";
import Link, { useLinkStatus } from "next/link";

// Bladeren door een lange lijst: Vorige, de paginanummers en Volgende. Het nummer
// staat in de url (?pagina=3); `basis` is de url van de eerste pagina, met de filters.

// De eerste, de laatste en die rond de huidige; "gat" is het puntjesteken ertussen.
// Zou een gat maar één pagina verbergen, dan staat dat nummer er gewoon.
function nummers(nu: number, totaal: number) {
  const uit: (number | "gat")[] = [];
  for (let n = 1; n <= totaal; n++) {
    const tonen = n === 1 || n === totaal || Math.abs(n - nu) <= 1 || (n === 2 && nu === 4) || (n === totaal - 1 && nu === totaal - 3);
    if (tonen) uit.push(n);
    else if (uit[uit.length - 1] !== "gat") uit.push("gat");
  }
  return uit;
}

const Punt = ({ d }: { d: string }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);
const LINKS = "m15 6-6 6 6 6";
const RECHTS = "m9 6 6 6-6 6";

// Meteen te zien welke knop je koos, ook als de regels nog even onderweg zijn
function Laadt() {
  const { pending } = useLinkStatus();
  return <i data-laadt={pending || undefined} aria-hidden="true" />;
}

export default function Paginas({ pagina, totaal, basis, label }: { pagina: number; totaal: number; basis: string; label: string }) {
  // Je klikt onderaan de lijst; de nieuwe pagina begint bovenaan
  const vorige = useRef(pagina);
  useLayoutEffect(() => {
    if (vorige.current !== pagina) document.querySelector(".adm-main")?.scrollTo(0, 0);
    vorige.current = pagina;
  }, [pagina]);

  if (totaal < 2) return null;
  const href = (n: number) => (n === 1 ? basis : `${basis}${basis.includes("?") ? "&" : "?"}pagina=${n}`);

  return (
    <nav className="adm-paginas" aria-label={label}>
      {pagina > 1
        ? <Link href={href(pagina - 1)} scroll={false} aria-label="Vorige pagina"><Laadt /><Punt d={LINKS} /><span className="adm-paginas-woord">Vorige</span></Link>
        : <span className="adm-paginas-uit" aria-hidden="true"><Punt d={LINKS} /><span className="adm-paginas-woord">Vorige</span></span>}
      {nummers(pagina, totaal).map((n, i) => n === "gat"
        ? <span key={`gat-${i}`} className="adm-paginas-gat" aria-hidden="true">…</span>
        : <Link key={n} href={href(n)} scroll={false} aria-label={`Pagina ${n}`} aria-current={n === pagina ? "page" : undefined}><Laadt />{n}</Link>)}
      {pagina < totaal
        ? <Link href={href(pagina + 1)} scroll={false} aria-label="Volgende pagina"><Laadt /><span className="adm-paginas-woord">Volgende</span><Punt d={RECHTS} /></Link>
        : <span className="adm-paginas-uit" aria-hidden="true"><span className="adm-paginas-woord">Volgende</span><Punt d={RECHTS} /></span>}
    </nav>
  );
}
