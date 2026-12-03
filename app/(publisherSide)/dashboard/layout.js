"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navigation = [
  {
    name: "Dashboard",
    href: "/dashboard",
  },
  {
    name: "My Blogs",
    href: "/dashboard/blogs",
  },
  {
    name: "Create Blog",
    href: "/dashboard/blogs/create",
  },
  {
    name: "Notifications",
    href: "/dashboard/notifications",
  },
  {
    name: "Profile",
    href: "/dashboard/profile",
  },
];

function DashboardLayoutContent({ children }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isActive = (href) => {
    if (href === "/dashboard") {
      return pathname === href;
    }

    if (href === "/dashboard/blogs") {
      return (
        pathname === href ||
        pathname.startsWith("/dashboard/blogs/edit/")
      );
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <div className="min-vh-100 bg-light">
      {/* Mobile top bar */}
      <nav className="navbar bg-dark d-lg-none px-3 py-3">
        <Link
          href="/dashboard"
          className="navbar-brand text-warning fw-bold mb-0"
        >
          MiniBlog
        </Link>

        <button
          type="button"
          className="btn btn-outline-warning"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          aria-label="Toggle dashboard navigation"
          aria-expanded={sidebarOpen}
        >
          {sidebarOpen ? "Close" : "Menu"}
        </button>
      </nav>

      <div className="d-flex">
        {/* Sidebar */}
        <aside
          className={`bg-dark text-white min-vh-100 p-3 ${
            sidebarOpen ? "d-block" : "d-none"
          } d-lg-flex flex-column`}
          style={{
            width: "260px",
            minWidth: "260px",
            position: "fixed",
            top: 0,
            bottom: 0,
            left: 0,
            zIndex: 1030,
            overflowY: "auto",
          }}
        >
          <div className="mb-5">
            <Link
              href="/dashboard"
              className="text-decoration-none text-warning fs-3 fw-bold"
              onClick={() => setSidebarOpen(false)}
            >
              MiniBlog
            </Link>

            <p className="text-secondary small mb-0 mt-2">
              Publisher Panel
            </p>
          </div>

          <p className="text-secondary text-uppercase small fw-semibold mb-2">
            Menu
          </p>

          <nav className="nav flex-column gap-2">
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`nav-link rounded px-3 py-2 ${
                  isActive(item.href)
                    ? "bg-warning text-dark fw-semibold"
                    : "text-white"
                }`}
              >
                {item.name}
              </Link>
            ))}
          </nav>

          <div className="mt-auto pt-4">
            <hr className="border-secondary" />

            <Link
              href="/contact"
              className="nav-link text-white px-3 py-2"
              onClick={() => setSidebarOpen(false)}
            >
              Contact
            </Link>
          </div>
        </aside>

        {/* Main content */}
        <main
          className="flex-grow-1 min-vh-100"
          style={{ marginLeft: "260px" }}
        >
          <header className="bg-white border-bottom px-4 py-3 d-none d-lg-flex justify-content-between align-items-center">
            <div>
              <h5 className="mb-0 fw-bold">
                Publisher Dashboard
              </h5>

              <small className="text-muted">
                Manage your blogs and audience
              </small>
            </div>

            <span className="badge bg-warning text-dark px-3 py-2">
              Publisher
            </span>
          </header>

          <div className="p-3 p-md-4">{children}</div>
        </main>
      </div>

      {/* Responsive layout adjustments */}
      <style jsx>{`
        @media (max-width: 991.98px) {
          aside {
            top: 56px !important;
          }

          main {
            margin-left: 0 !important;
          }
        }
      `}</style>
    </div>
  );
}

export default function DashboardLayout({ children }) {
  return (
    <Suspense
      fallback={
        <div className="min-vh-100 d-flex justify-content-center align-items-center">
          <div className="spinner-border text-warning" role="status" />
        </div>
      }
    >
      <DashboardLayoutContent>
        {children}
      </DashboardLayoutContent>
    </Suspense>
  );
}