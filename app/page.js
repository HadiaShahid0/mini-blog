'use client'
import Link from "next/link";
import Navbar from "./(userSide)/_components/navbar";
import Footer from "./(userSide)/_components/footer";
import BlogCard from "./(userSide)/_components/blogCard";
import { useEffect, useState } from "react";
import Loading from "./(userSide)/_components/loading";

export default function Home() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const response = await fetch("/api/blogs");
        if (!response.ok) throw new Error("Failed to fetch blogs");

        const data = await response.json();
        setBlogs(data);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };
    fetchBlogs()
  },[]);
  
  return (
    <>
      <Navbar />

      <section className="bg-white py-5">
        <div className="container py-lg-5">
          <div className="row align-items-center g-5">
            <div className="col-lg-6 text-center text-lg-start">
              <span
                className="badge rounded-pill px-3 py-2 mb-3"
                style={{ backgroundColor: "#FFF4D2", color: "#8A6810" }}
              >
                YOUR IDEAS, YOUR STORIES
              </span>

              <h1 className="display-3 fw-bold mb-4">
                Share Your Stories with the{" "}
                <span style={{ color: "#D4AF37" }}>World.</span>
              </h1>

              <p className="lead text-secondary mb-4">
                Explore ideas, share knowledge, and connect with people through
                meaningful stories.
              </p>

              <Link
                href="/blogs"
                className="btn btn-lg px-4 fw-semibold"
                style={{ backgroundColor: "#D4AF37", color: "#111" }}
              >
                Explore Blogs →
              </Link>

              <Link
                href="/register"
                className="btn btn-outline-dark btn-lg px-4 ms-2"
              >
                Start Writing
              </Link>
            </div>

            <div className="col-lg-6">
              <img
                src="https://images.unsplash.com/photo-1455390582262-044cdead277a?w=1000"
                alt="Writing a blog"
                className="img-fluid rounded-4 shadow w-100"
                style={{ maxHeight: "430px", objectFit: "cover" }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Latest Blogs */}
      <section className="py-5" style={{ backgroundColor: "#F8F8F8" }}>
        <div className="container">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h2 className="fw-bold">Latest Stories</h2>
              <p className="text-secondary">
                Discover interesting articles and fresh ideas.
              </p>
            </div>

            <Link href="/blogs" className="btn btn-dark">
              View All →
            </Link>
          </div>

          <div className="row g-4">
            {blogs.map((blog) => (
              <BlogCard key={blog._id} blog={blog} />
            ))}
          </div>
        </div>
      </section>

      {/* Call To Action */}
      <section className="container py-5">
        <div
          className="rounded-4 p-4 p-md-5 text-center text-white"
          style={{ backgroundColor: "#111111" }}
        >
          <h2 className="fw-bold mb-3">Have Something Worth Sharing?</h2>

          <p className="text-white-50 mb-4">
            Join our community and start sharing your ideas.
          </p>

          <Link
            href="/register"
            className="btn btn-lg px-4 fw-semibold"
            style={{ backgroundColor: "#D4AF37", color: "#111" }}
          >
            Create Your Account →
          </Link>
        </div>
      </section>

      <Footer />
    </>
  );
}
