import { useMemo } from "react";

interface SpeedometerGaugeProps {
  speed: number;
  maxGaugeSpeed?: number;
  speedLimit: number | null;
  unit?: "km/h" | "mph";
}

export function SpeedometerGauge({
  speed,
  maxGaugeSpeed = 200,
  speedLimit,
  unit = "km/h",
}: SpeedometerGaugeProps) {
  const isOverLimit = speedLimit !== null && speed > speedLimit;
  const clampedSpeed = Math.min(speed, maxGaugeSpeed);

  const startAngle = -225;
  const endAngle = 45;
  const totalAngle = endAngle - startAngle;
  const needleAngle = startAngle + (clampedSpeed / maxGaugeSpeed) * totalAngle;

  const cx = 200;
  const cy = 200;
  const outerRadius = 170;
  const innerRadius = 130;
  const tickOuterRadius = 168;
  const tickInnerRadiusMajor = 140;
  const tickInnerRadiusMinor = 150;
  const labelRadius = 118;

  const majorTicks = useMemo(() => {
    const ticks = [];
    const step = maxGaugeSpeed <= 120 ? 10 : 20;
    for (let i = 0; i <= maxGaugeSpeed; i += step) {
      const angle = startAngle + (i / maxGaugeSpeed) * totalAngle;
      const rad = (angle * Math.PI) / 180;
      ticks.push({
        value: i,
        x1: cx + tickOuterRadius * Math.cos(rad),
        y1: cy + tickOuterRadius * Math.sin(rad),
        x2: cx + tickInnerRadiusMajor * Math.cos(rad),
        y2: cy + tickInnerRadiusMajor * Math.sin(rad),
        lx: cx + labelRadius * Math.cos(rad),
        ly: cy + labelRadius * Math.sin(rad),
      });
    }
    return ticks;
  }, [maxGaugeSpeed, startAngle, totalAngle, cx, cy]);

  const minorTicks = useMemo(() => {
    const ticks = [];
    const majorStep = maxGaugeSpeed <= 120 ? 10 : 20;
    const minorStep = majorStep / 2;
    for (let i = 0; i <= maxGaugeSpeed; i += minorStep) {
      if (i % majorStep === 0) continue;
      const angle = startAngle + (i / maxGaugeSpeed) * totalAngle;
      const rad = (angle * Math.PI) / 180;
      ticks.push({
        value: i,
        x1: cx + tickOuterRadius * Math.cos(rad),
        y1: cy + tickOuterRadius * Math.sin(rad),
        x2: cx + tickInnerRadiusMinor * Math.cos(rad),
        y2: cy + tickInnerRadiusMinor * Math.sin(rad),
      });
    }
    return ticks;
  }, [maxGaugeSpeed, startAngle, totalAngle, cx, cy]);

  const speedLimitAngle = useMemo(() => {
    if (speedLimit === null) return null;
    return startAngle + (Math.min(speedLimit, maxGaugeSpeed) / maxGaugeSpeed) * totalAngle;
  }, [speedLimit, maxGaugeSpeed, startAngle, totalAngle]);

  function describeArc(
    cx: number,
    cy: number,
    r: number,
    startDeg: number,
    endDeg: number
  ) {
    const startRad = (startDeg * Math.PI) / 180;
    const endRad = (endDeg * Math.PI) / 180;
    const x1 = cx + r * Math.cos(startRad);
    const y1 = cy + r * Math.sin(startRad);
    const x2 = cx + r * Math.cos(endRad);
    const y2 = cy + r * Math.sin(endRad);
    const largeArc = endDeg - startDeg > 180 ? 1 : 0;
    return `M ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2}`;
  }

  const speedColor = isOverLimit
    ? "hsl(0, 84%, 50%)"
    : speed > 0
    ? "hsl(217, 91%, 55%)"
    : "hsl(var(--muted-foreground))";

  const needleEndRad = (needleAngle * Math.PI) / 180;
  const needleLength = 125;
  const needleTipX = cx + needleLength * Math.cos(needleEndRad);
  const needleTipY = cy + needleLength * Math.sin(needleEndRad);

  const needleBackLength = 20;
  const needleBackX = cx - needleBackLength * Math.cos(needleEndRad);
  const needleBackY = cy - needleBackLength * Math.sin(needleEndRad);

  const perpAngle = needleEndRad + Math.PI / 2;
  const needleWidth = 4;
  const p1x = needleBackX + needleWidth * Math.cos(perpAngle);
  const p1y = needleBackY + needleWidth * Math.sin(perpAngle);
  const p2x = needleBackX - needleWidth * Math.cos(perpAngle);
  const p2y = needleBackY - needleWidth * Math.sin(perpAngle);

  return (
    <div className="relative w-full max-w-[400px] mx-auto" data-testid="speedometer-gauge">
      <svg viewBox="0 0 400 400" className="w-full h-auto drop-shadow-lg">
        <defs>
          <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="hsl(var(--card))" />
            <stop offset="100%" stopColor="hsl(var(--background))" />
          </linearGradient>
          <filter id="glowFilter">
            <feGaussianBlur stdDeviation="4" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="needleShadow">
            <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="rgba(0,0,0,0.3)" />
          </filter>
          <radialGradient id="centerGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="hsl(var(--foreground))" stopOpacity="0.9" />
            <stop offset="100%" stopColor="hsl(var(--foreground))" stopOpacity="0.7" />
          </radialGradient>
        </defs>

        <circle cx={cx} cy={cy} r="195" fill="url(#gaugeGradient)" stroke="hsl(var(--border))" strokeWidth="2" />
        <circle cx={cx} cy={cy} r="180" fill="none" stroke="hsl(var(--border))" strokeWidth="0.5" opacity="0.3" />

        <path
          d={describeArc(cx, cy, outerRadius, startAngle, endAngle)}
          fill="none"
          stroke="hsl(var(--muted))"
          strokeWidth="6"
          strokeLinecap="round"
        />

        {speed > 0 && (
          <path
            d={describeArc(cx, cy, outerRadius, startAngle, needleAngle)}
            fill="none"
            stroke={speedColor}
            strokeWidth="6"
            strokeLinecap="round"
            className="transition-all duration-300"
            filter="url(#glowFilter)"
          />
        )}

        {speedLimitAngle !== null && (
          <>
            <path
              d={describeArc(cx, cy, outerRadius, speedLimitAngle, endAngle)}
              fill="none"
              stroke="hsl(0, 84%, 50%)"
              strokeWidth="6"
              strokeLinecap="round"
              opacity="0.25"
            />
            {(() => {
              const rad = (speedLimitAngle * Math.PI) / 180;
              const markerR = outerRadius + 12;
              const mx = cx + markerR * Math.cos(rad);
              const my = cy + markerR * Math.sin(rad);
              return (
                <g>
                  <circle cx={mx} cy={my} r="8" fill="hsl(0, 84%, 50%)" opacity="0.9" />
                  <text
                    x={mx}
                    y={my + 1}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="white"
                    fontSize="7"
                    fontWeight="bold"
                  >
                    {speedLimit}
                  </text>
                </g>
              );
            })()}
          </>
        )}

        {majorTicks.map((tick) => (
          <g key={`major-${tick.value}`}>
            <line
              x1={tick.x1}
              y1={tick.y1}
              x2={tick.x2}
              y2={tick.y2}
              stroke="hsl(var(--foreground))"
              strokeWidth="2"
              opacity="0.6"
            />
            <text
              x={tick.lx}
              y={tick.ly}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="hsl(var(--foreground))"
              fontSize="12"
              fontWeight="500"
              opacity="0.7"
            >
              {tick.value}
            </text>
          </g>
        ))}

        {minorTicks.map((tick) => (
          <line
            key={`minor-${tick.value}`}
            x1={tick.x1}
            y1={tick.y1}
            x2={tick.x2}
            y2={tick.y2}
            stroke="hsl(var(--foreground))"
            strokeWidth="1"
            opacity="0.3"
          />
        ))}

        <polygon
          points={`${needleTipX},${needleTipY} ${p1x},${p1y} ${p2x},${p2y}`}
          fill={speedColor}
          filter="url(#needleShadow)"
          className="transition-all duration-300"
        />
        <circle cx={cx} cy={cy} r="12" fill="url(#centerGrad)" />
        <circle cx={cx} cy={cy} r="5" fill="hsl(var(--background))" />

        <text
          x={cx}
          y={cy + 55}
          textAnchor="middle"
          dominantBaseline="middle"
          fill={speedColor}
          fontSize="52"
          fontWeight="700"
          fontFamily="var(--font-mono)"
          className="transition-all duration-300"
          data-testid="text-speed-value"
        >
          {Math.round(speed)}
        </text>
        <text
          x={cx}
          y={cy + 80}
          textAnchor="middle"
          dominantBaseline="middle"
          fill="hsl(var(--muted-foreground))"
          fontSize="14"
          fontWeight="400"
          data-testid="text-speed-unit"
        >
          {unit}
        </text>
      </svg>

      {isOverLimit && (
        <div
          className="absolute inset-0 rounded-full pointer-events-none animate-pulse"
          style={{
            boxShadow: "0 0 40px 8px rgba(239, 68, 68, 0.3)",
          }}
          data-testid="speed-warning-glow"
        />
      )}
    </div>
  );
}
