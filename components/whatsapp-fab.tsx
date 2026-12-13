"use client";

import { useEffect, useState } from "react";
import { link } from "@/lib/data";
import { CARS } from "@/lib/data";
import { useApp } from "./app-provider";

export function WhatsAppFab() {
  const { favs } = useApp();
  const [hide, setHide] = useState(true);

  useEffect(() => {
    const on = () => {
      const top = document.getElementById("topo");
      if (top) setHide(top.getBoundingClientRect().bottom > innerHeight * 0.5);
    };
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);

  const s = CARS.filter((c) => favs.has(c.id));
  const msg = s.length
    ? "Olá! Gostei destes carros: " + s.map((c) => c.n + " " + c.y).join(", ")
    : "Olá! Vim pelo site e quero falar com um vendedor.";

  return (
    <a
      href={link(msg)}
      target="_blank"
      rel="noopener"
      className={`fixed bottom-[18px] right-[18px] z-[25] flex min-h-[52px] items-center gap-2 rounded-full bg-[#1faa53] px-[22px] font-medium text-white no-underline shadow-[0_6px_22px_#0005] ${hide ? "pointer-events-none opacity-0" : ""}`}
    >
      {s.length ? `WhatsApp (${s.length} salvo${s.length > 1 ? "s" : ""})` : "WhatsApp"}
    </a>
  );
}
