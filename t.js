"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const router = useRouter();

  const [loggedIn, setLoggedIn] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  // Check whether user is logged in
  useEffect(() => {
    const checkUser = async () => {
      try {
        const response = await fetch("/api/profile", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        setLoggedIn(response.ok);
      } catch (error) {
        console.error("Authentication check failed:", error);
        setLoggedIn(false);
      } finally {
        setCheckingAuth(false);
      }
    };

    checkUser();
  }, []);

  // Logout user
  const handleLogout = async () => {
    try {
      setLoggingOut(true);

      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Failed to logout");
      }

      setLoggedIn(false);

      router.push("/");
      router.refresh();
    } catch (error) {
      console.error("Logout error:", error);
      alert("Unable to logout. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <nav
      className="navbar navbar-expand-lg navbar-dark py-3"
      style={{ backgroundColor: "#111111" }}
    >
      <div className="container">
        <Link href="/" className="navbar-brand fw-bold fs-3">
          <span style={{ color: "#D4AF37" }}>Mini</span>
          <span className="text-white">Blog.</span>
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNavbar"
          aria-controls="mainNavbar"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="mainNavbar">
          <ul className="navbar-nav mx-auto gap-lg-4 mt-3 mt-lg-0">
            <li className="nav-item">
              <Link href="/" className="nav-link">
                Home
              </Link>
            </li>

            <li className="nav-item">
              <Link href="/blogs" className="nav-link">
                Explore Blogs
              </Link>
            </li>

            <li className="nav-item">
              <Link href="/about" className="nav-link">
                About
              </Link>
            </li>

            <li className="nav-item">
              <Link href="/contact" className="nav-link">
                Contact Us
              </Link>
            </li>
          </ul>

          <div className="d-flex flex-column flex-lg-row gap-2 mt-3 mt-lg-0">
            {!checkingAuth &&
              (loggedIn ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="btn px-4 fw-semibold"
                  style={{
                    backgroundColor: "#D4AF37",
                    color: "#111111",
                  }}
                >
                  {loggingOut ? "Logging out..." : "Logout"}
                </button>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="btn px-4"
                    style={{
                      border: "1px solid #D4AF37",
                      color: "#D4AF37",
                    }}
                  >
                    Login
                  </Link>

                  <Link
                    href="/register"
                    className="btn px-4 fw-semibold"
                    style={{
                      backgroundColor: "#D4AF37",
                      color: "#111111",
                    }}
                  >
                    Get Started
                  </Link>
                </>
              ))}
          </div>
        </div>
      </div>
    </nav>
  );
}