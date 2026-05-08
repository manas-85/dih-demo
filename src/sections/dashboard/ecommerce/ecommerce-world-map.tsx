import type { FC } from 'react';
import { memo } from 'react';

interface EcommerceWorldMapProps {
  markerColor: string;
}

const MARKERS = [
  { cx: 87.3697, cy: 71.2399 },
  { cx: 206.836, cy: 95.2787 },
  { cx: 247.176, cy: 54.9556 },
];

const EcommerceWorldMap: FC<EcommerceWorldMapProps> = ({ markerColor }) => (
  <svg fill="none" height="100%" viewBox="0 0 480 233" width="100%" xmlns="http://www.w3.org/2000/svg">
    <image href="/assets/maps/ecommerce-world-base.svg" width="480" height="233" />
    {MARKERS.map(({ cx, cy }) => (
      <g key={`${cx}-${cy}`}>
        <circle opacity="0.2" cx={cx} cy={cy} r="16" fill={markerColor} />
        <circle opacity="0.3" cx={cx} cy={cy} r="12" fill={markerColor} />
        <circle cx={cx} cy={cy} r="4" fill={markerColor} />
      </g>
    ))}
  </svg>
);

const memoized = memo(EcommerceWorldMap);

export { memoized as EcommerceWorldMap };
