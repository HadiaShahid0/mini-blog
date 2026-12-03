import Link from "next/link";
import Navbar from "../_components/navbar";
import Footer from "../_components/footer";
export default function AboutPage() {
  return (
    <>
      <Navbar />
      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
              <div
              className="p-5 text-center"
              style={{ backgroundColor: "#111111" }}
            >
              <span
                className="badge rounded-pill px-3 py-2 mb-3"
                style={{
                  backgroundColor: "#D4AF37",
                  color: "#111111",
                }}
              >
                ABOUT US
              </span>

              <h1 className="fw-bold text-white mb-3">
                Welcome to <span style={{ color: "#D4AF37" }}>MiniBlog.</span>
              </h1>

              <p className="text-white-50 mb-0">
                A place where ideas become stories and stories inspire people.
              </p>
            </div>

            <div className="card-body p-4 p-md-5">
              <h3 className="fw-bold mb-3" style={{ color: "#111111" }}>
                Our Mission
              </h3>

              <p className="text-secondary lh-lg">
                Welcome to our Mini Blog application! Our goal is to provide a
                simple and enjoyable platform where people can explore
                interesting blogs, share their thoughts, and express their
                ideas through writing.
              </p>

              <p className="text-secondary lh-lg">
                Whether you enjoy reading articles or sharing your own
                experiences, MiniBlog gives you a space to discover stories and
                connect through ideas.
              </p>

              <div className="row g-3 mt-3">
                <div className="col-md-6">
                  <div
                    className="p-3 rounded-3 h-100"
                    style={{ backgroundColor: "#FFF9E9" }}
                  >
                    <h5 className="fw-bold" style={{ color: "#111111" }}>
                      Explore Stories
                    </h5>
                    <p className="text-secondary small mb-0">
                      Discover interesting articles and fresh perspectives.
                    </p>
                  </div>
                </div>

                <div className="col-md-6">
                  <div
                    className="p-3 rounded-3 h-100"
                    style={{ backgroundColor: "#FFF9E9" }}
                  >
                    <h5 className="fw-bold" style={{ color: "#111111" }}>
                      Share Ideas
                    </h5>
                    <p className="text-secondary small mb-0">
                      Express your thoughts and share your stories.
                    </p>
                  </div>
                </div>
              </div>

              <div className="text-center mt-4">
                <Link
                  href="/blogs"
                  className="btn rounded-pill px-4 py-2 fw-semibold"
                  style={{
                    backgroundColor: "#D4AF37",
                    color: "#111111",
                  }}
                >
                  Explore Blogs
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <Footer />
    </>
  );
}