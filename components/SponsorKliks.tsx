"use client";

import { useEffect, useRef } from "react";
import Reveal from "@/components/Reveal";
import Pijl from "@/components/Pijl";
import { useInstellingen } from "@/components/InstellingenProvider";
import { clubNummer } from "@/lib/sponsorkliks";

// Bekende webshops die meedoen, met hun id bij SponsorKliks. Een icoon opent de
// winkelpagina op SponsorKliks met het koor al gekozen; daar ga je door naar de winkel.
// kleur: verloop van de merkkleur (licht, kleur, donker); wit: het logo wit maken.
// x, y: waar het icoon landt, in pixels vanaf het midden van een vlak van 500 bij 420
// (kleiner scherm: alles schaalt mee); maat: grootte, 1 = 130 px; draai: scheefstand.
// Twee ronde ringen om het midden: buiten zes grote (dichtbij), binnen drie kleine, en in het
// midden één heel kleine, ver weg.
// Ze komen in deze volgorde uit het midden: eerst de verste, als laatste de voorste.
const winkels = [
  { naam: "Booking.com", id: "a21be31f-37a9-457e-8494-37a82d3f263a", logo: "booking.svg", kleur: ["#2A68C2", "#003580", "#001C47"], wit: true, x: 6, y: -4, maat: 0.26, draai: 10 },
  { naam: "AliExpress", id: "57faa0db-2600-4362-9145-20b01bef2cfa", logo: "aliexpress.svg", kleur: ["#FF6A3D", "#E62E04", "#B71C00"], wit: true, x: 7, y: -70, maat: 0.42, draai: -11 },
  { naam: "MediaMarkt", id: "96d2ff76-fa5d-4c75-b790-a6efb43226e4", logo: "mediamarkt.svg", kleur: ["#FF4D4D", "#DF0000", "#9E0000"], wit: true, x: 63, y: 46, maat: 0.46, draai: 7 },
  { naam: "Lidl", id: "52b981a6-1184-4420-9874-db23b4bc2516", logo: "lidl.svg", kleur: ["#2A63B5", "#0050AA", "#003A7A"], vol: true, x: -58, y: 31, maat: 0.38, draai: -6 },
  { naam: "KLM", id: "02ad82d1-5373-446e-a8da-34076adf11eb", logo: "klm.svg", kleur: ["#4CC3F5", "#00A1DE", "#0072A3"], wit: true, x: 79, y: -127, maat: 0.66, draai: -5 },
  { naam: "Thuisbezorgd", id: "90295004-1249-402d-8ed2-9c9e02c40b71", logo: "thuisbezorgd.png", kleur: ["#FFB14D", "#FF8000", "#DB5600"], wit: true, x: -97, y: 129, maat: 0.74, draai: 6 },
  { naam: "About You", id: "499bed30-0e7e-4b54-a132-c899aab96a7b", logo: "aboutyou.svg", kleur: ["#4A4A4A", "#1C1C1C", "#000000"], x: -152, y: -27, maat: 0.7, draai: -8 },
  { naam: "HEMA", id: "256be842-7def-4f94-bca7-04fec555fe2e", logo: "hema.png", kleur: ["#FF4A4A", "#E30613", "#A3000C"], vol: true, x: 161, y: 40, maat: 0.78, draai: 9 },
  { naam: "Coolblue", id: "4bcde8d8-9869-4654-8b59-ca382474fbab", logo: "coolblue.svg", kleur: ["#4CBBF7", "#0090E3", "#0062A8"], vierkant: true, x: 57, y: 141, maat: 0.68, draai: -14 },
  { naam: "bol.com", id: "06a18038-9ec0-4a77-bda6-01fa6285f5e1", logo: "bol.svg", kleur: ["#3535E0", "#0000A4", "#000066"], wit: true, x: -76, y: -150, maat: 0.8, draai: 13 },
];

const euro = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

// Elk icoon vliegt in 1,25 s van diep in het midden (z = 14) naar zijn plek, 100 ms na elkaar.
const VLAK_B = 500;
const VLAK_H = 420;
const ICOON = 130;
const VLUCHT = 1250;
const NA_ELKAAR = 100;
const WACHT = 250;
const Z_DIEP = 14;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const uit = (t: number) => 1 - (1 - t) ** 4;

// Een leeg midden waar de iconen uit komen. Grootte en afstand schalen met 1/z, dus een
// icoon komt eerst klein uit de diepte en schiet dan naar zijn plek. Daarna liggen ze stil.
function Ruimte({ link }: { link: (id: string) => string }) {
  const vlak = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = vlak.current;
    if (!el) return;
    const items = Array.from(el.querySelectorAll<HTMLElement>("[data-maat]"));
    const rust = matchMedia("(prefers-reduced-motion: reduce)").matches;

    let breed = 0, hoog = 0, k = 1;
    let begin: number | null = null;
    let raf = 0;
    const klaar = WACHT + (items.length - 1) * NA_ELKAAR + VLUCHT;

    const meet = () => {
      breed = el.clientWidth;
      hoog = el.clientHeight;
      k = Math.min(1.1, breed / VLAK_B, hoog / VLAK_H);
      for (const it of items) {
        const maat = `${Number(it.dataset.maat) * ICOON * k}px`;
        it.style.width = maat;
        it.style.height = maat;
        it.style.setProperty("--m", maat);
      }
    };

    const teken = (nu: number) => {
      const cx = breed / 2;
      const cy = hoog / 2;

      items.forEach((it, i) => {
        const x = Number(it.dataset.x) * k;
        const y = Number(it.dataset.y) * k;
        const half = (Number(it.dataset.maat) * ICOON * k) / 2;
        const p = rust ? 1 : begin === null ? 0 : clamp((nu - begin - WACHT - i * NA_ELKAAR) / VLUCHT);
        const e = uit(p);
        // Onderweg ligt het icoon op de lijn van het midden naar zijn plek, op schaal van de diepte
        const z = 1 + (Z_DIEP - 1) * (1 - e);
        const s = 1 / z;
        // Wat klein is, ligt ver weg en is ook iets minder scherp
        const vaag = (1 - e) * 8 + Math.max(0, 0.6 - Number(it.dataset.maat)) * 2;
        const draai = Number(it.dataset.draai) * e;
        it.style.transform = `translate3d(${(cx + x * s - half).toFixed(1)}px, ${(cy + y * s - half).toFixed(1)}px, 0) scale(${s.toFixed(4)}) rotate(${draai.toFixed(1)}deg)`;
        it.style.opacity = clamp(p * 5).toFixed(3);
        it.style.filter = vaag > 0.15 ? `blur(${vaag.toFixed(2)}px)` : "none";
        it.style.zIndex = String(Math.round(Number(it.dataset.maat) * 100));
        // Het spoor ligt richting het midden (in de eigen draaiing van het icoon); onderweg langer
        const terug = Math.atan2(-Number(it.dataset.y), -Number(it.dataset.x)) - (draai * Math.PI) / 180;
        it.style.setProperty("--ux", Math.cos(terug).toFixed(3));
        it.style.setProperty("--uy", Math.sin(terug).toFixed(3));
        it.style.setProperty("--vaart", (1 - e).toFixed(3));
      });
    };

    const loop = (nu: number) => {
      teken(nu);
      raf = begin !== null && nu - begin < klaar ? requestAnimationFrame(loop) : 0;
    };
    const start = () => {
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    meet();
    teken(performance.now());

    const ro = new ResizeObserver(() => { meet(); if (!raf) teken(performance.now()); });
    ro.observe(el);

    // Eén keer, zodra de kaart goed in beeld is
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || begin !== null) return;
      begin = performance.now();
      el.classList.add("sk-aan");
      io.disconnect();
      if (rust) teken(performance.now()); else start();
    }, { threshold: 0.35 });
    io.observe(el);

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return (
    <div className="sk-ruimte" ref={vlak}>
      <span className="sk-bron" aria-hidden="true" />
      <ul className="sk-winkels" aria-label="Winkels die meedoen">
        {winkels.map((w) => (
          <li key={w.id} data-x={w.x} data-y={w.y} data-maat={w.maat} data-draai={w.draai}
            style={{ "--a": w.kleur[0], "--b": w.kleur[1], "--c": w.kleur[2] } as unknown as React.CSSProperties}>
            {w.maat >= 0.6 && <span className="sk-spoor" aria-hidden="true"><i /><i /><i /></span>}
            <a
              href={link(w.id)}
              target="_blank"
              rel="noopener noreferrer"
              className="sk-winkel"
              aria-label={`${w.naam} via SponsorKliks`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/sponsorkliks/${w.logo}`} alt="" className={[w.wit && "sk-wit", "vierkant" in w && "sk-vierkant", "vol" in w && "sk-vol"].filter(Boolean).join(" ") || undefined} />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function SponsorKliks({ opgehaald }: { opgehaald: number | null }) {
  const { sponsorkliks } = useInstellingen();
  if (!sponsorkliks) return null;
  const club = clubNummer(sponsorkliks);
  const winkelLink = (id: string) => club ? `https://www.sponsorkliks.com/winkel/?skid=${club}&id=${id}` : sponsorkliks;

  return (
    <section id="steun-ons" className="sk-section" style={{ position: "relative", zIndex: 2, background: "#FFFFFF", padding: "60px 24px 20px" }}>
      <Reveal style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <div className="sk-kaart">
          <div className="sk-tekst">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/sponsorkliks/logo.webp" alt="SponsorKliks" width={520} height={134} className="sk-logo" />
            <h2>Shop online, steun Divers</h2>
            <p>
              Bestel je via SponsorKliks bij je favoriete webshop, dan krijgt het koor een deel van het bedrag.
              Jij betaalt geen cent extra.
            </p>
            <div className="sk-actie">
              <a href={sponsorkliks} target="_blank" rel="noopener noreferrer" className="sk-knop">
                Naar SponsorKliks <Pijl />
              </a>
              {opgehaald !== null && (
                <p className="sk-bedrag"><strong>{euro.format(opgehaald)}</strong> al opgehaald voor Divers</p>
              )}
            </div>
          </div>

          <Ruimte link={winkelLink} />
        </div>
      </Reveal>

      <style>{`
        /* In de huisstijl van SponsorKliks: turquoise en blauwgrijs */
        .sk-section { --sk-teal: #29c2c2; --sk-teal-donker: #177373; --sk-navy: #315263; --sk-tint: #ddf8f8; }
        .sk-kaart {
          position: relative; overflow: hidden;
          display: grid; grid-template-columns: 1.1fr 1fr; align-items: center; gap: 40px;
          padding: 56px 64px; border-radius: 28px; color: var(--sk-navy);
          background:
            radial-gradient(ellipse 50% 85% at 78% 50%, rgba(41,194,194,0.30) 0%, rgba(41,194,194,0) 70%),
            linear-gradient(135deg, #FFFFFF 0%, #F1FCFC 55%, var(--sk-tint) 100%);
          border: 1px solid rgba(41,194,194,0.28);
          box-shadow: 0 24px 60px -24px rgba(23,115,115,0.35);
        }
        .sk-logo { display: block; width: 200px; height: auto; margin: 0 0 28px; }
        .sk-tekst h2 {
          font-size: clamp(28px, 4vw, 44px); font-weight: 800; letter-spacing: -1.5px; line-height: 1.1; margin: 0 0 16px; color: var(--sk-navy);
        }
        .sk-tekst p { font-size: 17px; line-height: 1.6; margin: 0 0 28px; max-width: 460px; color: #4a5b66; }
        .sk-knop {
          display: inline-flex; align-items: center; gap: 8px; white-space: nowrap; min-height: 48px; padding: 0 26px; border-radius: 999px;
          background: var(--sk-teal-donker); color: #fff; font-weight: 700; font-size: 15px; text-decoration: none;
          box-shadow: 0 6px 20px rgba(23,115,115,0.3);
          transition: transform 0.15s var(--ease-out), box-shadow 0.15s, background-color 0.15s;
        }
        @media (hover: hover) { .sk-knop:hover { transform: translateY(-2px); background: var(--sk-navy); box-shadow: 0 10px 28px rgba(49,82,99,0.3); } }
        .sk-knop:active { transform: scale(0.97); }
        .sk-knop:focus-visible { outline: 3px solid var(--sk-teal); outline-offset: 3px; }

        .sk-actie { display: flex; align-items: center; flex-wrap: wrap; gap: 14px 22px; }
        .sk-bedrag { margin: 0 !important; font-size: 14px !important; line-height: 1.35 !important; color: #4a5b66 !important; max-width: 170px; }
        .sk-bedrag strong { display: block; font-size: 24px; font-weight: 800; letter-spacing: -0.5px; color: var(--sk-teal-donker); }

        /* De ruimte met het verdwijnpunt in het midden */
        .sk-ruimte { position: relative; height: 440px; }
        .sk-winkels { list-style: none; margin: 0; padding: 0; position: absolute; inset: 0; }
        .sk-winkels li { position: absolute; left: 0; top: 0; width: 130px; height: 130px; opacity: 0; will-change: transform, opacity, filter; }

        /* Het punt waar ze uit komen: een zacht licht dat opflitst en daarna blijft nagloeien */
        .sk-bron {
          position: absolute; left: 50%; top: 50%; width: 300px; aspect-ratio: 1; border-radius: 50%; pointer-events: none;
          transform: translate(-50%, -50%) scale(0); opacity: 0;
          background: radial-gradient(circle, rgba(255,255,255,0.75) 0%, rgba(41,194,194,0.3) 30%, rgba(41,194,194,0) 65%);
        }
        .sk-aan .sk-bron { animation: sk-bron 2.4s var(--ease-out) forwards; }
        @keyframes sk-bron {
          0% { opacity: 0; transform: translate(-50%, -50%) scale(0); }
          18% { opacity: 1; transform: translate(-50%, -50%) scale(0.55); }
          100% { opacity: 0.45; transform: translate(-50%, -50%) scale(0.9); }
        }

        /* Spoor: drie vervagende kopieën achter het icoon, richting het midden */
        .sk-spoor { position: absolute; inset: 0; pointer-events: none; }
        .sk-spoor i {
          --stap: calc(var(--m, 130px) * (0.195 + var(--vaart, 0) * 0.375));
          position: absolute; inset: 0; border-radius: 24%;
          background: linear-gradient(145deg, var(--a) 0%, var(--b) 55%, var(--c) 100%);
          filter: blur(calc(var(--n) * 2.25px));
          transform: translate(calc(var(--ux, 0) * var(--stap) * var(--n)), calc(var(--uy, 0) * var(--stap) * var(--n))) scale(calc(1 - var(--n) * 0.07));
        }
        .sk-spoor i:nth-child(1) { --n: 1; opacity: 0.42; }
        .sk-spoor i:nth-child(2) { --n: 2; opacity: 0.21; }
        .sk-spoor i:nth-child(3) { --n: 3; opacity: 0.09; }

        /* De iconen: dik, glanzend, in een verloop van de merkkleur */
        .sk-winkel {
          z-index: 1;
          position: relative; display: flex; align-items: center; justify-content: center;
          width: 100%; height: 100%; border-radius: 24%;
          background: linear-gradient(145deg, var(--a) 0%, var(--b) 55%, var(--c) 100%);
          box-shadow:
            inset 0 1.5px 0 rgba(255,255,255,0.5),
            inset 0 -3px 8px rgba(0,0,0,0.2),
            0 6px 0 0 color-mix(in srgb, var(--c) 70%, #000),
            0 14px 22px -6px rgba(17,17,17,0.3),
            0 28px 44px -16px color-mix(in srgb, var(--b) 65%, transparent);
        }
        /* Glans bovenin en een dun lichtrandje, ook over het HEMA-logo heen */
        .sk-winkel::after {
          content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none;
          background:
            radial-gradient(120% 70% at 20% 0%, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0) 55%),
            linear-gradient(180deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0) 50%);
          box-shadow: inset 0 0 0 1px rgba(255,255,255,0.18);
        }
        .sk-winkel img { display: block; max-width: 76%; max-height: 40%; width: auto; height: auto; filter: drop-shadow(0 2px 3px rgba(0,0,0,0.22)); }
        .sk-winkel img.sk-vierkant { max-width: 60%; max-height: 60%; }
        .sk-winkel img.sk-vol { width: 100%; height: 100%; max-width: none; max-height: none; object-fit: cover; border-radius: inherit; filter: none; }
        .sk-winkel img.sk-wit { filter: brightness(0) invert(1) drop-shadow(0 2px 3px rgba(0,0,0,0.25)); }
        .sk-winkel:focus-visible { outline: 3px solid var(--sk-navy); outline-offset: 4px; }

        @media (prefers-reduced-motion: reduce) {
          .sk-aan .sk-bron { animation: none; opacity: 0.45; transform: translate(-50%, -50%) scale(0.9); }
        }

        @media (max-width: 860px) {
          .sk-kaart { grid-template-columns: 1fr; padding: 36px 24px; gap: 0; }
          .sk-ruimte { height: 300px; margin-top: 24px; }
          .sk-bron { width: 210px; }
          .sk-logo { width: 160px; margin-bottom: 20px; }
        }
        @media (max-width: 768px) {
          .sk-section { padding: 64px 16px 8px !important; }
        }
      `}</style>
    </section>
  );
}
