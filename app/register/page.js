export default function RegisterPage() {
  return (
    <div className="container py-5">
      <div className="card shadow-sm mx-auto" style={{ maxWidth: "450px" }}>
        <div className="card-body p-4">
          <h2 className="text-center mb-4">Create Account</h2>

          <form>
            <div className="mb-3">
              <label className="form-label">Name</label>
              <input
                type="text"
                className="form-control"
                placeholder="Enter your name"
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Email</label>
              <input
                type="email"
                className="form-control"
                placeholder="Enter your email"
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-control"
                placeholder="Create a password"
              />
            </div>

            <button className="btn btn-primary w-100">
              Register
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}