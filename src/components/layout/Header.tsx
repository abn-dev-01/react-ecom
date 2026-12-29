"use client"; // mobile menu open/closed is local UI state

import { ReactNode, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Container } from "@/components/layout/Container";
import { ThemeSelect } from "@/components/layout/ThemeSelect";
import { Button } from "@/components/ui/Button";

interface NavLink {
  href: string;
  label: ReactNode;
}

interface HeaderProps {
  brand: string;
  /** The first link is the section's home page. */
  links: NavLink[];
}

export function Header({ brand, links }: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();
  const home = links[0].href;

  const renderLinks = (className: string) =>
    links.map(({ href, label }) => {
      // The home path is a prefix of the section's other paths, so only an
      // exact match counts. "/" is a prefix of everything.
      const isCurrent =
        pathname === href ||
        (href !== home && href !== "/" && pathname.startsWith(`${href}/`));
      return (
        <Link
          key={href}
          href={href}
          aria-current={isCurrent ? "page" : undefined}
          onClick={() => setIsMenuOpen(false)}
          className={`text-sm font-medium transition-colors hover:text-brand-text aria-[current=page]:text-brand-text ${className}`}
        >
          {label}
        </Link>
      );
    });

  return (
    <header className="sticky top-0 z-10 border-b border-border bg-surface/90 backdrop-blur">
      <Container className="flex h-16 items-center gap-6">
        <Link href={home} className="text-lg font-semibold text-brand-text">
          {brand}
        </Link>

        {/* Mobile-first: the unprefixed class is the smallest-screen behavior,
            and md: overrides it from 768px up. */}
        <nav aria-label="Main" className="hidden md:flex md:items-center md:gap-6">
          {renderLinks("")}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <ThemeSelect />
          <Button
            variant="ghost"
            size="sm"
            className="md:hidden"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-nav"
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          >
            {isMenuOpen ? "✕" : "☰"}
          </Button>
        </div>
      </Container>

      {/* md:hidden guards against a resize while the menu is open. */}
      {isMenuOpen && (
        <nav
          id="mobile-nav"
          aria-label="Main"
          className="border-t border-border md:hidden"
        >
          <Container className="flex flex-col gap-1 py-3">
            {renderLinks("rounded-md px-2 py-2 hover:bg-surface-muted")}
          </Container>
        </nav>
      )}
    </header>
  );
}
