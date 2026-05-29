import {
  BookOpen,
  Coins,
  Copyright,
  Gauge,
  Home,
  LineChart,
  Palette,
  UserRound,
} from "lucide-react";
import { Link } from "@/i18n/navigation";

const links = [
  { href: "/admin/books", label: "Books", icon: BookOpen },
  { href: "/admin/costs", label: "Costs", icon: LineChart },
  { href: "/admin/credits", label: "Credits", icon: Coins },
  { href: "/admin/creations", label: "Creations", icon: Palette },
  { href: "/admin/copyright", label: "Copyright", icon: Copyright },
  { href: "/profile", label: "Profile", icon: UserRound },
  { href: "/", label: "Site", icon: Home },
];

export function AdminSidebar() {
  return (
    <aside className="rounded-3xl border border-neutral-200 bg-white p-4 shadow-sm dark:border-neutral-800 dark:bg-neutral-950 lg:sticky lg:top-20">
      <div className="flex items-center gap-3 rounded-2xl bg-neutral-950 p-4 text-white dark:bg-white dark:text-neutral-950">
        <Gauge className="h-5 w-5" />
        <div>
          <p className="text-sm font-semibold">Admin</p>
          <p className="text-xs opacity-70">Operations console</p>
        </div>
      </div>
      <nav className="mt-4 grid gap-1">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-900 dark:hover:text-white"
            >
              <Icon className="h-4 w-4" />
              {link.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
