import { Avatar, Menu } from "@mantine/core";
import {
  ExternalLink,
  LogOut,
  Menu as MenuIcon,
  Settings,
  X,
} from "lucide-react";
import { Suspense, useEffect, useState, type ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import RouteErrorBoundary from "../error/RouteErrorBoundary";
import { LogoLoader } from "../LogoLoader";
import { cn } from "../../lib/utils";
import { activeLink, type ShellGroup } from "./shared";

/**
 * The admin and partner panels share one frame: a sidebar grouped by what the
 * work is about, a header naming the screen you are on, and the screen itself.
 * Each layout keeps its own sign-in checks and passes the links in.
 */
export default function DashboardShell({
  panelName,
  roleLabel,
  groups,
  homeUrl,
  navPath,
  firstName,
  lastName,
  settingsUrl,
  onLogout,
  children,
}: {
  panelName: string;
  roleLabel: string;
  groups: ShellGroup[];
  homeUrl: string;
  /** The path the sidebar highlights (a detail page may belong to another list). */
  navPath: string;
  firstName: string;
  lastName?: string | null;
  settingsUrl?: string;
  onLogout: () => void;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const current = activeLink(groups, navPath, homeUrl);
  const initials =
    (firstName[0]?.toUpperCase() ?? "") + (lastName?.[0]?.toUpperCase() ?? "");
  const fullName = `${firstName} ${lastName ?? ""}`.trim();

  // Close the drawer whenever the page changes (back button included).
  useEffect(() => setOpen(false), [location.pathname]);

  // Escape closes the drawer on small screens.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="flex min-h-screen bg-[#f6f8fb]">
      {open && (
        <div
          className="fixed inset-0 z-40 bg-ink/40 lg:hidden"
          onClick={() => setOpen(false)}
          aria-hidden
        />
      )}

      <aside
        id="dashboard-sidebar"
        aria-label={`${panelName} navigation`}
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-shrink-0 flex-col border-r border-gray-200 bg-white transition-transform duration-200 ease-out motion-reduce:transition-none lg:sticky lg:top-0 lg:h-screen lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-16 flex-shrink-0 items-center justify-between gap-2 border-b border-gray-100 px-4">
          <Link
            to={homeUrl}
            className="flex min-w-0 items-center gap-2.5 rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-deep"
          >
            <img
              src="/images/brand/ascendera-emblem.png"
              alt=""
              width={187}
              height={260}
              className="h-9 w-auto flex-shrink-0"
            />
            <span className="min-w-0">
              <span className="block truncate text-sm font-bold text-ink">
                Ascendera
              </span>
              <span className="block truncate text-xs text-gray-500">
                {panelName}
              </span>
            </span>
          </Link>
          <button
            type="button"
            aria-label="Close menu"
            className="rounded-md p-2 text-gray-600 hover:bg-gray-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-deep lg:hidden"
            onClick={() => setOpen(false)}
          >
            <X size={18} aria-hidden />
          </button>
        </div>

        <nav className="min-h-0 flex-1 space-y-5 overflow-y-auto px-3 py-4">
          {groups.map((group, gi) => (
            <div key={group.label ?? gi}>
              {group.label && (
                <p className="mb-1.5 px-3 text-xs font-medium text-gray-500">
                  {group.label}
                </p>
              )}
              <ul className="space-y-0.5">
                {group.links.map((link) => {
                  const Icon = link.icon;
                  const active = current?.url === link.url;
                  return (
                    <li key={link.url}>
                      <NavLink
                        to={link.url}
                        end={link.url === homeUrl}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "relative flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-deep",
                          active
                            ? "bg-surface font-semibold text-deep before:absolute before:inset-y-1.5 before:left-0 before:w-[3px] before:rounded-full before:bg-gold"
                            : "text-gray-700 hover:bg-gray-50 hover:text-ink",
                        )}
                      >
                        <Icon
                          size={18}
                          aria-hidden
                          className={cn(
                            "flex-shrink-0",
                            active ? "text-deep" : "text-gray-400",
                          )}
                        />
                        <span className="truncate">{link.label}</span>
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="flex-shrink-0 space-y-0.5 border-t border-gray-100 p-3">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-gray-700 transition-colors duration-150 hover:bg-gray-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-deep"
          >
            <ExternalLink size={18} className="text-gray-400" aria-hidden />
            Open the website
          </a>
          <button
            type="button"
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm text-red-700 transition-colors duration-150 hover:bg-red-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-600"
          >
            <LogOut size={18} aria-hidden />
            Log out
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 flex-shrink-0 items-center justify-between gap-3 border-b border-gray-200 bg-white/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-white/80 lg:px-8">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              aria-label="Open menu"
              aria-controls="dashboard-sidebar"
              aria-expanded={open}
              className="rounded-md p-2 text-gray-700 hover:bg-gray-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-deep lg:hidden"
              onClick={() => setOpen(true)}
            >
              <MenuIcon size={20} aria-hidden />
            </button>
            <p className="min-w-0 truncate text-sm text-gray-500">
              <span className="hidden sm:inline">{panelName}</span>
              <span className="hidden sm:inline" aria-hidden>
                {" / "}
              </span>
              <span className="font-semibold text-ink">
                {current?.label ?? "Dashboard"}
              </span>
            </p>
          </div>

          <Menu shadow="md" width={220} position="bottom-end">
            <Menu.Target>
              <button
                type="button"
                className="flex items-center gap-2.5 rounded-md p-1.5 transition-colors duration-150 hover:bg-gray-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-deep"
                aria-label={`Account menu for ${fullName}`}
              >
                <Avatar
                  size={32}
                  radius="xl"
                  className="flex-shrink-0 bg-surface font-semibold text-deep"
                >
                  {initials}
                </Avatar>
                <span className="hidden min-w-0 text-left md:block">
                  <span className="block truncate text-sm font-semibold text-ink">
                    {fullName}
                  </span>
                  <span className="block truncate text-xs text-gray-500">
                    {roleLabel}
                  </span>
                </span>
              </button>
            </Menu.Target>
            <Menu.Dropdown>
              {settingsUrl && (
                <Menu.Item
                  component={Link}
                  to={settingsUrl}
                  leftSection={<Settings size={16} aria-hidden />}
                >
                  Settings
                </Menu.Item>
              )}
              {settingsUrl && <Menu.Divider />}
              <Menu.Item
                color="red"
                leftSection={<LogOut size={16} aria-hidden />}
                onClick={onLogout}
              >
                Log out
              </Menu.Item>
            </Menu.Dropdown>
          </Menu>
        </header>

        <main className="flex-1">
          <RouteErrorBoundary>
            {/*
             * Suspend inside the content area, not at the app root, so the
             * sidebar and header stay put while the next screen loads and it
             * is obvious which section is loading.
             */}
            <Suspense fallback={<LogoLoader className="min-h-[50vh]" />}>
              {children}
            </Suspense>
          </RouteErrorBoundary>
        </main>
      </div>
    </div>
  );
}
