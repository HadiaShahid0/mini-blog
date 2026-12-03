"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function CreateBlogPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    title: "",
    content: "",
    status: "draft",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Handle input changes
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  // Create blog
  const handleSubmit = async (event, status) => {
    event.preventDefault();

    setError("");

    if (!formData.title.trim() || !formData.content.trim()) {
      setError("Please enter both the blog title and content.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch("/api/blogs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: formData.title.trim(),
          content: formData.content.trim(),
          status,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to create blog.");
      }

      router.push("/dashboard/blogs");
      router.refresh();
    } catch (error) {
      setError(error.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {/* Page heading */}
      <div className="mb-4">
        <Link
          href="/dashboard/blogs"
          className="text-decoration-none text-muted small"
        >
          Back to My Blogs
        </Link>

        <h2 className="fw-bold mt-3 mb-1">Create New Blog</h2>

        <p className="text-muted mb-0">
          Write your blog and save it as a draft or publish it.
        </p>
      </div>

      {/* Blog form */}
      <div className="card border-0 shadow-sm">
        <div className="card-body p-3 p-md-5">
          {error && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}

          <form>
            {/* Blog title */}
            <div className="mb-4">
              <label htmlFor="title" className="form-label fw-semibold">
                Blog Title
              </label>

              <input
                type="text"
                id="title"
                name="title"
                className="form-control form-control-lg"
                placeholder="Enter your blog title"
                value={formData.title}
                onChange={handleChange}
                maxLength={150}
                required
              />

              <div className="text-end mt-1">
                <small className="text-muted">
                  {formData.title.length}/150 characters
                </small>
              </div>
            </div>

            {/* Blog content */}
            <div className="mb-4">
              <label htmlFor="content" className="form-label fw-semibold">
                Blog Content
              </label>

              <textarea
                id="content"
                name="content"
                className="form-control"
                rows="15"
                placeholder="Start writing your blog here..."
                value={formData.content}
                onChange={handleChange}
                required
                style={{ resize: "vertical" }}
              />

              <small className="text-muted">
                Write the complete content of your blog.
              </small>
            </div>

            {/* Blog status */}
            <div className="mb-4">
              <label htmlFor="status" className="form-label fw-semibold">
                Blog Status
              </label>

              <select
                id="status"
                name="status"
                className="form-select"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="draft">Save as Draft</option>
                <option value="published">Publish</option>
              </select>

              <small className="text-muted">
                Drafts are only visible to you. Published blogs are visible to
                visitors and registered readers.
              </small>
            </div>

            <hr className="my-4" />

            {/* Form actions */}
            <div className="d-flex flex-column flex-sm-row justify-content-between gap-3">
              <Link
                href="/dashboard/blogs"
                className="btn btn-outline-secondary px-4"
              >
                Cancel
              </Link>

              <div className="d-flex flex-column flex-sm-row gap-2">
                <button
                  type="button"
                  className="btn btn-outline-dark px-4"
                  disabled={loading}
                  onClick={(event) => handleSubmit(event, "draft")}
                >
                  {loading ? "Saving..." : "Save as Draft"}
                </button>

                <button
                  type="button"
                  className="btn btn-warning fw-semibold px-4"
                  disabled={loading}
                  onClick={(event) => handleSubmit(event, "published")}
                >
                  {loading ? "Processing..." : "Publish Blog"}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
