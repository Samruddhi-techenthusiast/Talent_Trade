const sizes = { sm:"h-8 w-8 text-xs", md:"h-10 w-10 text-sm", lg:"h-14 w-14 text-lg", xl:"h-20 w-20 text-2xl" };
const colors = ["bg-blue-100 text-blue-700","bg-purple-100 text-purple-700","bg-green-100 text-green-700","bg-amber-100 text-amber-700","bg-red-100 text-red-700","bg-indigo-100 text-indigo-700"];
function getInitials(n=""){ return n.split(" ").slice(0,2).map(x=>x[0]).join("").toUpperCase(); }
function getColor(n=""){ let h=0; for(let i=0;i<n.length;i++) h=n.charCodeAt(i)+((h<<5)-h); return colors[Math.abs(h)%colors.length]; }
export default function Avatar({ name="", src, size="md", className="" }) {
  if (src) return <img src={src} alt={name} className={`rounded-full object-cover ${sizes[size]} ${className}`} />;
  return <div className={`flex flex-shrink-0 items-center justify-center rounded-full font-semibold ${sizes[size]} ${getColor(name)} ${className}`}>{getInitials(name)||"?"}</div>;
}
