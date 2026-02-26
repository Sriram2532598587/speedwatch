import { Gauge, TrendingUp, Route, Clock, Navigation } from "lucide-react";
import { Card } from "@/components/ui/card";

interface TripStatsProps {
  maxSpeed: number;
  avgSpeed: number;
  distance: number;
  duration: number;
  altitude: number | null;
  heading: number | null;
  unit?: "km/h" | "mph";
}

function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${Math.round(meters)} m`;
  }
  return `${(meters / 1000).toFixed(2)} km`;
}

function formatDuration(seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  if (hrs > 0) {
    return `${hrs}:${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  }
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function getCompassDirection(heading: number | null): string {
  if (heading === null) return "--";
  const directions = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  const index = Math.round(heading / 45) % 8;
  return directions[index];
}

export function TripStats({
  maxSpeed,
  avgSpeed,
  distance,
  duration,
  altitude,
  heading,
  unit = "km/h",
}: TripStatsProps) {
  const distUnit = unit === "mph" ? "mi" : "km";
  const displayDistance = unit === "mph" ? distance * 0.000621371 : distance / 1000;

  const stats = [
    {
      label: "Max Speed",
      value: `${Math.round(maxSpeed)}`,
      unit: unit,
      icon: TrendingUp,
      color: "text-chart-5",
    },
    {
      label: "Avg Speed",
      value: `${Math.round(avgSpeed)}`,
      unit: unit,
      icon: Gauge,
      color: "text-chart-2",
    },
    {
      label: "Distance",
      value: distance < 1000 ? `${Math.round(distance)} m` : `${displayDistance.toFixed(2)} ${distUnit}`,
      unit: "",
      icon: Route,
      color: "text-chart-1",
    },
    {
      label: "Duration",
      value: formatDuration(duration),
      unit: "",
      icon: Clock,
      color: "text-chart-4",
    },
    {
      label: "Altitude",
      value: altitude !== null ? `${Math.round(altitude)}` : "--",
      unit: altitude !== null ? "m" : "",
      icon: TrendingUp,
      color: "text-chart-3",
    },
    {
      label: "Heading",
      value: getCompassDirection(heading),
      unit: heading !== null ? `${Math.round(heading)}°` : "",
      icon: Navigation,
      color: "text-chart-1",
    },
  ];

  return (
    <div
      className="grid grid-cols-3 gap-2 sm:gap-3 w-full"
      data-testid="trip-stats"
    >
      {stats.map((stat) => (
        <Card
          key={stat.label}
          className="flex flex-col items-center justify-center p-3 gap-1 border-card-border"
        >
          <stat.icon className={`w-4 h-4 ${stat.color} opacity-70`} />
          <div className="flex items-baseline gap-0.5">
            <span className="text-lg font-bold font-mono" data-testid={`text-stat-${stat.label.toLowerCase().replace(" ", "-")}`}>
              {stat.value}
            </span>
            {stat.unit && (
              <span className="text-[10px] text-muted-foreground">{stat.unit}</span>
            )}
          </div>
          <span className="text-[10px] text-muted-foreground uppercase tracking-wider">
            {stat.label}
          </span>
        </Card>
      ))}
    </div>
  );
}
