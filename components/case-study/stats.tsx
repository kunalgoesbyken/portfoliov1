import type { Stat } from "@/lib/case-studies";
import { Odometer } from "@/components/ui/odometer";
import { Reveal } from "@/components/ui/reveal";

export function Stats({ items }: { items: Stat[] }) {
  if (items.length === 0) return null;
  return (
    <ul className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
      {items.map((stat, index) => (
        <Reveal as="li" key={stat.label} index={index} className="rounded-lg border border-line bg-surface-raised p-4">
          <p className="font-custom text-3xl tracking-tight text-fg">
            <Odometer value={stat.value} />
          </p>
          <p className="mt-1.5 font-custom2 text-xs leading-snug text-fg-muted">{stat.label}</p>
        </Reveal>
      ))}
    </ul>
  );
}
