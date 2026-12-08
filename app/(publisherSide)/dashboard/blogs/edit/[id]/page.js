"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

export default function EditBlogPage() {
  const { id } = useParams();
  const router = useRouter();

  const [formData, setFormData] = useState({
    title: "",
    content: "",
    status: "published",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await fetch(`/api/blogs/my/${id}`, {
          method: "GET",
          credentials: "include",
        });

        const text = await response.text();

        let data;
        try {
          data = JSON.parse(text);
        } catch (error) {
          throw new Error("Invalid response from server");
        }

        if (!response.ok)
          throw new Error(data.message || "Failed to fetch blog");

        setFormData({
          title: data.blog.title || "",
          content: data.blog.content || "",
          status: data.blog.status || "published",
        });
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchBlog();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!formData.title.trim() || !formData.content.trim()) {
      setError("Title and content are required");
      return;
    }

    try {
      setSaving(true);
      const response = await fetch(`/api/blogs/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(formData),
      });

      const text = await response.text();

      let data;

      try {
        data = JSON.parse(text);
      } catch {
        throw new Error("Invalid response from Server");
      }

      if (!response.ok)
        throw new Error(data.message || "Failed to update blog");

      setSuccess("Blog updated successfully!");

      setTimeout(() => {
        router.push("/dashboard/blogs");
        router.refresh();
      }, 1000);
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  };
  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-warning" role="status"></div>
        <p className="mt-3">Loading blog details...</p>
      </div>
    );
  }

  if (error && !formData.title && !formData.content) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">{error}</div>

        <Link href="/dashboard/blogs" className="btn btn-dark">
          Back to My Blogs
        </Link>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold">Edit Blog</h2>
          <p className="text-muted mb-0">Update your blog details.</p>
        </div>

        <Link href="/dashboard/blogs" className="btn btn-outline-dark">
          Back to My Blogs
        </Link>
      </div>

      <div className="card border-0 shadow-sm">
        <div className="card-body p-4">
          {error && <div className="alert alert-danger">{error}</div>}

          {success && <div className="alert alert-success">{success}</div>}

          <form onSubmit={handleSubmit}>
            {/* Title */}
            <div className="mb-3">
              <label className="form-label fw-semibold">Blog Title</label>

              <input
                type="text"
                name="title"
                className="form-control"
                placeholder="Enter blog title"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>

            {/* Content */}
            <div className="mb-3">
              <label className="form-label fw-semibold">Blog Content</label>

              <textarea
                name="content"
                className="form-control"
                rows="10"
                placeholder="Write your blog content..."
                value={formData.content}
                onChange={handleChange}
                required
              ></textarea>
            </div>

            {/* Status */}
            <div className="mb-4">
              <label className="form-label fw-semibold">Blog Status</label>

              <select
                name="status"
                className="form-select"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>

            {/* Buttons */}
            <div className="d-flex gap-2">
              <button
                type="submit"
                className="btn btn-warning fw-semibold px-4"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>

              <Link
                href="/dashboard/blogs"
                className="btn btn-outline-secondary px-4"
              >
                Cancel
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
