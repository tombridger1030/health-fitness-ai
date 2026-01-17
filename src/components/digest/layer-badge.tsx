import type { TechnicalLayer } from "@/lib/types/digest";

const LAYER_CONFIG: Record<
  TechnicalLayer,
  { label: string; bg: string; text: string; border: string }
> = {
  ai_ml: {
    label: "AI/ML",
    bg: "bg-blue-50",
    text: "text-blue-700",
    border: "border-blue-200",
  },
  robotics: {
    label: "Robotics",
    bg: "bg-orange-50",
    text: "text-orange-700",
    border: "border-orange-200",
  },
  systems_engineering: {
    label: "Systems",
    bg: "bg-purple-50",
    text: "text-purple-700",
    border: "border-purple-200",
  },
  software_leverage: {
    label: "Software",
    bg: "bg-green-50",
    text: "text-green-700",
    border: "border-green-200",
  },
  energy_power: {
    label: "Energy",
    bg: "bg-yellow-50",
    text: "text-yellow-700",
    border: "border-yellow-200",
  },
  manufacturing: {
    label: "Manufacturing",
    bg: "bg-red-50",
    text: "text-red-700",
    border: "border-red-200",
  },
};

interface LayerBadgeProps {
  layer: TechnicalLayer;
  size?: "sm" | "md";
}

export function LayerBadge({ layer, size = "sm" }: LayerBadgeProps) {
  const config = LAYER_CONFIG[layer];

  if (!config) return null;

  const sizeClasses =
    size === "sm" ? "px-2 py-0.5 text-xs" : "px-3 py-1 text-sm";

  return (
    <span
      className={`inline-flex items-center rounded-full border font-medium ${config.bg} ${config.text} ${config.border} ${sizeClasses}`}
      title={config.label}
    >
      {config.label}
    </span>
  );
}

interface LayerBadgeListProps {
  layers: TechnicalLayer[];
  size?: "sm" | "md";
}

export function LayerBadgeList({ layers, size = "sm" }: LayerBadgeListProps) {
  if (!layers || layers.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-1.5">
      {layers.map((layer) => (
        <LayerBadge key={layer} layer={layer} size={size} />
      ))}
    </div>
  );
}
