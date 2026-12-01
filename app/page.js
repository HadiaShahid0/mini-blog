import Link from "next/link";

export default function Home() {
  return (
    <div>
      {/* Navbar */}
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
        <div className="container">
          <Link className="navbar-brand fw-bold" href="/">
            Mini Blog
          </Link>

          <div className="d-flex gap-2">
            <Link href="/login" className="btn btn-outline-light">
              Login
            </Link>

            <Link href="/register" className="btn btn-primary">
              Register
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container py-5 text-center">
        <h1 className="display-4 fw-bold">
          Welcome to Mini Blog
        </h1>

        <p className="text-secondary fs-5 mt-3">
          Share your thoughts, ideas, and stories with the world.
        </p>

        <Link href="/blogs" className="btn btn-primary mt-3">
          Explore Blogs
        </Link>
      </section>

      {/* Blog Section */}
      <section className="container pb-5">
        <h2 className="fw-bold mb-4">Latest Blogs</h2>

        <div className="row g-4">
          {[1, 2, 3].map((item) => (
            <div className="col-md-4" key={item}>
              <div className="card shadow-sm h-100">
                <div
                  className="bg-secondary-subtle"
                  style={{ height: "180px" }}
                />

                <div className="card-body">
                  <span className="badge bg-primary mb-2">
                    Technology
                  </span>

                  <h5 className="card-title">
                    Getting Started with Next.js
                  </h5>

                  <p className="card-text text-secondary">
                    Learn the fundamentals of Next.js and build
                    modern full-stack applications.
                  </p>

                  <Link href="/blogs" className="btn btn-outline-primary">
                    Read More
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-dark text-white text-center py-3">
        <p className="mb-0">
          © 2026 Mini Blog. All rights reserved.
        </p>
      </footer>
    </div>
  );
}