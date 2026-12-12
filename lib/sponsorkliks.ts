// Het clubnummer van het koor bij SponsorKliks, uit de link in de instellingen
// (bijv. shops.php?club=13468 of /?skid=13468).
export function clubNummer(link: string | null | undefined) {
  if (!link) return null;
  try {
    const u = new URL(link);
    const nr = u.searchParams.get("club") ?? u.searchParams.get("skid");
    return nr && /^\d+$/.test(nr) ? nr : null;
  } catch {
    return null;
  }
}

// Wat het koor via SponsorKliks al heeft opgehaald, uit hun eigen banner
// (Marketing Toolkit, stap 1). Eén keer per dag opgehaald; lukt het niet, dan null.
export async function opgehaald(club: string | null) {
  if (!club) return null;
  try {
    const res = await fetch(`https://bannerbuilder.sponsorkliks.com/skinfo.php?type=financial&club_id=${club}&width=300&height=250`, {
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return null;
    const m = (await res.text()).match(/&euro;(?:&nbsp;|\s)*([\d.,]+)/);
    const bedrag = m ? Number(m[1].replace(/,/g, "")) : NaN;
    return Number.isFinite(bedrag) && bedrag > 0 ? Math.floor(bedrag) : null;
  } catch {
    return null;
  }
}
