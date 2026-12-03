"use client";

import { useState, useEffect } from "react";
import Navbar from "../_components/navbar";
import Footer from "../_components/footer";
import BlogCard from "../_components/blogCard";
import Loading from "../_components/loading";

export default function BlogPage() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const response = await fetch("/api/blogs");

        if (!response.ok) {
          throw new Error("Failed to fetch blogs");
        }

        const data = await response.json();
        setBlogs(data);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();
  }, []);

  if (loading) return <Loading message="Loading blogs..." />;

  return (
    <>
      <Navbar />

      <section
        className="py-5 text-center text-white"
        style={{ backgroundColor: "#111111" }}
      >
        <div className="container py-4">
          <h1 className="display-4 fw-bold">
            Discover <span style={{ color: "#D4AF37" }}>Stories.</span>
          </h1>

          <p className="text-white-50 lead mb-0">
            Explore ideas, knowledge, and stories from our community.
          </p>
        </div>
      </section>

      <section
        className="py-5"
        style={{ backgroundColor: "#F8F8F8", minHeight: "60vh" }}
      >
        <div className="container">
          <h2 className="fw-bold mb-4">Latest Blogs</h2>

          {error ? (
            <div className="alert alert-danger">{error}</div>
          ) : blogs.length === 0 ? (
            <div className="bg-white rounded-4 shadow-sm text-center p-5">
              <h4 className="fw-bold">No Blogs Available</h4>
              <p className="text-secondary mb-0">
                Please check back later.
              </p>
            </div>
          ) : (
            <div className="row g-4">
              {blogs.map((blog) => (
                <BlogCard key={blog._id} blog={blog} />
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </>
  );
}