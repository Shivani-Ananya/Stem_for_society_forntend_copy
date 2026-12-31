import {
  BookOpen,
  Building2,
  CalendarClock,
  FileText,
  GraduationCap,
  IndianRupee,
  LayoutDashboard,
  Users,
  UserCheck,
} from "lucide-react";
import { useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import DashboardShell from "../components/dashboard/DashboardShell";
import type { ShellGroup } from "../components/dashboard/shared";
import { useAdmin } from "../lib/hooks";
import { useDailySignOut } from "../lib/useDailySignOut";

/** Grouped by the kind of work, so a new admin can find a list by what it is for. */
const ADMIN_NAV: ShellGroup[] = [
  {
    links: [{ label: "Dashboard", url: "/admin", icon: LayoutDashboard }],
  },
  {
    label: "Courses and payments",
    links: [
      { label: "Trainings", url: "/admin/trainings", icon: BookOpen },
      { label: "Transactions", url: "/admin/transactions", icon: IndianRupee },
    ],
  },
  {
    label: "People",
    links: [
      { label: "Students", url: "/admin/students", icon: GraduationCap },
      { label: "Partners", url: "/admin/partners", icon: Users },
    ],
  },
  {
    label: "Enquiries",
    links: [
      { label: "Institutions", url: "/admin/institutions", icon: Building2 },
      { label: "Applications", url: "/admin/applications", icon: UserCheck },
      { label: "Schedules", url: "/admin/schedules", icon: CalendarClock },
    ],
  },
  {
    label: "Website",
    links: [{ label: "Blogs", url: "/admin/blogs", icon: FileText }],
  },
];

export default function AdminLayout() {
  const { user, isLoading, signOut } = useAdmin();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!isLoading && !user) {
      navigate("/admin/signin", {
        replace: true,
        state: { from: location.pathname + location.search },
      });
    }
  }, [user, isLoading, navigate, location.pathname, location.search]);

  // Stays signed in through the day; signs out after midnight once idle.
  useDailySignOut("admin", Boolean(user), signOut);

  // An inquiry's detail page (/admin/inquiries/:id) belongs to the list it
  // was opened from (Institutions, or Partners for a Partner With Us
  // registration); with no such state it falls back to Institutions.
  const navPath = (() => {
    if (!location.pathname.startsWith("/admin/inquiries/"))
      return location.pathname;
    const from = (location.state as { from?: unknown } | null)?.from;
    return typeof from === "string" && from.startsWith("/admin/")
      ? from.split("?")[0]
      : "/admin/institutions";
  })();

  const handleLogout = () => {
    signOut();
    navigate("/admin/signin");
  };

  if (!user) {
    return null;
  }

  return (
    <DashboardShell
      panelName="Admin panel"
      roleLabel="Administrator"
      groups={ADMIN_NAV}
      homeUrl="/admin"
      navPath={navPath}
      firstName={user.user.firstName}
      lastName={user.user.lastName}
      onLogout={handleLogout}
    >
      <Outlet />
    </DashboardShell>
  );
}
