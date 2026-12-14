"use client";

/**
 * Admin navigation, laid out like shadcn's "sidebar-07": a sidebar that
 * collapses to icons (rail + Ctrl/⌘+B), a brand menu at the top, collapsible
 * section groups with their pages underneath, and the signed-in account menu
 * at the bottom. Below lg it becomes a sheet opened from the top bar.
 */
import {
  ActivityIcon,
  BellIcon,
  ChevronDownIcon,
  SearchIcon,
  ChevronsUpDownIcon,
  ExternalLinkIcon,
  FileTextIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  MegaphoneIcon,
  Settings2Icon,
  SettingsIcon,
  TicketIcon,
  UserIcon,
  WalletIcon,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useTransition, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { staffInitials } from "@/lib/admin/initials";
import { RouterProvider } from "react-aria-components";
import { Logo } from "@/components/brand/logo";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { signOut } from "@/lib/admin/auth-actions";
import { AdminLanguageSwitch } from "./admin-language";

type Page = { href: string; label: string; ownerOnly?: boolean };
type Section = { label: string; icon: LucideIcon; href?: string; pages?: Page[] };

/** Every admin page, grouped by what the team does with it. */
const NAV: Section[] = [
  { label: "Panel", icon: LayoutDashboardIcon, href: "/admin" },
  {
    label: "Ventas",
    icon: TicketIcon,
    pages: [
      { href: "/admin/excursiones", label: "Excursiones" },
      { href: "/admin/reservas", label: "Reservas", ownerOnly: true },
      { href: "/admin/solicitudes", label: "Solicitudes", ownerOnly: true },
      { href: "/admin/analitica", label: "Analítica", ownerOnly: true },
    ],
  },
  {
    label: "Marketing",
    icon: MegaphoneIcon,
    pages: [
      { href: "/admin/integraciones", label: "Integraciones" },
      { href: "/admin/landings", label: "Landings" },
    ],
  },
  {
    label: "Contenido",
    icon: FileTextIcon,
    pages: [
      { href: "/admin/inicio", label: "Página de inicio" },
      { href: "/admin/navegacion", label: "Menú y pie" },
      { href: "/admin/blog", label: "Blog" },
      { href: "/admin/paginas", label: "Páginas" },
      { href: "/admin/faqs", label: "Preguntas frecuentes" },
      { href: "/admin/opiniones", label: "Opiniones" },
      { href: "/admin/medios", label: "Medios" },
      { href: "/admin/traducciones", label: "Traducciones" },
    ],
  },
  {
    label: "Operaciones",
    icon: WalletIcon,
    pages: [
      { href: "/admin/pagos", label: "Pagos", ownerOnly: true },
      { href: "/admin/actividad", label: "Actividad", ownerOnly: true },
      { href: "/admin/redirecciones", label: "Redirecciones", ownerOnly: true },
      { href: "/admin/avisos", label: "Avisos", ownerOnly: true },
    ],
  },
  {
    label: "Configuración",
    icon: Settings2Icon,
    pages: [
      { href: "/admin/equipo", label: "Equipo", ownerOnly: true },
      { href: "/admin/ajustes", label: "Ajustes", ownerOnly: true },
      { href: "/admin/cuenta", label: "Mi cuenta" },
    ],
  },
];

/** Pages without their own menu entry, shown under a parent in the top bar. */
const DETAIL_PARENTS: Record<string, string> = {
  "/admin/salidas": "/admin/excursiones",
  "/admin/billetes": "/admin/reservas",
};

const isActive = (path: string, href: string) =>
  href === "/admin" ? path === "/admin" : path === href || path.startsWith(`${href}/`);

type Staff = {
  role: "owner" | "editor";
  email: string;
  name: string | null;
  avatar: string | null;
};

function visibleNav(role: Staff["role"]) {
  return NAV.map((s) => ({
    ...s,
    pages: s.pages?.filter((p) => role === "owner" || !p.ownerOnly),
  })).filter((s) => s.href || s.pages?.length);
}

/** Section + page for the top bar, e.g. "Ventas / Reservas". */
function crumbs(path: string, nav: Section[]): [string, string | null] {
  const parent = Object.entries(DETAIL_PARENTS).find(([p]) => path.startsWith(`${p}/`))?.[1];
  const target = parent ?? path;
  for (const s of nav) {
    if (s.href && isActive(target, s.href)) return [s.label, null];
    const page = s.pages?.find((p) => isActive(target, p.href));
    if (page) return [s.label, page.label];
  }
  return ["Panel", null];
}

/** React Aria links navigate with the Next router (client-side). */
export function AdminRouter({ children }: { children: ReactNode }) {
  const router = useRouter();
  return <RouterProvider navigate={(href) => router.push(href)}>{children}</RouterProvider>;
}

/** The owner's logo, unchanged, with an "Admin" tag (also used on the login screens). */
export function SidebarBrand() {
  return (
    <Link href="/admin" className="flex items-center gap-2 rounded-md">
      <Logo className="h-10" />
      <span className="rounded-md bg-tertiary px-1.5 py-0.5 text-[11px] font-medium text-tertiary">
        Admin
      </span>
    </Link>
  );
}

function BrandMenu() {
  const { isMobile } = useSidebar();
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <SidebarMenuButton size="lg">
            <span className="flex aspect-square size-8 shrink-0 items-center justify-center rounded-lg bg-primary ring-1 ring-secondary ring-inset">
              <Logo className="h-auto w-7" />
            </span>
            <span className="grid flex-1 text-left text-sm leading-tight">
              <span className="truncate font-semibold text-primary">Tripcelona</span>
              <span className="truncate text-xs text-tertiary">Panel de administración</span>
            </span>
            <ChevronsUpDownIcon aria-hidden className="ml-auto" />
          </SidebarMenuButton>
          <DropdownMenuContent
            aria-label="Tripcelona"
            placement={isMobile ? "bottom start" : "right top"}
          >
            <DropdownMenuGroup label="Tripcelona">
              <DropdownMenuItem href="/admin" icon={LayoutDashboardIcon}>
                Ir al panel
              </DropdownMenuItem>
              <DropdownMenuItem href="/" target="_blank" icon={ExternalLinkIcon}>
                Ver la web
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}

function NavMain({ nav }: { nav: Section[] }) {
  const path = usePathname();
  const { collapsed } = useSidebar();
  return (
    <SidebarGroup>
      <SidebarMenu>
        {nav.map((section) => {
          const Icon = section.icon;
          if (section.href) {
            return (
              <SidebarMenuItem key={section.label}>
                <SidebarMenuButton
                  href={section.href}
                  tooltip={section.label}
                  isActive={isActive(path, section.href)}
                >
                  <Icon aria-hidden />
                  <span>{section.label}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          }
          const pages = section.pages ?? [];
          const open = pages.some((p) => isActive(path, p.href));

          // Collapsed to icons: the section opens its pages in a flyout.
          if (collapsed) {
            return (
              <SidebarMenuItem key={section.label}>
                <DropdownMenu>
                  <SidebarMenuButton isActive={open} aria-label={section.label}>
                    <Icon aria-hidden />
                    <span>{section.label}</span>
                  </SidebarMenuButton>
                  <DropdownMenuContent
                    aria-label={section.label}
                    placement="right top"
                    offset={10}
                    className="min-w-48"
                  >
                    <DropdownMenuGroup label={section.label}>
                      {pages.map((p) => (
                        <DropdownMenuItem
                          key={p.href}
                          href={p.href}
                          className={isActive(path, p.href) ? "text-brand-secondary" : undefined}
                        >
                          {p.label}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
              </SidebarMenuItem>
            );
          }

          return (
            <SidebarMenuItem key={section.label}>
              <Collapsible defaultExpanded={open}>
                <SidebarMenuButton slot="trigger" tooltip={section.label}>
                  <Icon aria-hidden className={open ? "text-fg-brand-primary!" : undefined} />
                  <span className={open ? "text-primary" : undefined}>{section.label}</span>
                  <ChevronDownIcon
                    aria-hidden
                    className="ml-auto transition-transform duration-200 group-data-expanded/collapsible:rotate-180"
                  />
                </SidebarMenuButton>
                <CollapsibleContent>
                  <SidebarMenuSub className="mt-0.5">
                    {pages.map((p) => (
                      <SidebarMenuSubItem key={p.href}>
                        <SidebarMenuSubButton href={p.href} isActive={isActive(path, p.href)}>
                          <span>{p.label}</span>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    ))}
                  </SidebarMenuSub>
                </CollapsibleContent>
              </Collapsible>
            </SidebarMenuItem>
          );
        })}
      </SidebarMenu>
    </SidebarGroup>
  );
}

function NavShortcuts() {
  return (
    <SidebarGroup className="mt-auto">
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton href="/" target="_blank" tooltip="Ver la web">
            <ExternalLinkIcon aria-hidden />
            <span>Ver la web</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarGroup>
  );
}

const initials = staffInitials;

function NavUser({ staff }: { staff: Staff }) {
  const { isMobile } = useSidebar();
  const [pending, startTransition] = useTransition();
  const name = staff.name?.trim() || staff.email.split("@")[0];
  const role = staff.role === "owner" ? "Propietario" : "Editor";
  const card = (
    <>
      <Avatar className="size-8 rounded-lg">
        <AvatarImage src={staff.avatar} alt="" className="rounded-lg" />
        <AvatarFallback className="rounded-lg">{initials(staff)}</AvatarFallback>
      </Avatar>
      <span className="grid flex-1 text-left text-sm leading-tight">
        <span className="truncate font-semibold text-primary">{name}</span>
        <span className="truncate text-xs text-tertiary">{staff.email}</span>
      </span>
    </>
  );
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <SidebarMenuButton size="lg">
            {card}
            <ChevronsUpDownIcon aria-hidden className="ml-auto" />
          </SidebarMenuButton>
          <DropdownMenuContent
            aria-label="Cuenta"
            placement={isMobile ? "top" : "right bottom"}
            className="min-w-60"
          >
            <DropdownMenuLabel className="flex items-center gap-2 px-2.5">
              {card}
              <span className="rounded-md bg-tertiary px-1.5 py-0.5 text-[11px] font-medium text-tertiary">
                {role}
              </span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem href="/admin/cuenta" icon={UserIcon}>
              Mi cuenta
            </DropdownMenuItem>
            {staff.role === "owner" ? (
              <DropdownMenuItem href="/admin/ajustes" icon={SettingsIcon}>
                Ajustes
              </DropdownMenuItem>
            ) : null}
            <DropdownMenuItem href="/" target="_blank" icon={ExternalLinkIcon}>
              Ver la web
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              icon={LogOutIcon}
              isDisabled={pending}
              onAction={() => startTransition(() => signOut())}
            >
              Cerrar sesión
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}

function TopBar({ nav, staff }: { nav: Section[]; staff: Staff }) {
  const path = usePathname();
  const [section, page] = crumbs(path, nav);
  const searchRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const iconLink =
    "relative inline-flex size-9 items-center justify-center rounded-full text-fg-secondary outline-focus-ring transition-colors hover:bg-tertiary focus-visible:outline-2";
  return (
    <header className="sticky top-0 z-30 flex h-15 shrink-0 items-center gap-3 border-b border-secondary bg-primary px-4 md:px-6 print:hidden">
      <SidebarTrigger className="-ml-1 lg:hidden" />
      <nav aria-label="Ruta" className="min-w-0 text-sm md:hidden">
        <ol className="flex items-center gap-1.5 truncate">
          <li className="truncate font-medium text-primary">{page ?? section}</li>
        </ol>
      </nav>
      {staff.role === "owner" && (
        <form
          action="/admin/reservas"
          role="search"
          className="relative hidden w-full max-w-md md:block"
        >
          <SearchIcon
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-quaternary"
          />
          <input
            ref={searchRef}
            type="search"
            name="q"
            aria-label="Buscar reservas"
            placeholder="Buscar reservas (nombre, email, referencia)"
            className="h-9.5 w-full rounded-lg bg-primary py-2 pr-14 pl-9 text-sm text-primary ring-1 ring-secondary outline-none ring-inset placeholder:text-quaternary focus:ring-2 focus:ring-brand"
          />
          <kbd className="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 rounded border border-secondary px-1.5 font-sans text-[11px] text-quaternary lg:block">
            ⌘ K
          </kbd>
        </form>
      )}
      <div className="ml-auto flex items-center gap-1.5">
        {staff.role === "owner" && (
          <Link href="/admin/avisos" className={iconLink} aria-label="Avisos" title="Avisos">
            <BellIcon aria-hidden className="size-4" />
          </Link>
        )}
        <Link
          href="/admin/actividad"
          className={cn(iconLink, staff.role !== "owner" && "hidden")}
          aria-label="Actividad"
          title="Actividad"
        >
          <ActivityIcon aria-hidden className="size-4" />
        </Link>
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="ml-1 hidden h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-sm font-medium text-primary shadow-xs ring-1 ring-secondary outline-focus-ring ring-inset transition-colors hover:bg-secondary focus-visible:outline-2 md:inline-flex"
        >
          <ExternalLinkIcon aria-hidden className="size-4 text-fg-quaternary" />
          Ver la web
        </a>
        <AdminLanguageSwitch />
        <span aria-hidden className="mx-1 hidden h-6 w-px bg-border-secondary md:block" />
        <Link
          href="/admin/cuenta"
          title="Mi cuenta"
          className="rounded-full outline-focus-ring focus-visible:outline-2"
        >
          <span className="sr-only">Mi cuenta</span>
          <span aria-hidden>
            <Avatar className="size-9 rounded-full">
              <AvatarImage src={staff.avatar} alt="" />
              <AvatarFallback className="rounded-full bg-brand-solid text-xs font-semibold text-white">
                {initials(staff)}
              </AvatarFallback>
            </Avatar>
          </span>
        </Link>
      </div>
    </header>
  );
}

/** The whole admin frame: sidebar + top bar + page content. */
export function AdminShell({
  staff,
  defaultOpen,
  children,
}: {
  staff: Staff;
  defaultOpen: boolean;
  children: ReactNode;
}) {
  const nav = visibleNav(staff.role);
  return (
    <AdminRouter>
      <SidebarProvider defaultOpen={defaultOpen}>
        <Sidebar label="Menú del panel">
          <SidebarHeader>
            <BrandMenu />
          </SidebarHeader>
          <SidebarContent>
            <NavMain nav={nav} />
            <NavShortcuts />
          </SidebarContent>
          <SidebarFooter>
            <NavUser staff={staff} />
          </SidebarFooter>
          <SidebarRail />
        </Sidebar>
        <SidebarInset>
          <TopBar nav={nav} staff={staff} />
          {children}
        </SidebarInset>
      </SidebarProvider>
    </AdminRouter>
  );
}
