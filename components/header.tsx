import Image from "next/image";

export function Header() {
  return (
    <header className="fixed inset-x-0 top-0 z-30 flex h-[72px] items-center justify-between bg-navy px-4 text-white md:px-7">
      <a href="#topo">
        <Image src="/logo.png" alt="Ágape Veículos" width={600} height={209} priority className="block h-10 w-auto md:h-[50px]" />
      </a>
      <nav className="flex gap-3.5 text-[11px] uppercase tracking-[.1em] md:gap-7 md:text-[13px]">
        <a href="#estoque" className="no-underline opacity-80 hover:opacity-100">Estoque</a>
        <a href="#parcelas" className="no-underline opacity-80 hover:opacity-100">Parcelas</a>
        <a href="#loja" className="hidden no-underline opacity-80 hover:opacity-100 md:inline">A loja</a>
        <a href="#contato" className="hidden no-underline opacity-80 hover:opacity-100 md:inline">Contato</a>
      </nav>
    </header>
  );
}
