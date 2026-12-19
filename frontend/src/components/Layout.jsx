import React, { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  Boxes,
  ShoppingCart,
  Users,
  BarChart3,
  Bot,
  Settings,
  LogOut,
  Bell,
  Search,
  Menu,
  X,
  AlertTriangle,
  Store,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../api/client";
import ConfirmModal from "./ConfirmModal";

const NAV_ITEMS = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true, live: true },
  { to: "/products", label: "Products", icon: Package, live: true },
  { to: "/inventory", label: "Inventory", icon: Boxes, live: true },
  { to: "/orders", label: "Orders", icon: ShoppingCart, live: false },
  { to: "/customers", label: "Customers", icon: Users, live: false },
  { to: "/reports", label: "Sales Reports", icon: BarChart3, live: false },
  { to: "/ai-assistant", label: "AI Assistant", icon: Bot, live: false },
  { to: "/settings", label: "Settings", icon: Settings, live: true },
];

export default function Layout({ children }) {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [alerts, setAlerts] = useState([]);
  const [bellOpen, setBellOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadAlerts() {
      try {
        const res = await api.get("/api/inventory/low-stock");
        if (active) setAlerts(res.data || []);
      } catch {
        // Silent fail on header badge refresh
      }
    }
    loadAlerts();
    const handler = () => loadAlerts();
    window.addEventListener("storepro:data-changed", handler);
    return () => {
      active = false;
      window.removeEventListener("storepro:data-changed", handler);
    };
  }, []);

  const handleGlobalSearch = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed) {
      navigate(`/products?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate("/products");
    }
  };

  const handleLogoutConfirm = async () => {
    setLogoutModalOpen(false);
    await logout();
    navigate("/login", { replace: true });
  };

  const initials = (admin?.full_name || "A")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen flex bg-surface">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-navy/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Dark Navy Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-navy text-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-6 py-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary shadow-md shadow-primary/30">
              <Store className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="text-base font-bold tracking-tight leading-none">
                StorePro <span className="text-accent">AI</span>
              </div>
              <div className="mt-1 text-[10px] uppercase tracking-wider text-blue-200/75">
                Admin Suite · v0.25
              </div>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-blue-200 hover:bg-white/10 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end, live }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? "bg-primary text-white shadow-sm shadow-primary/40"
                    : "text-blue-100/80 hover:bg-navy-hover hover:text-white"
                }`
              }
            >
              <span className="flex items-center gap-3">
                <Icon className="h-[18px] w-[18px]" />
                {label}
              </span>
              {!live && (
                <span className="rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold text-blue-200">
                  P2
                </span>
              )}
              {to === "/inventory" && alerts.length > 0 && (
                <span className="rounded-full bg-accent px-2 py-0.5 text-[11px] font-bold text-navy">
                  {alerts.length}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-white/10 p-3">
          <button
            onClick={() => setLogoutModalOpen(true)}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-blue-100/85 transition hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-[18px] w-[18px]" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200/70 bg-white/95 backdrop-blur px-4 sm:px-6">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <form onSubmit={handleGlobalSearch} className="relative hidden sm:block max-w-md w-full">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products by name or SKU..."
                className="w-full rounded-xl border border-slate-200 bg-surface py-2 pl-10 pr-4 text-sm text-slate-700 placeholder-slate-400 outline-none transition focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/15"
              />
            </form>
          </div>

          <div className="flex items-center gap-3">
            {/* Low Stock Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setBellOpen((prev) => !prev)}
                className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
                aria-label="Stock alerts"
              >
                <Bell className="h-[18px] w-[18px]" />
                {alerts.length > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-navy shadow">
                    {alerts.length}
                  </span>
                )}
              </button>

              {bellOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setBellOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 z-20 w-80 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                      <span className="text-sm font-bold text-navy">Stock Alerts</span>
                      <span className="text-xs font-medium text-slate-500">
                        {alerts.length} active
                      </span>
                    </div>
                    {alerts.length === 0 ? (
                      <p className="py-5 text-center text-sm text-slate-500">
                        All products are adequately stocked.
                      </p>
                    ) : (
                      <ul className="mt-2 max-h-60 overflow-y-auto divide-y divide-slate-100">
                        {alerts.slice(0, 6).map((item) => (
                          <li key={item.product_id} className="flex items-start gap-2.5 py-2.5">
                            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-semibold text-slate-800">
                                {item.product_name}
                              </p>
                              <p className="text-xs text-slate-500">
                                {item.available_stock} available (min {item.min_stock_threshold})
                              </p>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                    <button
                      onClick={() => {
                        setBellOpen(false);
                        navigate("/inventory?status=Alerts");
                      }}
                      className="btn-primary mt-3 w-full py-2 text-xs"
                    >
                      Manage Inventory
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* Admin Profile Pill */}
            <button
              onClick={() => navigate("/settings")}
              className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white py-1.5 pl-1.5 pr-3 transition hover:bg-slate-50"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-xs font-bold text-white">
                {initials}
              </div>
              <div className="hidden md:block text-left leading-tight">
                <div className="text-xs font-semibold text-navy">
                  {admin?.full_name || "Admin"}
                </div>
                <div className="text-[11px] text-slate-500">{admin?.email}</div>
              </div>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>

      <ConfirmModal
        open={logoutModalOpen}
        title="Confirm Logout"
        message="Are you sure you want to sign out of StorePro AI Admin Dashboard?"
        confirmLabel="Yes, Logout"
        variant="primary"
        onConfirm={handleLogoutConfirm}
        onCancel={() => setLogoutModalOpen(false)}
      />
    </div>
  );
}
