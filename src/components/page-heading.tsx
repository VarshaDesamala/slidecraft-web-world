import type { ReactNode } from "react";

/** Page title in the deck's style: small label, heading, orange rule. */
export function PageHeading({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="max-w-3xl">
      <p className="eyebrow text-brand">{eyebrow}</p>
      <h1 className="mt-3 text-4xl font-bold sm:text-5xl">{title}</h1>
      <div className="rule-bar mt-5" />
      {children && <p className="mt-5 text-lg text-muted-foreground">{children}</p>}
    </div>
  );
}
