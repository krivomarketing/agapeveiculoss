import Image from "next/image";
import { Reveal } from "./reveal";
import { WaLink } from "./wa-link";

export function About() {
  return (
    <section id="loja" className="px-4 py-12 md:px-6 md:py-[72px]">
      <Reveal className="mx-auto grid max-w-[1180px] bg-white md:grid-cols-2">
        <figure className="relative aspect-[4/3] md:aspect-auto md:min-h-[420px]">
          <Image
            src="/loja.jpg"
            alt="Fachada da Ágape Veículos, azul-marinho e iluminada"
            fill
            sizes="(max-width: 760px) 100vw, 590px"
            className="object-cover object-[center_35%]"
          />
        </figure>
        <div className="flex flex-col justify-center gap-5 px-5 py-7 md:px-12 md:py-11">
          <h2 className="mb-0 text-left text-[clamp(26px,3.6vw,40px)]">Quem somos</h2>
          <p className="text-lg font-light">
            A Ágape Veículos compra, vende, troca e financia carros. O nosso lema diz o que a gente busca: realizar sonhos e mover histórias.
          </p>
          <ol className="steps">
            <li><b>Escolha</b>Filtre por preço ou tipo e salve os carros de que gostar.</li>
            <li><b>Chame</b>A mensagem já vai com o carro e a simulação.</li>
            <li><b>Veja de perto</b>Combine o horário da visita e do test drive.</li>
          </ol>
          <WaLink msg="Olá! Quero agendar uma visita à loja." className="btn solid self-start">Agendar visita</WaLink>
        </div>
      </Reveal>
    </section>
  );
}
