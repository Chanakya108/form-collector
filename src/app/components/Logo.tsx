// The Xavi AI Tech mark + wordmark from the design.

export function Mark({ size = 40, dark = true }: { size?: number; dark?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <rect width="40" height="40" rx="11" fill={dark ? "#0F1115" : "#FFFFFF"} />
      <path d="M12 12 L28 28" stroke={dark ? "#D6F84C" : "#2E3BF0"} strokeWidth="3.4" strokeLinecap="round" />
      <path d="M28 12 L22.4 17.6 M17.6 22.4 L12 28" stroke={dark ? "#FFFFFF" : "#0F1115"} strokeWidth="3.4" strokeLinecap="round" />
      <circle cx="20" cy="20" r="1.9" fill={dark ? "#FFFFFF" : "#0F1115"} />
    </svg>
  );
}

export function Wordmark() {
  return (
    <span className="logo-word">
      xavi<span>ai tech</span>
    </span>
  );
}
