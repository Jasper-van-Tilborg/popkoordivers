import { redirect } from "next/navigation";
import { huidigeSessie } from "@/lib/auth";
import { PERIODES, type Periode } from "@/lib/bezoekers";
import Bezoekers from "./Bezoekers";

export default async function BezoekersPage({ searchParams }: { searchParams: Promise<{ dagen?: string }> }) {
  const ik = await huidigeSessie();
  if (ik?.rol !== "admin") redirect("/admin");

  const gevraagd = Number((await searchParams).dagen);
  const dagen: Periode = PERIODES.find((p) => p === gevraagd) ?? PERIODES[PERIODES.length - 1];
  return <Bezoekers dagen={dagen} />;
}
