import { Link } from "@tanstack/react-router";
import { ArrowUpRight, BookOpen, FlaskConical } from "lucide-react";

export function AquaPulseMark({ className = "size-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className={className}>
      <rect width="48" height="48" rx="14" className="fill-primary" />
      <path
        d="M24 8.5c-5.5 7.8-11.2 13.8-11.2 21a11.2 11.2 0 0 0 22.4 0c0-7.2-5.7-13.2-11.2-21Z"
        stroke="currentColor"
        className="text-primary-foreground"
        strokeWidth="1.8"
      />
      <path
        d="M15.5 29.5h5.2l2.3-6 3.7 11.4 2.3-5.4h4.3"
        stroke="currentColor"
        className="text-aqua"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SiteHeader() {
  const navClass =
    "inline-flex h-10 items-center gap-2 rounded-lg px-3.5 text-sm font-semibold transition-colors";

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-20 max-w-[1480px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="group flex min-w-0 items-center gap-3" aria-label="AquaPulse home">
          <AquaPulseMark className="size-11 shrink-0 transition-transform group-hover:-rotate-3" />
          <span className="min-w-0">
            <span className="block truncate text-[17px] font-extrabold tracking-[0.14em] text-primary">
              AQUAPULSE
            </span>
            <span className="hidden text-[11px] font-medium tracking-wide text-muted-foreground sm:block">
              Understanding water. Preventing losses.
            </span>
          </span>
        </Link>

        <nav
          className="flex items-center gap-1 rounded-xl border bg-card p-1"
          aria-label="Main navigation"
        >
          <Link
            to="/"
            activeOptions={{ exact: true }}
            className={navClass}
            activeProps={{ className: "bg-primary text-primary-foreground" }}
            inactiveProps={{
              className: "text-muted-foreground hover:bg-secondary hover:text-foreground",
            }}
          >
            <FlaskConical className="size-4" />
            <span className="hidden sm:inline">Monitor</span>
          </Link>
          <Link
            to="/method"
            className={navClass}
            activeProps={{ className: "bg-primary text-primary-foreground" }}
            inactiveProps={{
              className: "text-muted-foreground hover:bg-secondary hover:text-foreground",
            }}
          >
            <BookOpen className="size-4" />
            <span className="hidden sm:inline">Method</span>
          </Link>
        </nav>

        <div className="hidden items-center gap-2 text-xs font-semibold text-muted-foreground xl:flex">
          <span className="size-2 rounded-full bg-aqua" />
          Student engineering project
          <ArrowUpRight className="size-3.5" />
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t bg-card">
      <div className="mx-auto flex max-w-[1480px] flex-col gap-3 px-4 py-7 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <p className="font-semibold text-foreground">AquaPulse / Engineering innovation project</p>
        <p>Demo or configured sensor readings · Inspection support, not failure prediction</p>
      </div>
    </footer>
  );
}
