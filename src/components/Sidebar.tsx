
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Globe2,
  ChartNoAxesCombined,
  SlidersHorizontal,
} from "lucide-react";

const links = [
  {
    label: "Dashboard",
    href: "/",
    icon: LayoutDashboard,
  },
  {
    label: "Market Overview",
    href: "/market-overview",
    icon: Globe2,
  },
  {
    label: "Forecast & Performance",
    href: "/forecast-performance",
    icon: ChartNoAxesCombined,
  },
  {
    label: "Scenario Simulator",
    href: "/scenario-simulator",
    icon: SlidersHorizontal,
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark">I</div>
        <div>
          <strong>IHSG Insight</strong>
          <span>FORECASTING DASHBOARD</span>
        </div>
      </div>

      <div className="nav-caption">MENU UTAMA</div>

      <nav>
        {links.map(({ label, href, icon: Icon }) => {
          const active = pathname === href;

          return (
            <Link
              key={href}
              href={href}
              className={`nav-link ${active ? "active" : ""}`}
            >
              <Icon size={18} />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
  <span className="live-dot"></span>
  <div>
    <strong>Kelompok 6 RB</strong>
    <small>Project Sains Data</small>
  </div>
</div>
    </aside>
  );
}
