"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function MyBlogsPage() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [deletingId, setDeletingId] = useState(null);

  // Fetch publisher's blogs
  const fetchBlogs = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/blogs/my");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch blogs.");
      }

      setBlogs(data.blogs || []);
    } catch (error) {
      setError(error.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  // Delete a blog
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this blog? This action cannot be undone.",
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);

      const response = await fetch(`/api/blogs/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete blog.");
      }

      setBlogs((previousBlogs) =>
        previousBlogs.filter((blog) => blog._id !== id),
      );
    } catch (error) {
      alert(error.message || "Something went wrong.");
    } finally {
      setDeletingId(null);
    }
  };

  // Search and filter blogs
  const filteredBlogs = blogs.filter((blog) => {
    const matchesSearch = blog.title
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || blog.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const publishedCount = blogs.filter(
    (blog) => blog.status === "published",
  ).length;

  const draftCount = blogs.filter((blog) => blog.status === "draft").length;

  return (
    <div>
      {/* Page heading */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">My Blogs</h2>
          <p className="text-muted mb-0">
            Manage all your blog posts in one place.
          </p>
        </div>

        <Link
          href="/dashboard/blogs/create"
          className="btn btn-warning fw-semibold px-4"
        >
          Create New Blog
        </Link>
      </div>

      {/* Blog statistics */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body p-3">
              <p className="text-muted mb-1">Total Blogs</p>
              <h3 className="fw-bold mb-0">{blogs.length}</h3>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body p-3">
              <p className="text-muted mb-1">Published Blogs</p>
              <h3 className="fw-bold text-success mb-0">{publishedCount}</h3>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body p-3">
              <p className="text-muted mb-1">Draft Blogs</p>
              <h3 className="fw-bold text-secondary mb-0">{draftCount}</h3>
            </div>
          </div>
        </div>
      </div>

      {/* Search and filters */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body p-3">
          <div className="row g-3">
            <div className="col-12 col-md-7">
              <input
                type="text"
                className="form-control"
                placeholder="Search blogs by title..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <div className="col-12 col-md-5">
              <select
                className="form-select"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
              >
                <option value="all">All Blogs</option>
                <option value="published">Published</option>
                <option value="draft">Drafts</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="text-center py-5">
          <div
            className="spinner-border text-warning"
            role="status"
            aria-label="Loading blogs"
          />
          <p className="text-muted mt-3">Loading your blogs...</p>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="alert alert-danger" role="alert">
          {error}

          <button
            type="button"
            className="btn btn-sm btn-outline-danger ms-3"
            onClick={fetchBlogs}
          >
            Try Again
          </button>
        </div>
      )}

      {/* Blog list */}
      {!loading && !error && (
        <div className="card border-0 shadow-sm">
          <div className="card-body p-3 p-md-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0">All Blog Posts</h5>

              <span className="text-muted small">
                {filteredBlogs.length} result(s)
              </span>
            </div>

            {filteredBlogs.length === 0 ? (
              <div className="text-center py-5">
                <h5 className="fw-semibold">
                  {blogs.length === 0
                    ? "You haven't created any blogs yet."
                    : "No matching blogs found."}
                </h5>

                <p className="text-muted">
                  {blogs.length === 0
                    ? "Start creating your first blog post."
                    : "Try changing your search or filter."}
                </p>

                {blogs.length === 0 && (
                  <Link
                    href="/dashboard/blogs/create"
                    className="btn btn-warning"
                  >
                    Create Your First Blog
                  </Link>
                )}
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle">
                  <thead className="table-light">
                    <tr>
                      <th>Blog Title</th>
                      <th>Status</th>
                      <th>Created Date</th>
                      <th className="text-end">Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredBlogs.map((blog) => (
                      <tr key={blog._id}>
                        <td>
                          <span className="fw-semibold">{blog.title}</span>
                        </td>

                        <td>
                          <span
                            className={`badge ${
                              blog.status === "published"
                                ? "bg-success"
                                : "bg-secondary"
                            }`}
                          >
                            {blog.status === "published"
                              ? "Published"
                              : "Draft"}
                          </span>
                        </td>

                        <td className="text-muted small">
                          {new Date(blog.createdAt).toLocaleDateString()}
                        </td>

                        <td>
                          <div className="d-flex justify-content-end gap-2">
                            <Link
                              href={`/dashboard/blogs/edit/${blog._id}`}
                              className="btn btn-sm btn-outline-dark"
                            >
                              Edit
                            </Link>

                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => handleDelete(blog._id)}
                              disabled={deletingId === blog._id}
                            >
                              {deletingId === blog._id
                                ? "Deleting..."
                                : "Delete"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
