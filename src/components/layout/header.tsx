import { ChevronDown } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import Link from "@/components/i18n/link";
import { getSiteContent } from "@/lib/site-content";
import { CartLink } from "@/components/cart/cart-link";
import { createT } from "@/lib/i18n/translate";
import type { Locale } from "@/lib/i18n/config";
import { LanguageSwitcher } from "./language-switcher";
import { MobileNav } from "./mobile-nav";

/*
 * Untitled UI marketing header layout (MIT, see THIRD_PARTY_NOTICES.md):
 * white 64px bar with a hairline, wordmark left, nav centred.
 * Owner brief 2026-12-10: the right side keeps only three buttons, in this
 * order: language, cart, menu. WhatsApp moved to the fixed button, so the
 * header stays quiet.
 */
const navLink =
  "flex items-center gap-0.5 rounded-md px-3 py-1.5 text-sm font-medium text-tertiary transition-colors hover:bg-secondary hover:text-primary";

export async function Header({ locale }: { locale: Locale }) {
  const t = createT(locale);
  const content = await getSiteContent();
  const primaryNav = content.nav;
  return (
    <header className="sticky top-0 z-40 transition-shadow duration-300 data-[scrolled=true]:shadow-sm border-b border-secondary bg-primary/85 text-primary backdrop-blur-md backdrop-saturate-150">
      <div className="container-site grid h-16 grid-cols-[1fr_auto] items-center gap-4 lg:grid-cols-[1fr_auto_1fr]">
        <Link href="/" className="flex items-center justify-self-start rounded-md">
          <Logo className="h-12" priority />
          <span className="sr-only">
            {" "}
            - {t("Excursiones en grupo por Cataluña")}, {t("inicio")}
          </span>
        </Link>

        <nav aria-label={t("Principal")} className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {primaryNav.map((item) =>
              item.children ? (
                <li key={item.href} className="group relative">
                  <Link href={item.href} className={navLink}>
                    {t(item.label)}
                    <ChevronDown
                      size={16}
                      aria-hidden
                      className="transition-transform group-focus-within:rotate-180 group-hover:rotate-180 motion-reduce:transition-none"
                    />
                  </Link>
                  {/* Opens on hover and on keyboard focus inside the item. */}
                  <ul className="invisible absolute top-full left-0 mt-2 min-w-60 rounded-xl bg-primary p-1 text-secondary opacity-0 shadow-lg ring-1 ring-secondary transition-opacity group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                    {item.children.map((child) => (
                      <li key={child.href}>
                        <Link
                          href={child.href}
                          className="block rounded-md px-3 py-2 text-sm font-medium hover:bg-secondary hover:text-primary"
                        >
                          {t(child.label)}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>
              ) : (
                <li key={item.href}>
                  <Link href={item.href} className={navLink}>
                    {t(item.label)}
                  </Link>
                </li>
              ),
            )}
          </ul>
        </nav>

        <div className="flex items-center justify-self-end gap-2">
          <LanguageSwitcher locale={locale} />
          <CartLink />
          <MobileNav nav={primaryNav} />
        </div>
      </div>
    </header>
  );
}
