"use client";

// ---------------------------------------------------------------------------
// NavBar
// Sticky top navigation with glassmorphism surface treatment.
// Fluent UI aesthetic: acrylic blur, subtle bottom border, clean wordmark.
// ---------------------------------------------------------------------------

export interface NavLink {
  label: string;
  href: string;
}

export interface NavBarProps {
  /** Optional navigation links rendered to the right of the wordmark */
  links?: NavLink[];
}

export function NavBar({ links }: NavBarProps) {
  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <nav
        aria-label="Main navigation"
        className="glass mx-auto flex h-14 max-w-screen-xl items-center justify-between px-4 sm:px-6 lg:px-8"
      >
        {/* Wordmark */}
        <span className="select-none text-sm font-bold tracking-[0.2em] text-white">
          CONNECTO AI
        </span>

        {/* Optional links */}
        {links && links.length > 0 && (
          <ul className="flex items-center gap-6" role="list">
            {links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className={[
                    "text-sm font-medium text-gray-400",
                    "transition-colors duration-150 hover:text-white",
                    "focus-visible:outline-none focus-visible:ring-2",
                    "focus-visible:ring-brand-500 focus-visible:ring-offset-2",
                    "focus-visible:ring-offset-transparent rounded",
                  ].join(" ")}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        )}
      </nav>
    </header>
  );
}
