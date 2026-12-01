import { getPixelRects, PixelIconName } from "./pixelIcons";

interface PixelIconProps {
  name: PixelIconName;
  className?: string;
}

export function PixelIcon({ name, className = "w-6 h-6" }: PixelIconProps) {
  const rects = getPixelRects(name);
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 9 9"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      {rects.map((r, idx) => (
        <rect
          key={idx}
          x={r.x}
          y={r.y}
          width={1.02}
          height={1.02}
          fill={r.fill}
        />
      ))}
    </svg>
  );
}

