import { link } from "@/lib/data";

export function WaLink({ msg, className, children }: { msg: string; className?: string; children: React.ReactNode }) {
  return (
    <a href={link(msg)} target="_blank" rel="noopener" className={className}>
      {children}
    </a>
  );
}
