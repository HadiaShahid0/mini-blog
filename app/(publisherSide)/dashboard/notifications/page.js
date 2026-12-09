"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { io } from "socket.io-client";
import {
  FiBell,
  FiHeart,
  FiMessageCircle,
  FiCheck,
  FiCheckCircle,
  FiTrash2,
  FiRefreshCw,
  FiArrowLeft,
  FiInbox,
  FiClock,
} from "react-icons/fi";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processingId, setProcessingId] = useState(null);

  const fetchNotifications = useCallback(async () => {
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
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // Socket.IO real-time notifications
  useEffect(() => {
    const socket = io("http://localhost:4001", {
      withCredentials: true,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socket.on("connect", () => {
      console.log("Notifications connected:", socket.id);
    });

    socket.on("new-notification", (notification) => {
      setNotifications((previous) => {
        const exists = previous.some(
          (item) => item._id === notification._id
        );

        if (exists) return previous;

        return [notification, ...previous];
      });

      setUnreadCount((previous) => previous + 1);
    });

    socket.on("connect_error", (error) => {
      console.error("Socket connection error:", error.message);
    });

    return () => socket.disconnect();
  }, []);

  // Mark all notifications as read
  const handleMarkAllAsRead = async () => {
    try {
      setProcessingId("all");

      const response = await fetch("/api/notifications/read-all", {
        method: "PATCH",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to update notifications."
        );
      }

      setNotifications((previous) =>
        previous.map((notification) => ({
          ...notification,
          isRead: true,
        }))
      );

      setUnreadCount(0);
    } catch (error) {
      alert(error.message || "Something went wrong.");
    } finally {
      setProcessingId(null);
    }
  };

  // Mark individual notification as read
  const handleMarkAsRead = async (id) => {
    try {
      setProcessingId(id);

      const notification = notifications.find(
        (item) => item._id === id
      );

      const response = await fetch(`/api/notifications/${id}`, {
        method: "PATCH",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update notification.");
      }

      setNotifications((previous) =>
        previous.map((item) =>
          item._id === id ? { ...item, isRead: true } : item
        )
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

  // Delete notification
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this notification?"
    );

    if (!confirmed) return;

    try {
      setProcessingId(id);

      const notification = notifications.find(
        (item) => item._id === id
      );

      const response = await fetch(`/api/notifications/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete notification.");
      }

      setNotifications((previous) =>
        previous.filter((item) => item._id !== id)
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
    <div className="container-fluid px-0">

      {/* Page Heading */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <div className="d-flex align-items-center gap-2 mb-2">
            <div
              className="d-flex align-items-center justify-content-center rounded-3"
              style={{
                width: "45px",
                height: "45px",
                backgroundColor: "#FFF4D2",
                color: "#B8860B",
              }}
            >
              <FiBell size={22} />
            </div>

            <h2 className="fw-bold mb-0">Notifications</h2>
          </div>

          <p className="text-muted mb-0">
            Stay updated with activity on your blogs.
          </p>
        </div>

        <Link
          href="/dashboard"
          className="btn btn-outline-dark d-inline-flex align-items-center gap-2"
        >
          <FiArrowLeft />
          Back to Dashboard
        </Link>
      </div>

      {/* Statistics */}
      <div className="row g-3 mb-4">

        <div className="col-12 col-sm-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <p className="text-muted small fw-semibold mb-2">
                    TOTAL NOTIFICATIONS
                  </p>

                  <h2 className="fw-bold mb-0">
                    {notifications.length}
                  </h2>
                </div>

                <div
                  className="rounded-3 d-flex align-items-center justify-content-center"
                  style={{
                    width: "52px",
                    height: "52px",
                    backgroundColor: "#FFF4D2",
                    color: "#B8860B",
                  }}
                >
                  <FiInbox size={25} />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <p className="text-muted small fw-semibold mb-2">
                    UNREAD NOTIFICATIONS
                  </p>

                  <h2 className="fw-bold mb-0" style={{ color: "#D4AF37" }}>
                    {unreadCount}
                  </h2>
                </div>

                <div
                  className="rounded-3 d-flex align-items-center justify-content-center"
                  style={{
                    width: "52px",
                    height: "52px",
                    backgroundColor: "#FFF4D2",
                    color: "#B8860B",
                  }}
                >
                  <FiClock size={25} />
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Notifications Card */}
      <div className="card border-0 shadow-sm">
        <div className="card-body p-3 p-md-4">

          {/* Card Header */}
          <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 mb-4">

            <div>
              <div className="d-flex align-items-center gap-2">
                <h5 className="fw-bold mb-0">
                  All Notifications
                </h5>

                <span className="badge rounded-pill text-dark bg-warning">
                  {notifications.length}
                </span>
              </div>

              <small className="text-muted">
                Manage your blog activity notifications.
              </small>
            </div>

            <div className="d-flex flex-wrap gap-2">

              {unreadCount > 0 && (
                <button
                  type="button"
                  className="btn btn-sm btn-outline-success d-flex align-items-center gap-2"
                  onClick={handleMarkAllAsRead}
                  disabled={processingId !== null || loading}
                >
                  <FiCheckCircle />

                  {processingId === "all"
                    ? "Updating..."
                    : "Mark All as Read"}
                </button>
              )}

              <button
                type="button"
                className="btn btn-sm btn-outline-dark d-flex align-items-center gap-2"
                onClick={fetchNotifications}
                disabled={loading || processingId !== null}
              >
                <FiRefreshCw />

                Refresh
              </button>

            </div>
          </div>

          <hr className="text-muted opacity-25" />

          {/* Loading */}
          {loading && (
            <div className="text-center py-5">
              <div
                className="spinner-border"
                style={{ color: "#D4AF37" }}
                role="status"
              />

              <p className="text-muted mt-3 mb-0">
                Loading notifications...
              </p>
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="alert alert-danger d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2">
              <span>{error}</span>

              <button
                type="button"
                className="btn btn-sm btn-outline-danger"
                onClick={fetchNotifications}
              >
                Try Again
              </button>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && notifications.length === 0 && (
            <div className="text-center py-5">

              <div
                className="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
                style={{
                  width: "85px",
                  height: "85px",
                  backgroundColor: "#FFF4D2",
                  color: "#B8860B",
                }}
              >
                <FiBell size={35} />
              </div>

              <h5 className="fw-bold mb-2">
                No Notifications Yet
              </h5>

              <p className="text-muted mb-0">
                When readers like or comment on your blogs,
                their activity will appear here.
              </p>

            </div>
          )}

          {/* Notifications List */}
          {!loading && !error && notifications.length > 0 && (
            <div className="d-flex flex-column gap-3">

              {notifications.map((notification) => (

                <div
                  key={notification._id}
                  className="rounded-3 p-3"
                  style={{
                    border: notification.isRead
                      ? "1px solid #E9ECEF"
                      : "1px solid #E8D18A",
                    backgroundColor: notification.isRead
                      ? "#FFFFFF"
                      : "#FFFDF5",
                  }}
                >

                  <div className="d-flex flex-column flex-md-row justify-content-between gap-3">

                    {/* Notification Information */}
                    <div className="d-flex gap-3 flex-grow-1">

                      <div
                        className="rounded-circle flex-shrink-0 d-flex align-items-center justify-content-center"
                        style={{
                          width: "42px",
                          height: "42px",
                          backgroundColor:
                            notification.type === "like"
                              ? "#FCE8E8"
                              : "#E8F1FF",
                          color:
                            notification.type === "like"
                              ? "#DC3545"
                              : "#0D6EFD",
                        }}
                      >
                        {notification.type === "like" ? (
                          <FiHeart size={19} />
                        ) : (
                          <FiMessageCircle size={19} />
                        )}
                      </div>

                      <div className="flex-grow-1">

                        <div className="d-flex flex-wrap align-items-center gap-2 mb-2">

                          <span
                            className={`badge ${
                              notification.type === "like"
                                ? "bg-danger"
                                : "bg-primary"
                            }`}
                          >
                            {notification.type === "like"
                              ? "Like"
                              : "Comment"}
                          </span>

                          {!notification.isRead && (
                            <span
                              className="badge text-dark"
                              style={{ backgroundColor: "#FFE69C" }}
                            >
                              New
                            </span>
                          )}

                        </div>

                        <p className="fw-semibold mb-2">
                          {notification.message}
                        </p>

                        <p className="small text-muted mb-2">
                          <span className="fw-semibold">Blog:</span>{" "}
                          {notification.blog?.title || "Blog unavailable"}
                        </p>

                        <small className="text-muted d-flex align-items-center gap-1">
                          <FiClock size={13} />

                          {new Date(
                            notification.createdAt
                          ).toLocaleString()}
                        </small>

                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="d-flex flex-wrap align-items-center gap-2 align-self-md-center">

                      {!notification.isRead && (
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-success d-flex align-items-center gap-1"
                          disabled={processingId !== null}
                          onClick={() =>
                            handleMarkAsRead(notification._id)
                          }
                        >
                          <FiCheck />

                          Mark Read
                        </button>
                      )}

                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger d-flex align-items-center gap-1"
                        disabled={processingId !== null}
                        onClick={() =>
                          handleDelete(notification._id)
                        }
                      >
                        <FiTrash2 />

                        {processingId === notification._id
                          ? "Deleting..."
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