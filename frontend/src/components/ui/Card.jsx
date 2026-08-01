export default function Card({ children, className = "", padding = true, hover = false, onClick }) {
  return (
    <div
      onClick={onClick}
      className={`rounded-2xl border border-border bg-card shadow-card
        ${padding ? "p-5" : ""}
        ${hover ? "transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover hover:border-primary-200" : ""}
        ${className}`}
    >
      {children}
    </div>
  );
}
