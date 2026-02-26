import { AlertTriangle } from "lucide-react";

interface SpeedLimitBadgeProps {
  speedLimit: number | null;
  currentSpeed: number;
  roadName: string | null;
  isLoading: boolean;
  unit?: "km/h" | "mph";
}

export function SpeedLimitBadge({
  speedLimit,
  currentSpeed,
  roadName,
  isLoading,
  unit = "km/h",
}: SpeedLimitBadgeProps) {
  const isOverLimit = speedLimit !== null && currentSpeed > speedLimit;

  return (
    <div className="flex flex-col items-center gap-2" data-testid="speed-limit-badge">
      <div
        className={`
          relative w-20 h-20 rounded-full flex items-center justify-center
          border-4 transition-all duration-300
          ${
            isOverLimit
              ? "border-red-500 bg-red-500/10 dark:bg-red-500/20"
              : speedLimit !== null
              ? "border-foreground/30 bg-card"
              : "border-muted bg-muted/50"
          }
        `}
      >
        {isLoading ? (
          <div className="w-5 h-5 border-2 border-muted-foreground/30 border-t-muted-foreground rounded-full animate-spin" />
        ) : speedLimit !== null ? (
          <span
            className={`text-2xl font-bold font-mono ${
              isOverLimit ? "text-red-500" : ""
            }`}
            data-testid="text-speed-limit-value"
          >
            {speedLimit}
          </span>
        ) : (
          <span className="text-xs text-muted-foreground text-center leading-tight px-1">
            No limit
          </span>
        )}

        {isOverLimit && (
          <div className="absolute -top-1 -right-1">
            <AlertTriangle className="w-5 h-5 text-red-500 animate-pulse" />
          </div>
        )}
      </div>

      <div className="text-center">
        <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
          Speed Limit
        </p>
        {roadName && (
          <p
            className="text-xs text-muted-foreground/70 mt-0.5 max-w-[140px] truncate"
            data-testid="text-road-name"
          >
            {roadName}
          </p>
        )}
      </div>

      {isOverLimit && speedLimit !== null && (
        <div
          className="flex items-center gap-1 px-2 py-1 rounded-md bg-red-500/10 dark:bg-red-500/20"
          data-testid="speed-over-limit-warning"
        >
          <AlertTriangle className="w-3 h-3 text-red-500" />
          <span className="text-xs font-medium text-red-500">
            +{Math.round(currentSpeed - speedLimit)} {unit} over
          </span>
        </div>
      )}
    </div>
  );
}
