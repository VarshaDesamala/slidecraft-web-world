import { Link } from "@tanstack/react-router";

import { AccountControls, SignInButtons } from "@/integrations/auth/auth-controls";
import { lovable } from "@/integrations/lovable-client";

const links = [
  { to: "/discover", label: "Discover" },
  { to: "/funding", label: "Funding" },
  { to: "/finance", label: "Finance" },
] as const;

export function SiteHeader() {
  const { data: session } = lovable.auth.useSession();

  return (
    <header className="border-b bg-background">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:px-6">
        <Link to="/" className="font-display text-xl font-bold tracking-tight">
          Entrepreneur<span className="text-brand">360</span>
        </Link>
        <nav aria-label="Main" className="order-3 flex w-full gap-1 sm:order-none sm:w-auto">
          {links.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="rounded-full px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              activeProps={{ className: "bg-secondary text-foreground" }}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto">
          {session ? (
            <AccountControls locale="en" />
          ) : (
            <SignInButtons
              locale="en"
              callbackURL="/finance"
              errorCallbackURL="/finance"
              showSignUp={false}
            />
          )}
        </div>
      </div>
    </header>
  );
}
