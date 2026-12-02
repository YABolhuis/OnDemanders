import type { ReactNode } from "react";

export const email = "reclaimyourbrain@mailbox.org";

export const legalLinkClass =
  "font-medium text-[#1a1a1a] underline decoration-[#c9c9c9] underline-offset-2 transition-colors hover:decoration-[#1a1a1a]";

export function Email() {
  return (
    <a href={`mailto:${email}`} className={legalLinkClass}>
      {email}
    </a>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="text-[18px] font-semibold leading-snug tracking-tight text-[#1a1a1a]">
        {title}
      </h2>
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}
