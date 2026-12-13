"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  X,
  Home,
  Globe,
  Activity,
  ShieldCheck,
  Network,
  Settings,
  LogOut,
  User,
  ChevronDown,
  Sun,
  Moon,
} from "lucide-react";
import { useAuth } from "@/app/auth/context";

export default function AwsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, loading: authLoading } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [keyboardShortcutsOpen, setKeyboardShortcutsOpen] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const initialDark = savedTheme ? savedTheme === "dark" : prefersDark;
    setIsDarkMode(initialDark);
    document.documentElement.setAttribute("data-theme", initialDark ? "dark" : "light");
  }, []);
  useEffect(() => {
  if (!authLoading && !user) {
    router.replace("/login");
  }
}, [authLoading, user, router]);
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", isDarkMode ? "dark" : "light");
    localStorage.setItem("theme", isDarkMode ? "dark" : "light");
  }, [isDarkMode]);

  useEffect(() => {
    let gPressed = false;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "?" && e.shiftKey) {
        e.preventDefault();
        setKeyboardShortcutsOpen(true);
        return;
      }
      if (e.key === "Escape") {
        setKeyboardShortcutsOpen(false);
        setUserMenuOpen(false);
        setMobileMenuOpen(false);
        gPressed = false;
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        const searchInput = document.querySelector('input[type="search"]') as HTMLInputElement;
        searchInput?.focus();
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key === "N") {
        e.preventDefault();
        if (pathname === "/") {
          const createBtn = document.querySelector('[data-testid="create-zone"]') as HTMLButtonElement;
          createBtn?.click();
        } else if (pathname.startsWith("/hosted-zones/")) {
          const createBtn = document.querySelector('[data-testid="create-record"]') as HTMLButtonElement;
          createBtn?.click();
        }
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key === "d") {
        e.preventDefault();
        setIsDarkMode(!isDarkMode);
        return;
      }

      if (gPressed) {
        const routes: Record<string, string> = {
          d: "/dashboard",
          z: "/",
          h: "/health-checks",
          t: "/traffic-policies",
          s: "/settings",
          k: "/dns-security",
        };
        const route = routes[e.key.toLowerCase()];
        if (route) {
          e.preventDefault();
          router.push(route);
        }
        gPressed = false;
        return;
      }

      if (e.key.toLowerCase() === "g" && !e.metaKey && !e.ctrlKey && !e.altKey && !e.shiftKey) {
        gPressed = true;
        setTimeout(() => { gPressed = false; }, 1500);
      } else {
        gPressed = false;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [pathname, router, isDarkMode]);

  const links = [
    { name: "Dashboard", href: "/dashboard", icon: Home },
    { name: "Hosted Zones", href: "/", icon: Globe },
    { name: "Health Checks", href: "/health-checks", icon: Activity },
    { name: "Traffic Policies", href: "/traffic-policies", icon: Network },
    { name: "DNS Security", href: "/dns-security", icon: ShieldCheck },
    { name: "Settings", href: "/settings", icon: Settings },
  ];

  const handleLogout = () => {
    logout();
    router.push("/login");
    setUserMenuOpen(false);
  };

  if (authLoading) {
    return (
      <div className="aws-layout" style={{ minHeight: "100vh" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh" }}>
          Loading...
        </div>
      </div>
    );
  }

if (!user) {
  return null;
}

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
          <button
            type="button"
            className="theme-toggle"
            aria-label={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
            onClick={() => setIsDarkMode(!isDarkMode)}
            title={isDarkMode ? "Light mode (Ctrl+D)" : "Dark mode (Ctrl+D)"}
          >
            {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <div style={{ position: "relative" }}>
            <button
              type="button"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                background: "transparent",
                border: "none",
                color: "white",
                fontSize: "13px",
                cursor: "pointer",
                padding: "4px 8px",
                borderRadius: "4px",
              }}
              onClick={() => setUserMenuOpen(!userMenuOpen)}
            >
              <User size={16} />
              <span>{user.full_name || user.username}</span>
              <ChevronDown size={14} />
            </button>
            {userMenuOpen && (
              <div
                style={{
                  position: "absolute",
                  top: "100%",
                  right: 0,
                  background: "var(--bg-card)",
                  border: "1px solid var(--border-primary)",
                  borderRadius: "6px",
                  boxShadow: "var(--shadow-lg)",
                  minWidth: "200px",
                  zIndex: 100,
                  marginTop: "4px",
                }}
              >
                <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--border-secondary)" }}>
                  <div style={{ fontWeight: "bold", fontSize: "14px" }}>{user.full_name || user.username}</div>
                  <div style={{ fontSize: "12px", color: "var(--text-secondary)" }}>{user.email}</div>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    padding: "10px 16px",
                    background: "transparent",
                    border: "none",
                    color: "var(--accent-danger)",
                    fontSize: "13px",
                    fontWeight: "600",
                    cursor: "pointer",
                    textAlign: "left",
                  }}
                >
                  <LogOut size={16} />
                  Sign out
                </button>
              </div>
            )}
          </div>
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

      {keyboardShortcutsOpen && (
        <div
          className="aws-modal-overlay"
          onClick={() => setKeyboardShortcutsOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Keyboard shortcuts"
        >
          <div className="aws-modal" style={{ maxWidth: "580px" }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
              <h2>Keyboard Shortcuts</h2>
              <button
                type="button"
                onClick={() => setKeyboardShortcutsOpen(false)}
                style={{ background: "transparent", border: "none", fontSize: "20px", cursor: "pointer", color: "var(--text-secondary)" }}
                aria-label="Close"
              >
                &times;
              </button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "20px" }}>
              <div>
                <h3 style={{ fontSize: "14px", fontWeight: "700", marginBottom: "12px", color: "var(--text-primary)" }}>Global</h3>
                <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "8px" }}>
                  <li><kbd style={{ display: "flex", alignItems: "center", gap: "8px" }}><span className="kbd-hint">Ctrl</span> + <span className="kbd-hint">K</span></kbd> Focus search</li>
                  <li><kbd style={{ display: "flex", alignItems: "center", gap: "8px" }}><span className="kbd-hint">Ctrl</span> + <span className="kbd-hint">Shift</span> + <span className="kbd-hint">N</span></kbd> Create new (zone/record)</li>
                  <li><kbd style={{ display: "flex", alignItems: "center", gap: "8px" }}><span className="kbd-hint">Ctrl</span> + <span className="kbd-hint">D</span></kbd> Toggle dark mode</li>
                  <li><kbd style={{ display: "flex", alignItems: "center", gap: "8px" }}><span className="kbd-hint">Shift</span> + <span className="kbd-hint">?</span></kbd> Show this help</li>
                  <li><kbd style={{ display: "flex", alignItems: "center", gap: "8px" }}><span className="kbd-hint">Esc</span></kbd> Close modals/menus</li>
                </ul>
              </div>
              <div>
                <h3 style={{ fontSize: "14px", fontWeight: "700", marginBottom: "12px", color: "var(--text-primary)" }}>Navigation</h3>
                <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "8px" }}>
                  <li><kbd style={{ display: "flex", alignItems: "center", gap: "8px" }}><span className="kbd-hint">G</span> then <span className="kbd-hint">D</span></kbd> Go to Dashboard</li>
                  <li><kbd style={{ display: "flex", alignItems: "center", gap: "8px" }}><span className="kbd-hint">G</span> then <span className="kbd-hint">Z</span></kbd> Go to Hosted Zones</li>
                  <li><kbd style={{ display: "flex", alignItems: "center", gap: "8px" }}><span className="kbd-hint">G</span> then <span className="kbd-hint">H</span></kbd> Go to Health Checks</li>
                  <li><kbd style={{ display: "flex", alignItems: "center", gap: "8px" }}><span className="kbd-hint">G</span> then <span className="kbd-hint">T</span></kbd> Go to Traffic Policies</li>
                  <li><kbd style={{ display: "flex", alignItems: "center", gap: "8px" }}><span className="kbd-hint">G</span> then <span className="kbd-hint">S</span></kbd> Go to Settings</li>
                  <li><kbd style={{ display: "flex", alignItems: "center", gap: "8px" }}><span className="kbd-hint">G</span> then <span className="kbd-hint">K</span></kbd> Go to DNS Security</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}