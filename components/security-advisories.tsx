import { ShieldAlert } from "lucide-react";
import type { Advisory } from "@/lib/advisories";

export default function SecurityAdvisories({ advisories }: { advisories: Advisory[] }) {
  if (advisories.length === 0) return null;
  return (
    <ul className="divide-y divide-dashed divide-line [&>:first-child>*:first-child]:pt-0">
      {advisories.map((advisory) => (
        <li key={advisory.ghsaId}>
          <a href={advisory.url} target="_blank" rel="noopener noreferrer" className="group flex w-full items-start gap-3 py-3 text-left md:py-2.5">
            <ShieldAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-fg-subtle" />
            <span className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-3 gap-y-0.5 md:grid-cols-[11.5rem_minmax(0,1fr)_auto]">
              <span className="title-link truncate text-sm font-medium text-fg">{advisory.id}</span>
              <span className="order-last col-span-2 font-custom2 text-xs text-fg-muted md:order-none md:col-span-1 md:truncate">
                {advisory.repository}: {advisory.summary}
              </span>
              <span className="font-custom2 text-xs text-fg-body capitalize">{advisory.severity}</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
