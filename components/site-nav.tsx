"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { signOut } from "@/app/actions/sign-out";
import { useI18n } from "@/components/i18n/locale-provider";
import type { AccountLink } from "@/lib/account-nav";

const linkClassName =
  "inline-flex min-h-11 items-center border-b-2 border-transparent px-3 text-xs font-medium tracking-[0.14em] uppercase transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper";

export function SiteNav({
  links,
  showSignOut,
}: {
  links: AccountLink[];
  showSignOut: boolean;
}) {
  const pathname = usePathname();
  const { copy } = useI18n();

  return (
    <nav aria-label="Account" className="flex flex-wrap items-center justify-end gap-1">
      {links.map((link) => {
        const active = pathname === link.href;

        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`${linkClassName} ${
              active ? "border-copper text-paper" : "text-paper/75 hover:border-paper/40 hover:text-paper"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
      {showSignOut ? (
        <form action={signOut}>
          <button
            type="submit"
            className={`${linkClassName} text-paper/75 hover:border-paper/40 hover:text-paper`}
          >
            {copy.signOut}
          </button>
        </form>
      ) : null}
    </nav>
  );
}
