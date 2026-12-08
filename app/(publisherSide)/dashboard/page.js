"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { io } from "socket.io-client";

export default function DashboardPage() {
  const [blogs, setBlogs] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const socket = io("http://localhost:4001", {
      withCredentials: true,
    });

    socket.on("connect", () => {
      console.log("Dashboard connected to notification server");
    });

    socket.on("new-notification", (notification) => {
      console.log("New notification received: ", notification);

      setNotifications((prev) => {
        [notification, ...prev].slice(0, 5);
      });

      setUnreadCount((prev) => prev + 1);
    });

    socket.on("connect_error", (error) => {
      console.error("Dashboard socket error: ", error.message);
    });
    return () => socket.disconnect();
  }, []);
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        const [blogsResponse, notificationsResponse] = await Promise.all([
          fetch("/api/blogs/my"),
          fetch("/api/notifications"),
        ]);

        const blogsData = await blogsResponse.json();
        const notificationsData = await notificationsResponse.json();

        if (!blogsResponse.ok) {
          throw new Error(blogsData.message || "Unable to load your blogs.");
        }

        if (!notificationsResponse.ok) {
          throw new Error(
            notificationsData.message || "Unable to load notifications.",
          );
        }

        setBlogs(blogsData.blogs || []);
        setNotifications((notificationsData.notifications || []).slice(0, 5));
        setUnreadCount(notificationsData.unreadCount || 0);
      } catch (error) {
        setError(error.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const publishedBlogs = blogs.filter((blog) => blog.status === "published");

  const draftBlogs = blogs.filter((blog) => blog.status === "draft");

  const stats = [
    {
      title: "Total Blogs",
      value: blogs.length,
      description: "All your blog posts",
    },
    {
      title: "Published",
      value: publishedBlogs.length,
      description: "Visible to readers",
    },
    {
      title: "Drafts",
      value: draftBlogs.length,
      description: "Not published yet",
    },
    {
      title: "Unread Notifications",
      value: unreadCount,
      description: "New audience activity",
    },
  ];

  if (loading) {
    return (
      <div className="text-center py-5">
        <div
          className="spinner-border text-warning"
          role="status"
          aria-label="Loading dashboard"
        />
        <p className="text-muted mt-3 mb-0">Loading your dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger" role="alert">
        {error}
        <button
          type="button"
          className="btn btn-sm btn-outline-danger ms-3"
          onClick={() => window.location.reload()}
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* Page heading */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">Dashboard Overview</h2>
          <p className="text-muted mb-0">
            Welcome to your publisher dashboard.
          </p>
        </div>

        <Link
          href="/dashboard/blogs/create"
          className="btn btn-warning fw-semibold px-4"
        >
          Create New Blog
        </Link>
      </div>

      {/* Statistics cards */}
      <div className="row g-3 mb-4">
        {stats.map((stat) => (
          <div className="col-12 col-sm-6 col-xl-3" key={stat.title}>
            <div className="card border-0 shadow-sm h-100">
              <div className="card-body p-4">
                <p className="text-muted mb-2">{stat.title}</p>

                <h2 className="fw-bold mb-2">{stat.value}</h2>

                <small className="text-muted">{stat.description}</small>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-4">
        {/* Recent blogs */}
        <div className="col-12 col-xl-7">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h5 className="fw-bold mb-0">Recent Blogs</h5>

                <Link
                  href="/dashboard/blogs"
                  className="text-decoration-none text-dark fw-semibold small"
                >
                  View All
                </Link>
              </div>

              {blogs.length === 0 ? (
                <div className="text-center py-4">
                  <h6 className="fw-semibold">No blogs yet</h6>
                  <p className="text-muted mb-3">
                    Create your first blog post to get started.
                  </p>

                  <Link
                    href="/dashboard/blogs/create"
                    className="btn btn-warning"
                  >
                    Create Blog
                  </Link>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table align-middle">
                    <thead>
                      <tr>
                        <th>Title</th>
                        <th>Status</th>
                        <th>Created</th>
                        <th>Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {blogs.slice(0, 5).map((blog) => (
                        <tr key={blog._id}>
                          <td className="fw-semibold">{blog.title}</td>

                          <td>
                            <span
                              className={`badge ${
                                blog.status === "published"
                                  ? "bg-success"
                                  : "bg-secondary"
                              }`}
                            >
                              {blog.status}
                            </span>
                          </td>

                          <td className="text-muted small">
                            {new Date(blog.createdAt).toLocaleDateString()}
                          </td>

                          <td>
                            <Link
                              href={`/dashboard/blogs/edit/${blog._id}`}
                              className="btn btn-sm btn-outline-dark"
                            >
                              Edit
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Recent notifications */}
        <div className="col-12 col-xl-5">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h5 className="fw-bold mb-0">Recent Notifications</h5>

                <Link
                  href="/dashboard/notifications"
                  className="text-decoration-none text-dark fw-semibold small"
                >
                  View All
                </Link>
              </div>

              {notifications.length === 0 ? (
                <div className="text-center py-4">
                  <h6 className="fw-semibold">No notifications yet</h6>
                  <p className="text-muted mb-0">
                    Likes and comments on your blogs will appear here.
                  </p>
                </div>
              ) : (
                <div className="d-flex flex-column gap-3">
                  {notifications.map((notification) => (
                    <div key={notification._id} className="border-bottom pb-3">
                      <div className="d-flex justify-content-between gap-2">
                        <span className="fw-semibold small">
                          {notification.type === "like"
                            ? "New Like"
                            : "New Comment"}
                        </span>

                        {!notification.isRead && (
                          <span className="badge bg-warning text-dark">
                            New
                          </span>
                        )}
                      </div>

                      <p className="text-muted small mb-1 mt-2">
                        {notification.message}
                      </p>

                      <small className="text-muted">
                        {new Date(notification.createdAt).toLocaleDateString()}
                      </small>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
