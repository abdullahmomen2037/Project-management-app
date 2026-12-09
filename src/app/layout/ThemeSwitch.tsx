import { useTheme } from "../providers/ThemeProvider";
import type { ColourMode } from "../providers/ThemeProvider";

const ORDER: ColourMode[] = ["light", "dark", "auto"];
const LABEL: Record<ColourMode, string> = { light: "Light", dark: "Dark", auto: "Auto" };

export function ThemeSwitch({ className }: { className?: string }) {
  const { mode, setMode } = useTheme();
  return (
    <div className={`ds-theme-switch${className ? ` ${className}` : ""}`} role="group" aria-label="Colour mode">
      {ORDER.map((option, index) => (
        <span key={option}>
          {index > 0 ? " " : null}
          <button
            className={mode === option ? "ds-active" : undefined}
            aria-label={LABEL[option]}
            aria-pressed={mode === option}
            style={{ background: "none", border: 0, padding: 0, color: "inherit", display: "inline-flex" }}
            onClick={() => setMode(option)}
          >
            <ThemeIcon mode={option} />
          </button>
        </span>
      ))}
    </div>
  );
}

function ThemeIcon({ mode }: { mode: ColourMode }) {
  const common = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.75 } as const;
  if (mode === "light") {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" />
      </svg>
    );
  }
  if (mode === "dark") {
    return <svg {...common}><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" /></svg>;
  }
  return <svg {...common}><circle cx="12" cy="12" r="8" /><path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor" /></svg>;
}
