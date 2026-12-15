type LogoLoaderProps = {
  /** Text under the logo, also read out by screen readers. */
  label?: string;
  size?: "sm" | "md" | "lg";
  /** Lay the label beside the logo instead of under it (for small inline spots). */
  inline?: boolean;
  className?: string;
};

/**
 * The site's loading indicator: the Ascendera emblem. The "A" rises into view, its flame lights and flickers, and a
 * warm light keeps sweeping up through the "A" while loading goes on. Styles live in src/styles/logo-loader.css.
 */
export function LogoLoader({ label = "Loading…", size = "md", inline = false, className = "" }: LogoLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex items-center justify-center ${inline ? "flex-row gap-3" : "flex-col gap-3"} ${className}`}
    >
      <span className={`logo-loader logo-loader--${size}`} aria-hidden="true">
        <span className="logo-loader__emblem">
          <img className="logo-loader__a" src="/images/brand/ascendera-emblem-a.png" alt="" width={187} height={260} decoding="async" />
          <span className="logo-loader__sheen" />
          <img className="logo-loader__flame" src="/images/brand/ascendera-emblem-flame.png" alt="" width={187} height={260} decoding="async" />
        </span>
      </span>
      {label ? <span className="text-sm text-slate-500">{label}</span> : null}
    </div>
  );
}

export default LogoLoader;
