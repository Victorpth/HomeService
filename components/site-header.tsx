import { Suspense, type ReactNode } from "react";

import { CurrencySwitch } from "@/components/currency-switch";
import { LanguageSwitch } from "@/components/language-switch";
import { Logo } from "@/components/logo";
import { NotificationBell } from "@/components/notification-bell";
import { SiteNav } from "@/components/site-nav";
import { getProfile } from "@/lib/auth";
import { getAccountLinks } from "@/lib/account-nav";

export function SiteHeader() {
  return (
    <Suspense fallback={<HeaderShell />}>
      <HeaderNav />
    </Suspense>
  );
}

function HeaderShell({ children }: { children?: ReactNode }) {
  return (
    <header className="border-b border-white/10 bg-navy text-paper">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-4 sm:px-6">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <Logo />
          <LanguageSwitch />
          <CurrencySwitch />
        </div>
        {children}
      </div>
    </header>
  );
}

async function HeaderNav() {
  const [profile, links] = await Promise.all([getProfile(), getAccountLinks()]);

  return (
    <HeaderShell>
      <div className="flex flex-wrap items-center justify-end gap-1">
        {profile ? <NotificationBell /> : null}
        <SiteNav links={links} showSignOut={profile !== null} />
      </div>
    </HeaderShell>
  );
}
