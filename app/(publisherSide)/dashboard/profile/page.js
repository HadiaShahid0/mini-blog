"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function ProfilePage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
  });

  const [role, setRole] = useState("");
  const [createdAt, setCreatedAt] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch("/api/profile");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load profile.");
        }

        setFormData({
          name: data.user.name || "",
          email: data.user.email || "",
        });

        setRole(data.user.role || "");
        setCreatedAt(data.user.createdAt || "");
      } catch (error) {
        setError(error.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  // Handle input changes
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Update profile
  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!formData.name.trim() || !formData.email.trim()) {
      setError("Name and email are required.");
      return;
    }

    try {
      setSaving(true);

      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update profile.");
      }

      setFormData({
        name: data.user.name,
        email: data.user.email,
      });

      setSuccess("Your profile has been updated successfully.");
    } catch (error) {
      setError(error.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div
          className="spinner-border text-warning"
          role="status"
          aria-label="Loading profile"
        />
        <p className="text-muted mt-3">Loading your profile...</p>
      </div>
    );
  }

  if (error && !formData.email) {
    return (
      <div>
        <div className="alert alert-danger">{error}</div>

        <Link href="/dashboard" className="btn btn-outline-dark">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div>
      {/* Page heading */}
      <div className="mb-4">
        <h2 className="fw-bold mb-1">My Profile</h2>
        <p className="text-muted mb-0">
          View and manage your account information.
        </p>
      </div>

      <div className="row g-4">
        {/* Profile information */}
        <div className="col-12 col-lg-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body text-center p-4">
              <div
                className="rounded-circle bg-warning text-dark d-flex align-items-center justify-content-center mx-auto mb-3 fw-bold"
                style={{
                  width: "90px",
                  height: "90px",
                  fontSize: "32px",
                }}
              >
                {formData.name.charAt(0).toUpperCase()}
              </div>

              <h5 className="fw-bold mb-1">{formData.name}</h5>

              <p className="text-muted mb-3">{formData.email}</p>

              <span className="badge bg-warning text-dark px-3 py-2">
                {role}
              </span>

              <hr className="my-4" />

              <div className="text-start">
                <p className="text-muted small mb-1">
                  Account Type
                </p>

                <p className="fw-semibold mb-3">
                  {role === "publisher" ? "Publisher" : "Reader"}
                </p>

                <p className="text-muted small mb-1">
                  Member Since
                </p>

                <p className="fw-semibold mb-0">
                  {createdAt
                    ? new Date(createdAt).toLocaleDateString()
                    : "Not available"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Edit profile form */}
        <div className="col-12 col-lg-8">
          <div className="card border-0 shadow-sm">
            <div className="card-body p-4 p-md-5">
              <h5 className="fw-bold mb-4">Edit Profile</h5>

              {error && (
                <div className="alert alert-danger">
                  {error}
                </div>
              )}

              {success && (
                <div className="alert alert-success">
                  {success}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label
                    htmlFor="name"
                    className="form-label fw-semibold"
                  >
                    Full Name
                  </label>

                  <input
                    type="text"
                    id="name"
                    name="name"
                    className="form-control"
                    placeholder="Enter your name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="mb-4">
                  <label
                    htmlFor="email"
                    className="form-label fw-semibold"
                  >
                    Email Address
                  </label>

                  <input
                    type="email"
                    id="email"
                    name="email"
                    className="form-control"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="alert alert-warning small">
                  Your account role cannot be changed from this page.
                </div>

                <button
                  type="submit"
                  className="btn btn-warning fw-semibold px-4"
                  disabled={saving}
                >
                  {saving ? "Saving Changes..." : "Update Profile"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}