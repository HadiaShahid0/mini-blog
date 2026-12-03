"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role:"user"
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleRoleChange = (role) => {
    setFormData({
      ...formData,
      role,
    });
  }

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const responseText = await response.text();

      let data;

      try {
        data = JSON.parse(responseText);
      } catch {
        throw new Error(
          `Invalid server response. Status: ${response.status}. Check terminal for errors.`
        );
      }

      if (!response.ok) {
        throw new Error(data.message || "Registration failed");
      }

      router.push("/login");
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="container-fluid py-5"
      style={{ backgroundColor: "#F8F8F8", minHeight: "85vh" }}
    >
      <div className="row justify-content-center mx-0">
        <div className="col-md-8 col-lg-6 col-xl-5">
          <div className="card border-0 shadow rounded-4 overflow-hidden">
            {/* Header */}
            <div
              className="text-center px-4 py-4"
              style={{ backgroundColor: "#111111" }}
            >
              <h2 className="fw-bold text-white mb-2">
                Create Your <span style={{ color: "#D4AF37" }}>Account</span>
              </h2>

              <p className="text-white-50 mb-0">
                Join MiniBlog and become part of our community.
              </p>
            </div>

            <div className="card-body p-4 p-md-5">
              {/* Error */}
              {error && (
                <div className="alert alert-danger rounded-3" role="alert">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                {/* Account Type */}
                <div className="mb-4">
                  <label className="form-label fw-semibold mb-3">
                    Choose Account Type
                  </label>

                  <div className="row g-3">
                    {/* User Option */}
                    <div className="col-6">
                      <button
                        type="button"
                        onClick={() => handleRoleChange("user")}
                        className="w-100 p-3 rounded-3 text-start h-100"
                        style={{
                          border:
                            formData.role === "user"
                              ? "2px solid #D4AF37"
                              : "1px solid #DEE2E6",
                          backgroundColor:
                            formData.role === "user" ? "#FFF9E9" : "#FFFFFF",
                          color: "#111111",
                        }}
                      >
                        <div className="fw-bold mb-2">Reader</div>

                        <div className="small text-secondary">
                          Explore blogs, read stories, like and comment.
                        </div>

                        <div className="mt-3 small fw-semibold">
                          {formData.role === "user"
                            ? "Selected"
                            : "Select account"}
                        </div>
                      </button>
                    </div>

                    {/* Publisher Option */}
                    <div className="col-6">
                      <button
                        type="button"
                        onClick={() => handleRoleChange("publisher")}
                        className="w-100 p-3 rounded-3 text-start h-100"
                        style={{
                          border:
                            formData.role === "publisher"
                              ? "2px solid #D4AF37"
                              : "1px solid #DEE2E6",
                          backgroundColor:
                            formData.role === "publisher"
                              ? "#FFF9E9"
                              : "#FFFFFF",
                          color: "#111111",
                        }}
                      >
                        <div className="fw-bold mb-2">Publisher</div>

                        <div className="small text-secondary">
                          Create, publish, and manage your own blogs.
                        </div>

                        <div className="mt-3 small fw-semibold">
                          {formData.role === "publisher"
                            ? "Selected"
                            : "Select account"}
                        </div>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Name */}
                <div className="mb-3">
                  <label className="form-label fw-semibold">Full Name</label>

                  <input
                    type="text"
                    name="name"
                    className="form-control py-2"
                    placeholder="Enter your full name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                {/* Email */}
                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Email Address
                  </label>

                  <input
                    type="email"
                    name="email"
                    className="form-control py-2"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                {/* Password */}
                <div className="mb-4">
                  <label className="form-label fw-semibold">Password</label>

                  <input
                    type="password"
                    name="password"
                    className="form-control py-2"
                    placeholder="Create a password"
                    value={formData.password}
                    onChange={handleChange}
                    minLength={6}
                    required
                  />

                  <small className="text-secondary">
                    Password must contain at least 6 characters.
                  </small>
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  className="btn w-100 py-2 fw-semibold rounded-3"
                  style={{
                    backgroundColor: "#D4AF37",
                    color: "#111111",
                  }}
                  disabled={loading}
                >
                  {loading ? "Creating Account..." : "Create Account"}
                </button>
              </form>

              {/* Login Link */}
              <p className="text-center mt-4 mb-0 text-secondary">
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="fw-semibold text-decoration-none"
                  style={{ color: "#B18B16" }}
                >
                  Login
                </Link>
              </p>
            </div>
          </div>

          <p className="text-center text-secondary small mt-4">
            By creating an account, you agree to use MiniBlog responsibly.
          </p>
        </div>
      </div>
    </div>
  );
}