import { WaLink } from "./wa-link";

const item =
  "block border-b-[3px] border-transparent px-5 py-[26px] text-center no-underline transition-[border-color,background] duration-300 hover:border-warm hover:bg-navy";

export function Services() {
  return (
    <section aria-label="Serviços" className="bg-deep p-0 text-white">
      <div className="grid grid-cols-2 md:grid-cols-4">
        <WaLink msg="Olá! Quero comprar um carro." className={item}><Label b="Compra" s="Quero um carro" /></WaLink>
        <WaLink msg="Olá! Quero vender meu carro." className={item}><Label b="Venda" s="Quero vender o meu" /></WaLink>
        <WaLink msg="Olá! Quero trocar meu carro." className={item}><Label b="Troca" s="Meu usado na negociação" /></WaLink>
        <a href="#parcelas" className={item}><Label b="Financiamento" s="Simular parcela" /></a>
      </div>
    </section>
  );
}

function Label({ b, s }: { b: string; s: string }) {
  return (
    <>
      <b className="block font-medium uppercase tracking-[.12em]">{b}</b>
      <span className="text-sm opacity-75">{s}</span>
    </>
  );
}
