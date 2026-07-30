import { useState } from "react";
import { palette, layerBand } from "../lib/theme";

// A small shape swatch used in the legend rows. Mirrors the semantic shapes
// drawn by ArchNode, at miniature scale.
function Swatch({
  bg,
  border,
  cylinder,
  chevron,
  doubleTop,
  actor,
  dashed,
}: {
  bg: string;
  border: string;
  cylinder?: boolean;
  chevron?: boolean;
  doubleTop?: boolean;
  actor?: boolean;
  dashed?: boolean;
}) {
  return (
    <span
      style={{
        position: "relative",
        display: "inline-block",
        width: 22,
        height: 15,
        flex: "0 0 auto",
        borderRadius: 4,
        background: bg,
        border: `1.5px ${dashed ? "dashed" : "solid"} ${border}`,
        borderTop: doubleTop ? `3px double ${border}` : undefined,
      }}
    >
      {cylinder && (
        <span
          style={{
            position: "absolute",
            top: -1,
            left: -1,
            right: -1,
            height: 5,
            borderRadius: "50% / 100%",
            borderTopLeftRadius: 4,
            borderTopRightRadius: 4,
            background: bg,
            borderBottom: `1px solid ${border}`,
          }}
        />
      )}
      {chevron && (
        <span
          style={{
            position: "absolute",
            top: 1,
            right: 2,
            fontSize: 8,
            lineHeight: 1,
            letterSpacing: -1,
            color: border,
          }}
        >
          »
        </span>
      )}
      {actor && (
        <span
          style={{
            position: "absolute",
            top: 2,
            left: 7,
            width: 6,
            height: 9,
            borderRadius: "50% 50% 40% 40%",
            border: `1px solid ${border}`,
            borderTop: `2.5px solid ${border}`,
          }}
        />
      )}
    </span>
  );
}

function Line({
  color,
  dashed,
  animated,
}: {
  color: string;
  dashed?: boolean;
  animated?: boolean;
}) {
  return (
    <span
      aria-hidden
      style={{
        display: "inline-block",
        width: 22,
        height: 0,
        flex: "0 0 auto",
        borderTop: `2px ${dashed ? "dashed" : "solid"} ${color}`,
        position: "relative",
        top: -4,
        opacity: animated ? 0.9 : 1,
      }}
    />
  );
}

function Row({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, minHeight: 20 }}>
      {children}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 10 }}>
      <div
        style={{
          fontSize: 9.5,
          fontWeight: 700,
          textTransform: "uppercase",
          letterSpacing: 0.6,
          color: palette.textMuted,
          marginBottom: 5,
        }}
      >
        {title}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>{children}</div>
    </div>
  );
}

const labelStyle: React.CSSProperties = { fontSize: 11, color: palette.text };

// Collapsible reference card, bottom-left. Every color is paired with a shape or
// line-style + text so the legend stays readable in grayscale.
export default function Legend() {
  const [open, setOpen] = useState(true);

  return (
    <div
      style={{
        background: palette.canvas,
        border: `1px solid ${palette.border}`,
        borderRadius: 10,
        boxShadow: "0 2px 10px rgba(15,23,42,0.10)",
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        width: open ? 210 : "auto",
      }}
    >
      <button
        onClick={() => setOpen((o) => !o)}
        style={{
          appearance: "none",
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
          padding: "8px 10px",
          border: "none",
          borderBottom: open ? `1px solid ${palette.border}` : "none",
          background: "transparent",
          cursor: "pointer",
          fontSize: 12,
          fontWeight: 700,
          color: palette.text,
          borderRadius: 10,
        }}
        aria-expanded={open}
      >
        <span>Legend</span>
        <span style={{ color: palette.textMuted, fontSize: 11 }}>{open ? "–" : "+"}</span>
      </button>

      {open && (
        <div style={{ padding: 10 }}>
          <Section title="Kinds">
            <Row>
              <Swatch bg={palette.surface} border={palette.border} actor />
              <span style={labelStyle}>Person</span>
            </Row>
            <Row>
              <Swatch bg={palette.canvas} border={palette.navy} />
              <span style={labelStyle}>Service / System</span>
            </Row>
            <Row>
              <Swatch bg={palette.dataFill} border={palette.data} cylinder />
              <span style={labelStyle}>Datastore</span>
            </Row>
            <Row>
              <Swatch bg={palette.asyncFill} border={palette.async} chevron />
              <span style={labelStyle}>Queue / Event</span>
            </Row>
            <Row>
              <Swatch bg={palette.asyncFill} border={palette.async} doubleTop />
              <span style={labelStyle}>Cache</span>
            </Row>
            <Row>
              <Swatch bg={palette.external} border={palette.border} />
              <span style={labelStyle}>External</span>
            </Row>
          </Section>

          <Section title="Confidence">
            <Row>
              <Swatch bg={palette.canvas} border={palette.data} />
              <span style={labelStyle}>✓ verified · ✓✓ corroborated</span>
            </Row>
            <Row>
              <Swatch bg={palette.canvas} border={palette.warning} dashed />
              <span style={labelStyle}>inferred</span>
            </Row>
            <Row>
              <Swatch bg={palette.proposedFill} border={palette.proposed} dashed />
              <span style={labelStyle}>proposed</span>
            </Row>
            <Row>
              <Swatch bg={palette.canvas} border={palette.risk} dashed />
              <span style={labelStyle}>? unknown</span>
            </Row>
          </Section>

          <Section title="Edges">
            <Row>
              <Line color={palette.border} />
              <span style={labelStyle}>sync call</span>
            </Row>
            <Row>
              <Line color={palette.async} animated />
              <span style={labelStyle}>async (animated)</span>
            </Row>
            <Row>
              <Line color={palette.warning} dashed />
              <span style={labelStyle}>inferred / proposed</span>
            </Row>
          </Section>

          <Section title="Boundaries">
            <Row>
              <Swatch bg={palette.surface} border={palette.navy} />
              <span style={labelStyle}>system boundary</span>
            </Row>
            <Row>
              <Swatch bg={palette.canvas} border={palette.warning} dashed />
              <span style={labelStyle}>trust zone</span>
            </Row>
          </Section>

          <Section title="Critical path">
            <Row>
              <span style={{
                display: "inline-block", width: 3, height: 15, flex: "0 0 auto",
                borderRadius: 2, background: palette.accent,
              }} />
              <span style={labelStyle}>accent bar = on critical path</span>
            </Row>
            <Row>
              <span style={{
                display: "inline-block", width: 22, height: 0, flex: "0 0 auto",
                borderTop: `2.5px solid ${palette.accent}`, position: "relative", top: -4,
              }} />
              <span style={labelStyle}>critical-path edge</span>
            </Row>
          </Section>

          <Section title="Layers">
            {(["presentation","logic","data","infra","external"] as const).map((l) => (
              <Row key={l}>
                <span style={{
                  display: "inline-block", width: 22, height: 10, flex: "0 0 auto",
                  borderRadius: 3, background: layerBand[l].bg,
                  border: `1px solid ${palette.swimLaneBorder}`,
                }} />
                <span style={labelStyle}>{layerBand[l].label}</span>
              </Row>
            ))}
          </Section>
        </div>
      )}
    </div>
  );
}
