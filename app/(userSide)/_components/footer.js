import Link from "next/link";

export default function Footer() {
  return (
    <footer className="py-4" style={{ backgroundColor: "#111111" }}>
      <div className="container">
        <div className="row align-items-center text-center text-md-start g-3">
          <div className="col-md-6">
            <Link href="/" className="text-decoration-none fw-bold fs-3">
              <span style={{ color: "#D4AF37" }}>Mini</span>
              <span className="text-white">Blog.</span>
            </Link>

            <p className="text-white-50 small mb-0 mt-2">
              Share ideas. Inspire people. Tell your story.
            </p>
          </div>

          <div className="col-md-6 text-md-end">
            <p className="text-white-50 mb-0">
              © 2026 Mini Blog. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
