import type { RadarMetrics } from "@/lib/types";

const AXES: { key: keyof RadarMetrics; label: string }[] = [
  { key: "faceHairHarmony", label: "Face" },
  { key: "proportionRatio", label: "Ratio" },
  { key: "silhouetteFit", label: "Line" },
  { key: "colorHarmony", label: "Color" },
  { key: "auraPolish", label: "Aura" },
];

const FULL: Record<keyof RadarMetrics, string> = {
  faceHairHarmony: "Face and hair harmony",
  proportionRatio: "Proportion",
  silhouetteFit: "Silhouette",
  colorHarmony: "Personal color",
  auraPolish: "Aura and polish",
};

export function Radar({ metrics }: { metrics: RadarMetrics }) {
  const cx = 100;
  const cy = 100;
  const radius = 58;
  const label =
    "Five-axis reading. " + AXES.map((axis) => `${FULL[axis.key]} ${metrics[axis.key]}`).join(". ");

  const point = (index: number, scale: number) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / AXES.length;
    return [cx + Math.cos(angle) * radius * scale, cy + Math.sin(angle) * radius * scale] as const;
  };

  const valuePoints = AXES.map((axis, index) => point(index, metrics[axis.key] / 100));

  return (
    <svg viewBox="0 0 200 200" className="mx-auto h-44 w-44" role="img" aria-label={label}>
      {[0.35, 0.62, 1].map((scale) => (
        <polygon
          key={scale}
          points={AXES.map((_, index) => point(index, scale).join(",")).join(" ")}
          fill="none"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="0.6"
        />
      ))}
      {AXES.map((_, index) => {
        const [x, y] = point(index, 1);
        return (
          <line key={index} x1={cx} y1={cy} x2={x} y2={y} stroke="rgba(255,255,255,0.18)" strokeWidth="0.6" />
        );
      })}
      <polygon
        points={valuePoints.map((item) => item.join(",")).join(" ")}
        fill="rgba(255,255,255,0.16)"
        stroke="#F5F5F5"
        strokeWidth="1.1"
      />
      {AXES.map((axis, index) => {
        const [x, y] = point(index, 1.38);
        const anchor = x > cx + 10 ? "start" : x < cx - 10 ? "end" : "middle";
        return (
          <text
            key={axis.key}
            x={x}
            y={y}
            textAnchor={anchor}
            dominantBaseline="middle"
            fill="rgba(255,255,255,0.78)"
            fontSize="8"
            letterSpacing="0.8"
          >
            {axis.label} {metrics[axis.key]}
          </text>
        );
      })}
    </svg>
  );
}
