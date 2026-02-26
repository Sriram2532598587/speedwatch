import { useEffect, useState, useCallback, useRef } from "react";
import { useGeolocation } from "@/hooks/use-geolocation";
import { useSpeedLimit } from "@/hooks/use-speed-limit";
import { useSpeedAlarm } from "@/hooks/use-speed-alarm";
import { SpeedometerGauge } from "@/components/speedometer-gauge";
import { SpeedLimitBadge } from "@/components/speed-limit-badge";
import { TripStats } from "@/components/trip-stats";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Play,
  Square,
  RotateCcw,
  MapPin,
  Gauge,
  Sun,
  Moon,
  Satellite,
  Volume2,
  VolumeX,
} from "lucide-react";

export default function SpeedometerPage() {
  const geo = useGeolocation();
  const { speedLimit, roadName, isLoading: limitLoading, fetchSpeedLimit } = useSpeedLimit();
  const { startAlarm, stopAlarm, toggleMute, isMuted } = useSpeedAlarm();
  const [isDark, setIsDark] = useState(false);
  const [unit, setUnit] = useState<"km/h" | "mph">("km/h");
  const wasOverLimitRef = useRef(false);

  useEffect(() => {
    const saved = localStorage.getItem("theme");
    if (saved === "dark") {
      document.documentElement.classList.add("dark");
      setIsDark(true);
    } else if (saved === "light") {
      document.documentElement.classList.remove("dark");
      setIsDark(false);
    } else {
      const dark = document.documentElement.classList.contains("dark");
      setIsDark(dark);
    }
  }, []);

  const toggleTheme = useCallback(() => {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark");
    setIsDark(next);
    localStorage.setItem("theme", next ? "dark" : "light");
  }, []);

  const toggleUnit = useCallback(() => {
    setUnit((prev) => (prev === "km/h" ? "mph" : "km/h"));
  }, []);

  useEffect(() => {
    if (geo.latitude !== null && geo.longitude !== null && geo.isTracking) {
      fetchSpeedLimit(geo.latitude, geo.longitude);
    }
  }, [geo.latitude, geo.longitude, geo.isTracking, fetchSpeedLimit]);

  const displaySpeed =
    unit === "mph" && geo.speed !== null
      ? (geo.speed ?? 0) * 0.621371
      : geo.speed ?? 0;

  const displaySpeedLimit =
    unit === "mph" && speedLimit !== null
      ? Math.round(speedLimit * 0.621371)
      : speedLimit;

  const displayMaxSpeed =
    unit === "mph" ? geo.maxSpeed * 0.621371 : geo.maxSpeed;

  const displayAvgSpeed =
    unit === "mph" ? geo.avgSpeed * 0.621371 : geo.avgSpeed;

  const maxGauge = unit === "mph" ? 140 : 200;

  const isOverLimit = displaySpeedLimit !== null && displaySpeed > displaySpeedLimit;

  useEffect(() => {
    if (isOverLimit && !wasOverLimitRef.current) {
      startAlarm();
    } else if (!isOverLimit && wasOverLimitRef.current) {
      stopAlarm();
    }
    wasOverLimitRef.current = isOverLimit;
  }, [isOverLimit, startAlarm, stopAlarm]);

  useEffect(() => {
    if (!geo.isTracking) {
      stopAlarm();
      wasOverLimitRef.current = false;
    }
  }, [geo.isTracking, stopAlarm]);

  return (
    <div
      className={`min-h-screen bg-background text-foreground transition-colors duration-300 ${
        isOverLimit ? "over-limit" : ""
      }`}
      data-testid="speedometer-page"
    >
      <div className="max-w-md mx-auto px-4 py-4 flex flex-col min-h-screen">
        <header className="flex items-center justify-between gap-1 mb-4">
          <div className="flex items-center gap-2">
            <Gauge className="w-5 h-5 text-primary" />
            <h1 className="text-lg font-bold tracking-tight">SpeedWatch</h1>
          </div>
          <div className="flex items-center gap-1">
            <Button
              size="icon"
              variant="ghost"
              onClick={toggleMute}
              data-testid="button-toggle-alarm"
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-muted-foreground" /> : <Volume2 className="w-4 h-4" />}
            </Button>
            <Button
              size="icon"
              variant="ghost"
              onClick={toggleUnit}
              data-testid="button-toggle-unit"
            >
              <span className="text-xs font-bold">{unit === "km/h" ? "MPH" : "KMH"}</span>
            </Button>
            <Button
              size="icon"
              variant="ghost"
              onClick={toggleTheme}
              data-testid="button-toggle-theme"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </Button>
          </div>
        </header>

        <div className="flex-1 flex flex-col items-center gap-4">
          {geo.error ? (
            <Card className="w-full p-6 border-card-border flex flex-col items-center gap-4 text-center">
              <div className="w-16 h-16 rounded-full bg-destructive/10 dark:bg-destructive/20 flex items-center justify-center">
                <MapPin className="w-8 h-8 text-destructive" />
              </div>
              <div>
                <h2 className="text-lg font-semibold mb-1">Location Access Required</h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {geo.error}
                </p>
              </div>
              <Button onClick={geo.startTracking} data-testid="button-retry-location">
                Try Again
              </Button>
            </Card>
          ) : !geo.isTracking ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-6 w-full">
              <div className="relative">
                <div className="w-40 h-40 rounded-full bg-primary/5 dark:bg-primary/10 flex items-center justify-center">
                  <div className="w-28 h-28 rounded-full bg-primary/10 dark:bg-primary/15 flex items-center justify-center">
                    <Satellite className="w-12 h-12 text-primary opacity-60" />
                  </div>
                </div>
              </div>
              <div className="text-center">
                <h2 className="text-xl font-bold mb-2">Ready to Track</h2>
                <p className="text-sm text-muted-foreground max-w-[260px]">
                  Start tracking your speed and get real-time road speed limit information
                </p>
              </div>
              <Button
                size="lg"
                onClick={geo.startTracking}
                className="px-8 gap-2"
                data-testid="button-start-tracking"
              >
                <Play className="w-4 h-4" />
                Start Tracking
              </Button>
            </div>
          ) : (
            <>
              <div className="w-full flex items-start justify-between gap-4">
                <div className="flex-1">
                  <SpeedometerGauge
                    speed={displaySpeed}
                    maxGaugeSpeed={maxGauge}
                    speedLimit={displaySpeedLimit}
                    unit={unit}
                  />
                </div>
              </div>

              <div className="flex items-center gap-4 w-full justify-center">
                <SpeedLimitBadge
                  speedLimit={displaySpeedLimit}
                  currentSpeed={displaySpeed}
                  roadName={roadName}
                  isLoading={limitLoading}
                  unit={unit}
                />
              </div>

              {isOverLimit && (
                <Card
                  className="w-full p-3 border-red-500/30 bg-red-500/5 dark:bg-red-500/10"
                  data-testid="over-speed-alert"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                      <p className="text-sm font-medium text-red-500">
                        Slow down! You are {Math.round(displaySpeed - (displaySpeedLimit ?? 0))} {unit} over the limit
                      </p>
                    </div>
                    {!isMuted && (
                      <Volume2 className="w-4 h-4 text-red-500 animate-pulse flex-shrink-0" />
                    )}
                  </div>
                </Card>
              )}

              {geo.accuracy !== null && (
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Satellite className="w-3 h-3" />
                  <span>GPS accuracy: ~{Math.round(geo.accuracy)}m</span>
                  {geo.latitude !== null && geo.longitude !== null && (
                    <span className="text-muted-foreground/50">
                      ({geo.latitude.toFixed(4)}, {geo.longitude.toFixed(4)})
                    </span>
                  )}
                </div>
              )}

              <TripStats
                maxSpeed={displayMaxSpeed}
                avgSpeed={displayAvgSpeed}
                distance={geo.distance}
                duration={geo.duration}
                altitude={geo.altitude}
                heading={geo.heading}
                unit={unit}
              />

              <div className="flex items-center gap-3 pb-4">
                <Button
                  variant="destructive"
                  onClick={geo.stopTracking}
                  className="gap-2"
                  data-testid="button-stop-tracking"
                >
                  <Square className="w-4 h-4" />
                  Stop
                </Button>
                <Button
                  variant="secondary"
                  onClick={geo.resetTrip}
                  className="gap-2"
                  data-testid="button-reset-trip"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset Trip
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
