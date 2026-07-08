export default function Card({ children, className="", padding=true, hover=false }) {
  return (
    <div className={`rounded-xl border border-border bg-white shadow-sm ${padding?"p-5":""} ${hover?"transition-shadow hover:shadow-md":""} ${className}`}>
      {children}
    </div>
  );
}
