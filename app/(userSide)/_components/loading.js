export default function Loading({ message = "Loading..." }) {
  return (
    <div className="container py-5 text-center">
      <div
        className="spinner-border"
        style={{ color: "#D4AF37" }}
        role="status"
      >
        <span className="visually-hidden">Loading...</span>
      </div>

      <p className="text-secondary mt-3">{message}</p>
    </div>
  );
}