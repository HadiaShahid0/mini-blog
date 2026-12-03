import Link from "next/link";

export default function BlogCard({ blog }) {
  return (
    <div className="col-sm-6 col-lg-4">
      <div className="card border-0 shadow-sm rounded-4 h-100 overflow-hidden">
        <div
          className="d-flex align-items-center justify-content-center"
          style={{
            height: "150px",
            backgroundColor: "#111111",
          }}
        >
          <span
            className="fw-bold"
            style={{ color: "#D4AF37", fontSize: "45px" }}
          >
            M.
          </span>
        </div>

        <div className="card-body p-4 d-flex flex-column">
          <span
            className="badge rounded-pill align-self-start mb-3 px-3 py-2"
            style={{
              backgroundColor: "#FFF4D2",
              color: "#8A6810",
            }}
          >
            Article
          </span>

          <h5 className="card-title fw-bold">{blog.title}</h5>

          <p className="card-text text-secondary">
            {blog.content?.length > 120
              ? blog.content.substring(0, 120) + "..."
              : blog.content}
          </p>

          <div className="mt-auto">
            <hr />

            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <small className="text-secondary d-block">Written by</small>

                <span className="fw-semibold small">
                  {blog.author?.name || "Unknown Author"}
                </span>
              </div>

              <span
                className="rounded-circle d-flex align-items-center justify-content-center fw-bold"
                style={{
                  width: "38px",
                  height: "38px",
                  backgroundColor: "#FFF4D2",
                  color: "#8A6810",
                }}
              >
                {blog.author?.name?.charAt(0)?.toUpperCase() || "U"}
              </span>
            </div>

            <Link
              href={`/blogs/${blog._id}`}
              className="btn w-100 fw-semibold"
              style={{
                backgroundColor: "#111111",
                color: "#D4AF37",
              }}
            >
              Read Article →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
