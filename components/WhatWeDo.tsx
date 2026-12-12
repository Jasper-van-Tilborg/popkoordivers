"use client";

import Link from "next/link";
import Reveal from "@/components/Reveal";
import RevealText from "@/components/RevealText";
import { publiekeUrl } from "@/lib/publiek";
import Pijl from "@/components/Pijl";

// Echte video's en foto's van het koor (openbaar); elke kaart gaat naar de video of het album
const media = [
  {
    soort: "video" as const,
    label: "Video",
    href: "https://www.youtube.com/watch?v=DaHfLWFo0F8",
    foto: "https://i.ytimg.com/vi/DaHfLWFo0F8/hqdefault.jpg",
    title: "Jubileumconcert 15 jaar",
    sub: "1 en 2 april 2023",
  },
  {
    soort: "foto" as const,
    label: "Foto's",
    href: "/media/korenuitwisseling-molenschot-2023-11-25",
    foto: publiekeUrl("albums/96b536a2-97cc-4e72-a2a0-17bf845980cc/klein/gp-AF1QipNJm93Jx83nOYq_ip605rhVV__m-RBkc9_7zpvZ.jpg"),
    title: "Korenuitwisseling Molenschot",
    sub: "25 november 2023",
  },
  {
    soort: "foto" as const,
    label: "Backstage",
    href: "/media/paradiso-korendagen-2024-01-14",
    foto: publiekeUrl("albums/a58ddd47-f315-4d60-85bc-021ac431f6bc/klein/gp-AF1QipMOLQd-EM45T41mk80v8SrLwRYgF-oGfptMDzoa.jpg"),
    title: "Achter de schermen",
    sub: "Inzingen bij de Paradiso Korendagen",
  },
];

const Camera = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3Z" /><circle cx="12" cy="13" r="3.5" />
  </svg>
);
const Speel = ({ grootte = 13 }: { grootte?: number }) => (
  <svg width={grootte} height={grootte} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L7.5 3.64A1 1 0 0 0 6 4.5Z" /></svg>
);

export default function WhatWeDo() {
  return (
    <section id="sfeer" className="sfeer-section" style={{ position: "relative", padding: "100px 24px 140px", overflow: "hidden", background: "#FFFFFF" }}>
      <div aria-hidden="true" style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 100% 70% at 50% 50%, rgba(243,106,42,0.07) 0%, rgba(255,255,255,0) 70%)", pointerEvents: "none" }} />

      <div style={{ maxWidth: "1200px", margin: "0 auto", position: "relative", zIndex: 1 }}>

        {/* Header row */}
        <Reveal style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: "48px", flexWrap: "wrap", gap: "16px" }}>
          <div>
            <RevealText
              text="Dit is Divers"
              style={{ fontSize: "clamp(28px, 4vw, 44px)", fontWeight: 800, letterSpacing: "-1.5px", lineHeight: 1.15, color: "#111", margin: 0 }}
            />
          </div>
          <Link href="/media" className="pijl-link">
            Naar foto&apos;s &amp; video&apos;s <Pijl />
          </Link>
        </Reveal>

        {/* Media grid */}
        <div className="sfeer-grid">
          {media.map((item, i) => (
            <Reveal key={item.title} delay={i * 100}>
              <Link
                href={item.href}
                {...(item.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="sfeer-kaart card-hover"
              >
                <span className={item.soort === "video" ? "sfeer-beeld sfeer-beeld--video" : "sfeer-beeld"}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.foto} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.display = "none"; }} />
                </span>
                <span className="sfeer-schaduw" aria-hidden="true" />

                <span className="sfeer-label">
                  {item.soort === "video" ? <Speel /> : <Camera />}
                  {item.label}
                </span>

                {item.soort === "video" && (
                  <span className="sfeer-speel" aria-hidden="true"><Speel grootte={26} /></span>
                )}

                <span className="sfeer-info">
                  <span className="sfeer-titel">{item.title}</span>
                  <span className="sfeer-sub">{item.sub}</span>
                </span>
                <span className="sfeer-pijl" aria-hidden="true"><Pijl richting={item.href.startsWith("http") ? "schuin" : "rechts"} /></span>
              </Link>
            </Reveal>
          ))}
        </div>

      </div>

      {/* Wave into dark footer */}
      <div aria-hidden="true" style={{ position: "absolute", bottom: 0, left: 0, right: 0, lineHeight: 0 }}>
        <svg viewBox="0 0 1440 80" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" style={{ display: "block", width: "100%", height: "80px" }}>
          <path d="M0,80 L0,55 Q360,20 720,50 Q1080,76 1440,35 L1440,80 Z" fill="#111111" />
        </svg>
      </div>

      <style>{`
        .sfeer-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
        .sfeer-kaart {
          position: relative; display: block; aspect-ratio: 4 / 3; border-radius: 24px; overflow: hidden;
          background: #1a1a1a; color: #fff; text-decoration: none; isolation: isolate;
          box-shadow: 0 1px 2px rgba(17,17,17,0.06), 0 12px 32px -12px rgba(17,17,17,0.25);
        }
        .sfeer-beeld { position: absolute; inset: 0; overflow: hidden; }
        .sfeer-beeld img {
          position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;
          transition: transform 0.6s var(--ease-out);
        }
        /* De YouTube-afbeelding heeft zwarte balken boven en onder: zo ver inzoomen dat ze buiten beeld
           vallen, en iets omhoog schuiven omdat de bovenkant van de video zelf ook bijna zwart is */
        .sfeer-beeld--video img {
          inset: auto; left: 50%; top: 50%; height: 155%; width: auto; max-width: none; object-fit: fill;
          transform: translate(-50%, -54%);
        }
        @media (hover: hover) {
          .sfeer-kaart:hover .sfeer-beeld img { transform: scale(1.04); }
          .sfeer-kaart:hover .sfeer-beeld--video img { transform: translate(-50%, -54%) scale(1.04); }
          .sfeer-kaart:hover .sfeer-pijl { background: #fff; color: #111; }
          .sfeer-kaart:hover .sfeer-speel { transform: translate(-50%, -50%) scale(1.06); }
        }
        .sfeer-schaduw {
          position: absolute; inset: 0; pointer-events: none;
          background: linear-gradient(to top, rgba(17,17,17,0.88) 0%, rgba(17,17,17,0.45) 32%, rgba(17,17,17,0) 62%);
        }
        .sfeer-label {
          position: absolute; top: 16px; left: 16px; z-index: 1;
          display: inline-flex; align-items: center; gap: 6px; padding: 7px 12px 7px 10px; border-radius: 999px;
          font-size: 12px; font-weight: 700; letter-spacing: 0.2px; color: #fff;
          background: rgba(17,17,17,0.42); border: 1px solid rgba(255,255,255,0.22);
          backdrop-filter: blur(14px) saturate(1.4); -webkit-backdrop-filter: blur(14px) saturate(1.4);
        }
        .sfeer-speel {
          position: absolute; left: 50%; top: 44%; z-index: 1; width: 64px; height: 64px; border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          background: #fff; color: var(--primary);
          box-shadow: 0 0 0 8px rgba(255,255,255,0.25), 0 12px 30px rgba(0,0,0,0.35);
          transform: translate(-50%, -50%); transition: transform 0.3s var(--ease-out);
        }
        .sfeer-info {
          position: absolute; left: 0; right: 64px; bottom: 0; z-index: 1; padding: 22px 24px;
          display: flex; flex-direction: column; gap: 4px;
        }
        .sfeer-titel { font-size: 19px; font-weight: 800; letter-spacing: -0.4px; line-height: 1.2; text-shadow: 0 1px 12px rgba(0,0,0,0.3); }
        .sfeer-sub { font-size: 13.5px; line-height: 1.4; color: rgba(255,255,255,0.82); }
        .sfeer-pijl {
          position: absolute; right: 20px; bottom: 22px; z-index: 1; width: 40px; height: 40px; border-radius: 50%;
          display: flex; align-items: center; justify-content: center; font-size: 17px; color: #fff;
          background: rgba(255,255,255,0.16); border: 1px solid rgba(255,255,255,0.3);
          backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
          transition: background-color 0.25s, color 0.25s;
        }
        .sfeer-kaart:focus-visible { outline: 3px solid var(--primary); outline-offset: 4px; }
        @media (prefers-reduced-motion: reduce) {
          .sfeer-beeld img, .sfeer-speel { transition: none; }
        }

        @media (max-width: 640px) {
          .sfeer-section {
            padding: 60px 16px 100px !important;
          }
          .sfeer-grid {
            grid-template-columns: 1fr !important;
          }
        }
        @media (min-width: 641px) and (max-width: 900px) {
          .sfeer-grid {
            grid-template-columns: 1fr 1fr !important;
          }
        }
      `}</style>
    </section>
  );
}
