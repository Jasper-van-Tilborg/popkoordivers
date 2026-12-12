"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Tabs } from "../_components/ui";

// De periode staat in de url, zodat de server de juiste cijfers ophaalt.
export default function Periode({ dagen, keuzes }: { dagen: number; keuzes: readonly number[] }) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [tab, setTab] = useState(String(dagen));

  return (
    <div className="adm-toolbar">
      <Tabs
        label="Periode"
        value={tab}
        onChange={(v) => {
          setTab(v);
          startTransition(() => router.push(v === String(keuzes[keuzes.length - 1]) ? "/admin/bezoekers" : `/admin/bezoekers?dagen=${v}`, { scroll: false }));
        }}
        items={keuzes.map((n) => ({ id: String(n), label: `Laatste ${n} dagen` }))}
      />
    </div>
  );
}
