// Placeholder logo. To use your real logo:
//   1. Put the file in /public (example: public/logo.png)
//   2. Replace the <span> below with:  <img src="/logo.png" alt="Company logo" className="h-9 w-auto" />
// The logo changes everywhere (home, login, register, sidebar) from this one file.
export default function Logo({ light = false, className = '' }) {
  return (
    <span
      className={`inline-flex h-9 items-center rounded-lg border-2 border-dashed px-3 text-sm font-extrabold ${
        light ? 'border-white/50 text-white' : 'border-navy-600/50 text-navy-800'
      } ${className}`}
    >
      Logo
    </span>
  );
}
