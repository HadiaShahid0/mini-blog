"use client";

import { useState, useEffect, Suspense } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

import Navbar from "../../_components/navbar";
import Footer from "../../_components/footer";
import Loading from "../../_components/loading";

// Safely read API responses, including empty or invalid JSON responses.
async function readResponse(response) {
  const text = await response.text();

  if (!text) return {};

  try {
    return JSON.parse(text);
  } catch {
    throw new Error("The server returned an invalid response.");
  }
}

export default function SingleBlogPage() {
  return (
    <Suspense fallback={<Loading message="Loading article..." />}>
      <SingleBlogContent />
    </Suspense>
  );
}

function SingleBlogContent() {
  const { id } = useParams();

  const [blog, setBlog] = useState(null);
  const [user, setUser] = useState(null);
  const [comments, setComments] = useState([]);

  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);

  const [commentText, setCommentText] = useState("");

  const [loading, setLoading] = useState(true);
  const [liking, setLiking] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deletingComment, setDeletingComment] = useState(null);

  const [error, setError] = useState("");
  const [commentError, setCommentError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch blog, profile, comments and like information.
  useEffect(() => {
    if (!id) return;

    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");

        const [
          blogResponse,
          profileResponse,
          commentsResponse,
          likesResponse,
        ] = await Promise.all([
          fetch(`/api/blogs/${id}`),
          fetch("/api/profile", {
            credentials: "include",
          }),
          fetch(`/api/blogs/${id}/comments`),
          fetch(`/api/blogs/${id}/like`, {
            credentials: "include",
          }),
        ]);

        const blogData = await readResponse(blogResponse);

        if (!blogResponse.ok) {
          throw new Error(blogData.message || "Blog not found.");
        }

        const fetchedBlog = blogData.blog || blogData;

        setBlog(fetchedBlog);

        // Get the user's profile.
        if (profileResponse.ok) {
          const profileData = await readResponse(profileResponse);
          setUser(profileData.user || profileData);
        } else {
          setUser(null);
        }

        // Get comments.
        if (commentsResponse.ok) {
          const commentsData = await readResponse(commentsResponse);
          setComments(commentsData.comments || []);
        } else {
          setComments([]);
        }

        // Get actual likes count and current reader's like status.
        if (likesResponse.ok) {
          const likesData = await readResponse(likesResponse);

          setLikesCount(Number(likesData.likesCount) || 0);
          setIsLiked(Boolean(likesData.isLiked));
        } else {
          // Fallback until the GET like API is implemented.
          setLikesCount(
            Number(fetchedBlog.likesCount || fetchedBlog.likes?.length) || 0
          );
          setIsLiked(false);
        }
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const canInteract = user?.role === "user";

  // Like or unlike a blog.
  const handleLike = async () => {
    if (!canInteract || liking) return;

    try {
      setLiking(true);
      setError("");

      const response = await fetch(`/api/blogs/${id}/like`, {
        method: isLiked ? "DELETE" : "POST",
        credentials: "include",
      });

      const data = await readResponse(response);

      if (!response.ok) {
        throw new Error(data.message || "Unable to update like.");
      }

      // Prefer the count returned by the backend.
      setIsLiked(
        typeof data.isLiked === "boolean" ? data.isLiked : !isLiked
      );

      if (typeof data.likesCount === "number") {
        setLikesCount(data.likesCount);
      } else {
        setLikesCount((previous) =>
          isLiked ? Math.max(0, previous - 1) : previous + 1
        );
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLiking(false);
    }
  };

  // Add a comment.
  const handleComment = async (e) => {
    e.preventDefault();

    if (!commentText.trim()) {
      setCommentError("Please enter a comment.");
      return;
    }

    try {
      setSubmitting(true);
      setCommentError("");
      setSuccess("");

      const response = await fetch(`/api/blogs/${id}/comments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          content: commentText.trim(),
        }),
      });

      const data = await readResponse(response);

      if (!response.ok) {
        throw new Error(data.message || "Failed to add comment.");
      }

      if (data.comment) {
        setComments((previous) => [...previous, data.comment]);
      } else {
        // Refetch comments if the API does not return the new comment.
        const commentsResponse = await fetch(`/api/blogs/${id}/comments`);

        if (commentsResponse.ok) {
          const commentsData = await readResponse(commentsResponse);
          setComments(commentsData.comments || []);
        }
      }

      setCommentText("");
      setCommentError("");
      setSuccess("Your comment was posted successfully.");
    } catch (err) {
      setCommentError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Delete a comment.
  const handleDeleteComment = async (commentId) => {
    if (!window.confirm("Are you sure you want to delete this comment?")) {
      return;
    }

    try {
      setDeletingComment(commentId);
      setCommentError("");
      setSuccess("");

      const response = await fetch(`/api/comments/${commentId}`, {
        method: "DELETE",
        credentials: "include",
      });

      const data = await readResponse(response);

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete comment.");
      }

      setComments((previous) =>
        previous.filter((comment) => comment._id !== commentId)
      );

      setSuccess("Comment deleted successfully.");
    } catch (err) {
      setCommentError(err.message);
    } finally {
      setDeletingComment(null);
    }
  };

  if (loading) {
    return <Loading message="Loading article..." />;
  }

  const currentUserId = String(user?._id || user?.id || "");

  return (
    <>
      <Navbar />

      <main style={{ backgroundColor: "#F8F8F8", minHeight: "75vh" }}>
        {!blog ? (
          <div className="container py-5 text-center">
            <div className="bg-white rounded-4 shadow-sm p-5">
              <h2 className="fw-bold mb-3">Blog Not Found</h2>

              <p className="text-secondary">
                {error || "The blog you are looking for does not exist."}
              </p>

              <Link
                href="/blogs"
                className="btn px-4 py-2 fw-semibold"
                style={{
                  backgroundColor: "#111111",
                  color: "#D4AF37",
                }}
              >
                Explore Blogs
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Modern Blog Header */}
            <section
              className="text-white py-5"
              style={{
                background:
                  "linear-gradient(135deg, #111111 0%, #242424 65%, #3A3018 100%)",
              }}
            >
              <div className="container py-4" style={{ maxWidth: "950px" }}>
                <Link
                  href="/blogs"
                  className="text-decoration-none fw-semibold"
                  style={{ color: "#D4AF37" }}
                >
                  ← Back to Blogs
                </Link>

                <div className="mt-5">
                  <span
                    className="badge rounded-pill px-3 py-2 mb-3"
                    style={{
                      backgroundColor: "rgba(212,175,55,0.15)",
                      color: "#D4AF37",
                      border: "1px solid rgba(212,175,55,0.35)",
                    }}
                  >
                    BLOG ARTICLE
                  </span>

                  <h1
                    className="display-4 fw-bold mb-4"
                    style={{ lineHeight: 1.2 }}
                  >
                    {blog.title}
                  </h1>

                  <div className="d-flex flex-wrap align-items-center gap-3 text-white-50">
                    <span>
                      By{" "}
                      <strong className="text-white">
                        {blog.author?.name || "Unknown Author"}
                      </strong>
                    </span>

                    {blog.createdAt && (
                      <>
                        <span className="d-none d-sm-inline">|</span>
                        <span>
                          {new Date(blog.createdAt).toLocaleDateString(
                            undefined,
                            {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            }
                          )}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* Article Content */}
            <section className="py-5">
              <div className="container" style={{ maxWidth: "950px" }}>
                <div
                  className="card border-0 rounded-4"
                  style={{
                    boxShadow: "0 10px 40px rgba(0,0,0,0.06)",
                  }}
                >
                  <div className="card-body p-4 p-md-5">
                    <div className="d-flex align-items-center gap-2 mb-4">
                      <div
                        style={{
                          width: "5px",
                          height: "27px",
                          backgroundColor: "#D4AF37",
                          borderRadius: "5px",
                        }}
                      />

                      <h4 className="fw-bold mb-0">Article Content</h4>
                    </div>

                    <div
                      className="fs-5 lh-lg"
                      style={{
                        color: "#444444",
                        whiteSpace: "pre-wrap",
                        overflowWrap: "anywhere",
                      }}
                    >
                      {blog.content}
                    </div>

                    {/* Author Card */}
                    <div
                      className="rounded-4 p-4 mt-5"
                      style={{
                        backgroundColor: "#FFF9E9",
                        border: "1px solid #F1E4BC",
                      }}
                    >
                      <small className="text-secondary">
                        ABOUT THE AUTHOR
                      </small>

                      <h5 className="fw-bold mt-2 mb-0">
                        {blog.author?.name || "Unknown Author"}
                      </h5>
                    </div>

                    {/* Like Counter */}
                    <div
                      className="d-flex flex-wrap align-items-center justify-content-between gap-3 mt-4 p-3 rounded-4"
                      style={{ backgroundColor: "#F8F8F8" }}
                    >
                      <div>
                        <h6 className="fw-bold mb-1">Enjoyed this article?</h6>
                        <small className="text-secondary">
                          Show your appreciation.
                        </small>
                      </div>

                      <div className="d-flex align-items-center gap-3">
                        {canInteract && (
                          <button
                            type="button"
                            onClick={handleLike}
                            disabled={liking}
                            className="btn rounded-pill px-4 py-2 fw-semibold"
                            style={{
                              backgroundColor: isLiked ? "#D4AF37" : "#111111",
                              color: isLiked ? "#111111" : "#FFFFFF",
                              border: "none",
                            }}
                          >
                            {liking
                              ? "Please wait..."
                              : isLiked
                                ? "♥ Liked"
                                : "♡ Like"}
                          </button>
                        )}

                        <span className="fw-semibold text-dark">
                          ♥ {likesCount}{" "}
                          {likesCount === 1 ? "Like" : "Likes"}
                        </span>
                      </div>
                    </div>

                    {error && (
                      <div className="alert alert-danger mt-3 mb-0">
                        {error}
                      </div>
                    )}

                    {/* Comments */}
                    <div className="mt-5">
                      <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-4">
                        <div>
                          <h3 className="fw-bold mb-1">Discussion</h3>
                          <p className="text-secondary mb-0">
                            Join the conversation.
                          </p>
                        </div>

                        <span
                          className="badge rounded-pill px-3 py-2"
                          style={{
                            backgroundColor: "#FFF4D2",
                            color: "#725B14",
                            fontSize: "14px",
                          }}
                        >
                          {comments.length}{" "}
                          {comments.length === 1 ? "Comment" : "Comments"}
                        </span>
                      </div>

                      {/* Comment Form */}
                      {canInteract ? (
                        <form
                          onSubmit={handleComment}
                          className="rounded-4 p-3 p-md-4 mb-4"
                          style={{
                            backgroundColor: "#FAFAFA",
                            border: "1px solid #EEEEEE",
                          }}
                        >
                          <label className="form-label fw-semibold">
                            Write a comment
                          </label>

                          <textarea
                            className="form-control rounded-3 mb-2"
                            rows="4"
                            placeholder="Share your thoughts..."
                            value={commentText}
                            onChange={(e) => {
                              setCommentText(e.target.value);
                              setCommentError("");
                              setSuccess("");
                            }}
                            maxLength={1000}
                            style={{
                              resize: "vertical",
                              borderColor: "#E2E2E2",
                            }}
                          />

                          <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                            <small
                              className={
                                commentText.length >= 950
                                  ? "text-danger"
                                  : "text-secondary"
                              }
                            >
                              {commentText.length}/1000 characters
                            </small>

                            <button
                              type="submit"
                              disabled={submitting || !commentText.trim()}
                              className="btn rounded-pill px-4 py-2 fw-semibold"
                              style={{
                                backgroundColor: "#D4AF37",
                                color: "#111111",
                                border: "none",
                              }}
                            >
                              {submitting ? "Posting..." : "Post Comment →"}
                            </button>
                          </div>

                          {commentError && (
                            <div className="alert alert-danger mt-3 mb-0">
                              {commentError}
                            </div>
                          )}

                          {success && (
                            <div className="alert alert-success mt-3 mb-0">
                              {success}
                            </div>
                          )}
                        </form>
                      ) : (
                        <div
                          className="rounded-4 p-4 mb-4"
                          style={{
                            backgroundColor: "#FFF9E9",
                            border: "1px solid #F1E4BC",
                          }}
                        >
                          <p className="mb-2 fw-semibold">
                            {user?.role === "publisher"
                              ? "Publishers cannot like or comment on blogs."
                              : "Want to join the discussion?"}
                          </p>

                          {!user && (
                            <p className="text-secondary mb-0">
                              Please{" "}
                              <Link
                                href="/login"
                                className="fw-bold text-dark"
                              >
                                log in
                              </Link>{" "}
                              as a reader to like and comment.
                            </p>
                          )}
                        </div>
                      )}

                      {/* Comments List */}
                      {comments.length === 0 ? (
                        <div className="text-center py-5">
                          <h5 className="fw-bold">No comments yet</h5>
                          <p className="text-secondary mb-0">
                            Be the first to share your thoughts.
                          </p>
                        </div>
                      ) : (
                        <div className="d-flex flex-column gap-3">
                          {comments.map((comment) => {
                            const commentUserId = String(
                              comment.user?._id || comment.user?.id || ""
                            );

                            const isOwnComment =
                              user?.role === "user" &&
                              currentUserId &&
                              commentUserId === currentUserId;

                            return (
                              <div
                                key={comment._id}
                                className="card border-0 rounded-4"
                                style={{
                                  backgroundColor: "#FAFAFA",
                                  border: "1px solid #EEEEEE",
                                }}
                              >
                                <div className="card-body p-3 p-md-4">
                                  <div className="d-flex justify-content-between align-items-start gap-3">
                                    <div className="d-flex align-items-center gap-3">
                                      <div
                                        className="rounded-circle d-flex align-items-center justify-content-center fw-bold"
                                        style={{
                                          width: "42px",
                                          height: "42px",
                                          minWidth: "42px",
                                          backgroundColor: "#FFF0C2",
                                          color: "#725B14",
                                        }}
                                      >
                                        {(
                                          comment.user?.name || "U"
                                        )
                                          .charAt(0)
                                          .toUpperCase()}
                                      </div>

                                      <div>
                                        <h6 className="fw-bold mb-1">
                                          {comment.user?.name || "User"}
                                        </h6>

                                        <small className="text-secondary">
                                          {comment.createdAt
                                            ? new Date(
                                                comment.createdAt
                                              ).toLocaleString()
                                            : ""}
                                        </small>
                                      </div>
                                    </div>

                                    {isOwnComment && (
                                      <button
                                        type="button"
                                        className="btn btn-sm btn-outline-danger rounded-pill"
                                        disabled={
                                          deletingComment === comment._id
                                        }
                                        onClick={() =>
                                          handleDeleteComment(comment._id)
                                        }
                                      >
                                        {deletingComment === comment._id
                                          ? "Deleting..."
                                          : "Delete"}
                                      </button>
                                    )}
                                  </div>

                                  <p
                                    className="mb-0 mt-3"
                                    style={{
                                      whiteSpace: "pre-wrap",
                                      overflowWrap: "anywhere",
                                      color: "#444444",
                                    }}
                                  >
                                    {comment.content}
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <div className="text-center mt-5">
                      <Link
                        href="/blogs"
                        className="btn rounded-pill px-4 py-2 fw-semibold"
                        style={{
                          backgroundColor: "#111111",
                          color: "#D4AF37",
                        }}
                      >
                        ← Back to All Blogs
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      <Footer />
    </>
  );
}