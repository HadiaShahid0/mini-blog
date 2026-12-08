"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { io } from "socket.io-client";
export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processingId, setProcessingId] = useState(null);

  useEffect(() => {
    const socket = io("http://localhost:4001", {
      withCredentials: true,
    });

    socket.on("connect", () => {
      console.log("Notification page conencted to server");
    });

    socket.on("new-notification", (notification) => {
      console.log("New notification received:", notification);

      setNotifications((prev) => [notification, ...prev]);

      setUnreadCount((prev) => prev + 1);
    });

    socket.on("connect_error", (error) => {
      console.error("Notifications socket error:", error.message);
    });

    return () => socket.disconnect();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/notifications");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load notifications.");
      }

      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch (error) {
      setError(error.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  // Mark notification as read
  const handleMarkAsRead = async (id) => {
    try {
      setProcessingId(id);

      const response = await fetch(`/api/notifications/${id}`, {
        method: "PATCH",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update notification.");
      }

      setNotifications((previous) =>
        previous.map((notification) =>
          notification._id === id
            ? { ...notification, isRead: true }
            : notification,
        ),
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch (error) {
      alert(error.message || "Something went wrong.");
    } finally {
      setProcessingId(null);
    }
  };

  // Delete notification
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this notification?",
    );

    if (!confirmed) return;

    try {
      setProcessingId(id);

      const notification = notifications.find((item) => item._id === id);

      const response = await fetch(`/api/notifications/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete notification.");
      }

      setNotifications((previous) =>
        previous.filter((item) => item._id !== id),
      );

      if (notification && !notification.isRead) {
        setUnreadCount((previous) => Math.max(0, previous - 1));
      }
    } catch (error) {
      alert(error.message || "Something went wrong.");
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div>
      {/* Heading */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">Notifications</h2>
          <p className="text-muted mb-0">
            Stay updated with activity on your blogs.
          </p>
        </div>

        <Link href="/dashboard" className="btn btn-outline-dark">
          Back to Dashboard
        </Link>
      </div>

      {/* Statistics */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-6">
          <div className="card border-0 shadow-sm">
            <div className="card-body p-4">
              <p className="text-muted mb-1">Total Notifications</p>
              <h3 className="fw-bold mb-0">{notifications.length}</h3>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-6">
          <div className="card border-0 shadow-sm">
            <div className="card-body p-4">
              <p className="text-muted mb-1">Unread Notifications</p>
              <h3 className="fw-bold text-warning mb-0">{unreadCount}</h3>
            </div>
          </div>
        </div>
      </div>

      {/* Notifications list */}
      <div className="card border-0 shadow-sm">
        <div className="card-body p-3 p-md-4">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h5 className="fw-bold mb-0">All Notifications</h5>

            <button
              type="button"
              className="btn btn-sm btn-outline-dark"
              onClick={fetchNotifications}
              disabled={loading}
            >
              Refresh
            </button>
          </div>

          {loading && (
            <div className="text-center py-5">
              <div
                className="spinner-border text-warning"
                role="status"
                aria-label="Loading notifications"
              />
              <p className="text-muted mt-3">Loading notifications...</p>
            </div>
          )}

          {!loading && error && (
            <div className="alert alert-danger">
              {error}

              <button
                type="button"
                className="btn btn-sm btn-outline-danger ms-3"
                onClick={fetchNotifications}
              >
                Try Again
              </button>
            </div>
          )}

          {!loading && !error && notifications.length === 0 && (
            <div className="text-center py-5">
              <h5 className="fw-semibold">No notifications yet</h5>

              <p className="text-muted mb-0">
                When readers like or comment on your blogs, their activity will
                appear here.
              </p>
            </div>
          )}

          {!loading && !error && notifications.length > 0 && (
            <div className="d-flex flex-column gap-3">
              {notifications.map((notification) => (
                <div
                  key={notification._id}
                  className={`border rounded p-3 ${
                    notification.isRead ? "bg-white" : "bg-light"
                  }`}
                >
                  <div className="d-flex flex-column flex-md-row justify-content-between gap-3">
                    <div className="flex-grow-1">
                      <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                        <span
                          className={`badge ${
                            notification.type === "like"
                              ? "bg-danger"
                              : "bg-primary"
                          }`}
                        >
                          {notification.type === "like" ? "Like" : "Comment"}
                        </span>

                        {!notification.isRead && (
                          <span className="badge bg-warning text-dark">
                            Unread
                          </span>
                        )}
                      </div>

                      <p className="fw-semibold mb-1">{notification.message}</p>

                      <p className="text-muted small mb-1">
                        Blog: {notification.blog?.title || "Blog unavailable"}
                      </p>

                      <small className="text-muted">
                        {new Date(notification.createdAt).toLocaleString()}
                      </small>
                    </div>

                    <div className="d-flex flex-wrap align-items-center gap-2">
                      {!notification.isRead && (
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-success"
                          disabled={processingId === notification._id}
                          onClick={() => handleMarkAsRead(notification._id)}
                        >
                          Mark as Read
                        </button>
                      )}

                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        disabled={processingId === notification._id}
                        onClick={() => handleDelete(notification._id)}
                      >
                        {processingId === notification._id
                          ? "Processing..."
                          : "Delete"}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
