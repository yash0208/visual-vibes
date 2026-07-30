import { VIEWS, type ViewId } from "../lib/views";
import { palette } from "../lib/theme";

interface Props {
  value: ViewId;
  onChange: (id: ViewId) => void;
}

// Top-center segmented control for switching C4 views. Each button carries the
// view's description as a tooltip; picking a view resets the layout direction to
// that view's default (App handles the direction reset).
export default function ViewSwitcher({ value, onChange }: Props) {
  return (
    <div
      role="tablist"
      aria-label="Architecture view"
      style={{
        display: "inline-flex",
        gap: 2,
        padding: 3,
        borderRadius: 10,
        background: palette.surface,
        border: `1px solid ${palette.border}`,
        boxShadow: "0 1px 4px rgba(15,23,42,0.08)",
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      }}
    >
      {VIEWS.map((v) => {
        const active = v.id === value;
        return (
          <button
            key={v.id}
            role="tab"
            aria-selected={active}
            title={v.description}
            onClick={() => onChange(v.id)}
            style={{
              appearance: "none",
              border: "none",
              cursor: "pointer",
              padding: "6px 14px",
              borderRadius: 8,
              fontSize: 12.5,
              fontWeight: active ? 700 : 500,
              color: active ? "#FFFFFF" : palette.textMuted,
              background: active ? palette.accent : "transparent",
              transition: "background 120ms ease, color 120ms ease",
            }}
          >
            {v.label}
          </button>
        );
      })}
    </div>
  );
}
