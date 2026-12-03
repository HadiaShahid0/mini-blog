import Link from "next/link";

export default function Navbar() {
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
          </div>
        </div>
      </div>
    </nav>
  );
}