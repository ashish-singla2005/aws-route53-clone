
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  Home,
  Globe,
  Activity,
  ShieldCheck,
  Network,
  Settings,
} from "lucide-react";

export default function AwsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const links = [
    { name: "Dashboard", href: "/dashboard", icon: Home },
    { name: "Hosted Zones", href: "/", icon: Globe },
    { name: "Health Checks", href: "/health-checks", icon: Activity },
    { name: "Traffic Policies", href: "/traffic-policies", icon: Network },
    { name: "DNS Security", href: "/dns-security", icon: ShieldCheck },
    { name: "Settings", href: "/settings", icon: Settings },
  ];

  return (
    <div className="aws-layout">
      <header className="aws-header">
        <button
          type="button"
          className="aws-mobile-menu"
          aria-label="Toggle navigation menu"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <div className="aws-logo">
          <span>aws</span> Route 53
        </div>

        <div className="aws-header-right">
          <span>Global Services</span>
          <span>Support</span>
          <span>Account ▾</span>
        </div>
      </header>

      <div className="aws-body">
        {mobileMenuOpen && (
          <button
            type="button"
            className="aws-sidebar-overlay"
            aria-label="Close navigation menu"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}

        <aside
          className={`aws-sidebar ${
            mobileMenuOpen ? "mobile-open" : ""
          }`}
        >
          <div className="aws-sidebar-title">Route 53</div>

          <nav className="aws-navigation">
            {links.map((link) => {
              const Icon = link.icon;
              const active = pathname === link.href;

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`aws-nav-link ${active ? "active" : ""}`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Icon size={18} />
                  <span>{link.name}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        <div className="aws-main">{children}</div>
      </div>
    </div>
  );
}
