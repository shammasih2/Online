"use client";

import { useState, useEffect } from "react";

export function EarningsChart() {
  const [chartData, setChartData] = useState<
    Array<{ date: string; amount: number }>
  >([]);
  const [period, setPeriod] = useState<"week" | "month" | "year">("week");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchChartData = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/earn/chart?period=${period}`);
        if (res.ok) {
          const data = await res.json();
          setChartData(data);
        }
      } catch (error) {
        console.error("Error fetching chart data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchChartData();
  }, [period]);

  const maxAmount = Math.max(...chartData.map((d) => d.amount), 1);

  return (
    <div className="p-6 border rounded-lg bg-card">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Earnings Overview</h2>
        <div className="flex gap-2">
          <button
            onClick={() => setPeriod("week")}
            className={`px-3 py-1 rounded-lg text-sm transition-colors ${
              period === "week"
                ? "bg-primary text-primary-foreground"
                : "bg-muted hover:bg-muted/80"
            }`}
          >
            Week
          </button>
          <button
            onClick={() => setPeriod("month")}
            className={`px-3 py-1 rounded-lg text-sm transition-colors ${
              period === "month"
                ? "bg-primary text-primary-foreground"
                : "bg-muted hover:bg-muted/80"
            }`}
          >
            Month
          </button>
          <button
            onClick={() => setPeriod("year")}
            className={`px-3 py-1 rounded-lg text-sm transition-colors ${
              period === "year"
                ? "bg-primary text-primary-foreground"
                : "bg-muted hover:bg-muted/80"
            }`}
          >
            Year
          </button>
        </div>
      </div>

      {loading ? (
        <div className="h-64 bg-muted animate-pulse rounded" />
      ) : chartData.length > 0 ? (
        <div className="h-64 flex items-end justify-between gap-2">
          {chartData.map((data, index) => (
            <div key={index} className="flex-1 flex flex-col items-center">
              <div className="w-full flex items-end justify-center h-48">
                <div
                  className="w-full bg-primary rounded-t transition-all hover:bg-primary/80"
                  style={{
                    height: `${(data.amount / maxAmount) * 100}%`,
                    minHeight: data.amount > 0 ? "4px" : "0",
                  }}
                  title={`$${(data.amount / 100).toFixed(2)}`}
                />
              </div>
              <div className="text-xs text-muted-foreground mt-2 text-center">
                {new Date(data.date).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                })}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="h-64 flex items-center justify-center text-muted-foreground">
          No earnings data available for this period
        </div>
      )}

      <div className="mt-6 pt-6 border-t">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-sm text-muted-foreground mb-1">Total</div>
            <div className="text-xl font-bold">
              $
              {(
                chartData.reduce((sum, d) => sum + d.amount, 0) / 100
              ).toFixed(2)}
            </div>
          </div>
          <div>
            <div className="text-sm text-muted-foreground mb-1">Average</div>
            <div className="text-xl font-bold">
              $
              {chartData.length > 0
                ? (
                    chartData.reduce((sum, d) => sum + d.amount, 0) /
                    chartData.length /
                    100
                  ).toFixed(2)
                : "0.00"}
            </div>
          </div>
          <div>
            <div className="text-sm text-muted-foreground mb-1">Peak</div>
            <div className="text-xl font-bold">
              ${(maxAmount / 100).toFixed(2)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
