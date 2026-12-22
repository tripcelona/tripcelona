"use client";

/**
 * Admin navigation, laid out like shadcn's "sidebar-07": a sidebar that
 * collapses to icons (rail + Ctrl/⌘+B), a brand menu at the top, collapsible
 * section groups with their pages underneath, and the signed-in account menu
 * at the bottom. Below lg it becomes a sheet opened from the top bar.
 */
import { buttonVariants } from "@/components/shadcn/button";
import { inputClass } from "@/components/shadcn/form";
import {
  ActivityIcon,
  BellIcon,
  ChevronDownIcon,
  SearchIcon,
  ChevronsUpDownIcon,
  ExternalLinkIcon,
  FileTextIcon,
  GaugeIcon,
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
import { areaForPath, canAccess, teamRoleLabel, type Area } from "@/lib/auth/access";
import { AdminLanguageSwitch } from "./admin-language";

type Page = { href: string; label: string };
type Section = { label: string; icon: LucideIcon; href?: string; pages?: Page[] };

/** Every admin page, grouped by what the team does with it. */
const NAV: Section[] = [
  { label: "Panel", icon: LayoutDashboardIcon, href: "/admin" },
  {
    label: "Dirección",
    icon: GaugeIcon,
    pages: [{ href: "/admin/ceo", label: "Tablero CEO" }],
  },
  {
    label: "Ventas",
    icon: TicketIcon,
    pages: [
      { href: "/admin/excursiones", label: "Excursiones" },
      { href: "/admin/reservas", label: "Reservas" },
      { href: "/admin/solicitudes", label: "Solicitudes" },
      { href: "/admin/analitica", label: "Analítica" },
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
      { href: "/admin/pagos", label: "Pagos" },
      { href: "/admin/actividad", label: "Actividad" },
      { href: "/admin/redirecciones", label: "Redirecciones" },
      { href: "/admin/avisos", label: "Avisos" },
    ],
  },
  {
    label: "Configuración",
    icon: Settings2Icon,
    pages: [
      { href: "/admin/equipo", label: "Equipo" },
      { href: "/admin/ajustes", label: "Ajustes" },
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
  access: Area[];
  title: string | null;
};

/** May this member open this admin path? Same rule the server applies. */
function canOpen(staff: Staff, href: string) {
  const area = areaForPath(href);
  if (area === null) return true;
  if (area === "owner") return staff.role === "owner";
  return canAccess(staff, area);
}

function visibleNav(staff: Staff) {
  return NAV.map((s) => ({
    ...s,
    pages: s.pages?.filter((p) => canOpen(staff, p.href)),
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
      <span className="rounded-md bg-sc-muted px-1.5 py-0.5 text-xs font-medium text-sc-muted-foreground">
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
              <span className="truncate font-medium">Tripcelona</span>
              <span className="truncate text-xs text-sc-muted-foreground">
                Panel de administración
              </span>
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
  const role = teamRoleLabel(staff.role, staff.title);
  const card = (
    <>
      <Avatar className="size-8 rounded-lg">
        <AvatarImage src={staff.avatar} alt="" className="rounded-lg" />
        <AvatarFallback className="rounded-lg">{initials(staff)}</AvatarFallback>
      </Avatar>
      <span className="grid flex-1 text-left text-sm leading-tight">
        <span className="truncate font-medium">{name}</span>
        <span className="truncate text-xs text-sc-muted-foreground">{staff.email}</span>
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
              <span className="rounded-md bg-sc-muted px-1.5 py-0.5 text-xs font-medium text-sc-muted-foreground">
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
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b border-sc-border bg-white px-4 md:px-6 print:hidden">
      <SidebarTrigger className="-ml-1 lg:hidden" />
      <nav aria-label="Ruta" className="min-w-0 text-sm md:hidden">
        <ol className="flex items-center gap-1.5 truncate">
          <li className="truncate font-medium">{page ?? section}</li>
        </ol>
      </nav>
      {canOpen(staff, "/admin/reservas") && (
        <form
          action="/admin/reservas"
          role="search"
          className="relative hidden w-full max-w-md md:block"
        >
          <SearchIcon
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-sc-muted-foreground"
          />
          <input
            ref={searchRef}
            type="search"
            name="q"
            aria-label="Buscar reservas"
            placeholder="Buscar reservas (nombre, email, referencia)"
            className={cn(inputClass, "h-9 bg-sc-background pr-14 pl-9")}
          />
          <kbd className="pointer-events-none absolute top-1/2 right-2 hidden h-5 -translate-y-1/2 items-center rounded-sm bg-sc-muted px-1.5 font-sans text-xs font-medium text-sc-muted-foreground lg:inline-flex">
            ⌘ K
          </kbd>
        </form>
      )}
      <div className="ml-auto flex items-center gap-1.5">
        {canOpen(staff, "/admin/avisos") && (
          <Link href="/admin/avisos" className={iconLink} aria-label="Avisos" title="Avisos">
            <BellIcon aria-hidden className="size-4" />
          </Link>
        )}
        <Link
          href="/admin/actividad"
          className={cn(iconLink, !canOpen(staff, "/admin/actividad") && "hidden")}
          aria-label="Actividad"
          title="Actividad"
        >
          <ActivityIcon aria-hidden className="size-4" />
        </Link>
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "ml-1 hidden md:inline-flex",
          )}
        >
          <ExternalLinkIcon aria-hidden className="size-4 text-sc-muted-foreground" />
          Ver la web
        </a>
        <AdminLanguageSwitch />
        <span aria-hidden className="mx-1 hidden h-4 w-px bg-sc-border md:block" />
        <Link
          href="/admin/cuenta"
          title="Mi cuenta"
          className="rounded-full outline-focus-ring focus-visible:outline-2"
        >
          <span className="sr-only">Mi cuenta</span>
          <span aria-hidden>
            <Avatar className="size-9 rounded-full">
              <AvatarImage src={staff.avatar} alt="" />
              <AvatarFallback className="rounded-lg bg-sc-muted text-xs font-medium text-sc-foreground">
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
  const nav = visibleNav(staff);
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
