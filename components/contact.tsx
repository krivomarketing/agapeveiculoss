import { Reveal } from "./reveal";
import { WaLink } from "./wa-link";

const dt = "text-xs uppercase tracking-[.12em] opacity-60";

export function Contact() {
  return (
    <section id="contato" className="bg-navy px-4 py-16 text-center text-white md:px-6 md:py-[72px]">
      <div className="mx-auto max-w-[1180px]">
        <Reveal as="h2" className="mb-7 text-center text-[clamp(26px,3.6vw,40px)]">Venha ver de perto</Reveal>
        <dl className="mb-8 flex flex-wrap justify-center gap-14">
          <div><dt className={dt}>Endereço</dt><dd>Rua de exemplo, 000, sua cidade</dd></div>
          <div><dt className={dt}>Horário</dt><dd>A definir</dd></div>
          <div><dt className={dt}>WhatsApp</dt><dd>(19) 99817-4288</dd></div>
        </dl>
        <WaLink msg="Olá! Vim pelo site e quero falar com um vendedor." className="btn">Falar no WhatsApp</WaLink>
      </div>
    </section>
  );
}
