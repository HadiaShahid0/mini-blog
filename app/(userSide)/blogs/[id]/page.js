"use client";

import { useState, useEffect } from "react";
import { useParams, notFound } from "next/navigation";
import Link from "next/link";
import Navbar from "../../_components/navbar";
import Footer from "../../_components/footer";
import Loading from "../../_components/loading";

export default function SingleBlogPage() {
  const { id } = useParams();

  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        const response = await fetch(`/api/blogs/${id}`);

        if (!response.ok) {
          throw new Error("Failed to fetch blog");
        }

        const data = await response.json();
        setBlog(data);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchBlog();
  }, [id]);

  if (loading) return <Loading message="Loading article..." />;

  return (
    <>
      <Navbar />

      {error ? (
        <div className="container py-5">
          <div className="alert alert-danger">{error}</div>
          <Link href="/blogs" className="btn btn-dark">
            Back to Blogs
          </Link>
        </div>
      ) : !blog ? (
        <div className="container py-5 text-center">
          <h3 className="fw-bold">Blog Not Found</h3>
          <Link href="/blogs" className="btn btn-dark mt-3">
            Explore Blogs
          </Link>
        </div>
      ) : (
        <>
          <section
            className="py-5 text-white"
            style={{ backgroundColor: "#111111" }}
          >
            <div className="container py-4" style={{ maxWidth: "900px" }}>
              <Link
                href="/blogs"
                className="text-decoration-none"
                style={{ color: "#D4AF37" }}
              >
                ← Back to Blogs
              </Link>

              <h1 className="display-5 fw-bold mt-4 mb-4">
                {blog.title}
              </h1>

              <p className="text-white-50 mb-0">
                Written by: {blog.author?.name || "Unknown Author"}
              </p>
            </div>
          </section>

          <section
            className="py-5"
            style={{ backgroundColor: "#F8F8F8", minHeight: "60vh" }}
          >
            <div
              className="container"
              style={{ maxWidth: "900px" }}
            >
              <div className="card border-0 shadow-sm rounded-4">
                <div className="card-body p-4 p-md-5">
                  <h5 className="fw-bold mb-4">Article Content</h5>

                  <div
                    className="fs-5 lh-lg"
                    style={{
                      color: "#444",
                      whiteSpace: "pre-wrap",
                      overflowWrap: "anywhere",
                    }}
                  >
                    {blog.content}
                  </div>

                  <hr className="my-4" />

                  <div
                    className="rounded-4 p-4"
                    style={{ backgroundColor: "#FFF9E9" }}
                  >
                    <small className="text-secondary">
                      Written by
                    </small>

                    <h5 className="fw-bold mb-0">
                      {blog.author?.name || "Unknown Author"}
                    </h5>
                  </div>

                  <Link
                    href="/blogs"
                    className="btn mt-4 px-4 fw-semibold"
                    style={{
                      backgroundColor: "#111111",
                      color: "#D4AF37",
                    }}
                  >
                    ← Back to All Blogs
                  </Link>
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      <Footer />
    </>
  );
}