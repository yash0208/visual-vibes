import { layerBand, LAYER_ORDER, palette } from "../lib/theme";
import type { ArchLayer } from "../lib/model";
import type { Node } from "reactflow";
import type { ArchNodeData } from "../lib/transform";

interface Props {
  nodes: Node<ArchNodeData>[];
  direction: "LR" | "TB";
  canvasWidth: number;
  canvasHeight: number;
}

// Renders very subtle horizontal (TB) or vertical (LR) swim-lane bands
// behind the React Flow canvas. Bands only appear for layers that have at
// least one element present in the current view.
export default function SwimLaneBands({ nodes, direction, canvasWidth, canvasHeight }: Props) {
  // Find which layers are actually present
  const presentLayers = new Set(
    nodes
      .map((n) => (n.data as ArchNodeData | undefined)?.element?.layer)
      .filter((l): l is ArchLayer => !!l)
  );

  const activeLayers = LAYER_ORDER.filter((l) => presentLayers.has(l));
  if (activeLayers.length < 2) return null; // only draw bands when 2+ layers present

  const bandCount = activeLayers.length;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        zIndex: 0,
        display: "flex",
        flexDirection: direction === "TB" ? "column" : "row",
      }}
      aria-hidden
    >
      {activeLayers.map((layer) => {
        const band = layerBand[layer];
        const size = direction === "TB"
          ? `${canvasHeight / bandCount}px`
          : `${canvasWidth / bandCount}px`;
        return (
          <div
            key={layer}
            style={{
              flex: `0 0 ${size}`,
              background: band.bg,
              position: "relative",
              display: "flex",
              alignItems: direction === "TB" ? "flex-start" : "center",
              justifyContent: direction === "TB" ? "flex-start" : "center",
            }}
          >
            <span
              style={{
                position: "absolute",
                top: direction === "TB" ? 6 : "50%",
                left: direction === "TB" ? 8 : undefined,
                right: direction === "LR" ? undefined : undefined,
                transform: direction === "LR" ? "rotate(-90deg) translateX(-50%)" : undefined,
                fontSize: 9,
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: 1,
                color: palette.textMuted,
                opacity: 0.6,
                fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
                whiteSpace: "nowrap",
              }}
            >
              {band.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
