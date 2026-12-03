import Navbar from "../_components/navbar";
import Footer from "../_components/footer";
export default function ContactPage() {
  return (
    <>
    <Navbar/>
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-7">
          <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
            <div
              className="text-center p-4"
              style={{ backgroundColor: "#111111" }}
            >
              <span
                className="badge rounded-pill px-3 py-2 mb-3"
                style={{
                  backgroundColor: "#D4AF37",
                  color: "#111111",
                }}
              >
                GET IN TOUCH
              </span>

              <h2 className="fw-bold text-white mb-2">Contact Us</h2>

              <p className="text-white-50 mb-0">
                Have a question or suggestion? We'd love to hear from you.
              </p>
            </div>

            <div className="card-body p-4 p-md-5">
              <form>
                <div className="mb-3">
                  <label className="form-label fw-semibold">Name</label>
                  <input
                    type="text"
                    className="form-control py-2"
                    placeholder="Enter your name"
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">Email</label>
                  <input
                    type="email"
                    className="form-control py-2"
                    placeholder="Enter your email"
                    required
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label fw-semibold">Message</label>
                  <textarea
                    className="form-control"
                    placeholder="Write your message here..."
                    rows="5"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn w-100 py-2 fw-semibold"
                  style={{
                    backgroundColor: "#D4AF37",
                    color: "#111111",
                  }}
                >
                  Send Message
                </button>
              </form>

              <p className="text-secondary small text-center mt-3 mb-0">
                We appreciate your feedback and suggestions.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
    <Footer/>
    </>
  );
}