/* WhatsApp da loja (DDI+DDD, só dígitos). NEXT_PUBLIC_WHATSAPP no .env substitui */
export const WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP || "5519998174288";

export type Car = {
  id: number;
  n: string;
  t: "SUV" | "Sedã" | "Hatch";
  y: string;
  km: number;
  g: string;
  p: number;
  c?: string;
  m?: 1;
};

export const CARS: Car[] = [
  { id: 1, n: "Jeep Renegade 1.8 Sport", t: "SUV", y: "2019/2019", km: 48200, g: "Automático", p: 79900, c: "#ffffff", m: 1 },
  { id: 2, n: "Jeep Renegade Longitude", t: "SUV", y: "2018/2018", km: 62000, g: "Automático", p: 74900, c: "#0d0e10", m: 1 },
  { id: 3, n: "Hatch 1.0", t: "Hatch", y: "2022/2022", km: 41300, g: "Manual", p: 68900 },
  { id: 4, n: "Sedã Executivo 2.0", t: "Sedã", y: "2023/2024", km: 28400, g: "Automático", p: 129900 },
  { id: 5, n: "Sedã 1.6", t: "Sedã", y: "2021/2022", km: 57100, g: "Automático", p: 84900 },
  { id: 6, n: "Hatch Turbo", t: "Hatch", y: "2024/2024", km: 9800, g: "Automático", p: 96900 },
];

export const RATE = 0.018;
export const inst = (v: number, n: number) => (v <= 0 ? 0 : (v * RATE) / (1 - Math.pow(1 + RATE, -n)));
export const brl = (v: number) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
export const link = (m: string) => "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(m);
export const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
export const km = (v: number) => v.toLocaleString("pt-BR");
