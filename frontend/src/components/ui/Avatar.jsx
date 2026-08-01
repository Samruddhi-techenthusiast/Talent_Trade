const sizes = { sm: "h-8 w-8 text-xs", md: "h-10 w-10 text-sm", lg: "h-14 w-14 text-lg", xl: "h-20 w-20 text-2xl" };

// A small rotating set of on-brand tints so avatars feel part of the same
// family instead of the default Tailwind rainbow.
const colors = [
  "bg-primary-100 text-primary-700",
  "bg-ember-100 text-ember-700",
  "bg-teal-100 text-teal-700",
  "bg-primary-200 text-primary-800",
  "bg-ember-200 text-ember-800",
  "bg-teal-200 text-teal-800",
];

function getInitials(n = "") {
  return n.split(" ").slice(0, 2).map((x) => x[0]).join("").toUpperCase();
}
function getColor(n = "") {
  let h = 0;
  for (let i = 0; i < n.length; i++) h = n.charCodeAt(i) + ((h << 5) - h);
  return colors[Math.abs(h) % colors.length];
}

export default function Avatar({ name = "", src, size = "md", className = "" }) {
  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={`rounded-full object-cover ring-2 ring-white ${sizes[size]} ${className}`}
      />
    );
  }
  return (
    <div
      className={`flex flex-shrink-0 items-center justify-center rounded-full font-semibold ${sizes[size]} ${getColor(
        name
      )} ${className}`}
    >
      {getInitials(name) || "?"}
    </div>
  );
}
