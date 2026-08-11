"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { AreaChart } from "@/components/charts/area-chart";
import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown, Target, Calendar } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

function genForecast() {
  const actual = Array.from({ length: 14 }, (_, i) => ({
    name: `Day ${i + 1}`,
    revenue: 3800 + Math.floor(Math.random() * 3500),
  }));
  const lastActual = actual[actual.length - 1].revenue;
  const predicted = Array.from({ length: 7 }, (_, i) => ({
    name: `Day ${15 + i}`,
    revenue: Math.floor(lastActual * (0.95 + Math.random() * 0.15)),
  }));
  const allData = [...actual, ...predicted].map((d, i) => ({
    ...d,
    name: i < 14 ? d.name : d.name,
  }));
  return { actual, predicted, allData };
}

export function RevenueForecast() {
  const [data, setData] = useState<ReturnType<typeof genForecast> | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setData(genForecast());
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const iv = setInterval(() => {
      setData(genForecast());
    }, 15000);
    return () => clearInterval(iv);
  }, [mounted]);

  if (!data) return null;

  const todayRevenue = data.actual[data.actual.length - 1]?.revenue ?? 0;
  const avgRevenue = Math.floor(data.actual.reduce((a, b) => a + b.revenue, 0) / data.actual.length);
  const targetRevenue = 6500;
  const targetProgress = Math.min(100, Math.round((todayRevenue / targetRevenue) * 100));
  const weekTotal = data.actual.reduce((a, b) => a + b.revenue, 0);
  const forecastTotal = data.predicted.reduce((a, b) => a + b.revenue, 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.6 }}
      className="card-gradient rounded-2xl border border-border p-6"
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-medium text-muted-foreground">Revenue Forecast</h3>
          <p className="text-2xl font-bold mt-1">7-Day Prediction</p>
        </div>
        <div className="flex items-center gap-1 text-xs text-success font-medium">
          <TrendingUp className="w-3 h-3" />
          +8.3% predicted
        </div>
      </div>

      {/* Target progress */}
      <div className="mb-4 p-3 rounded-xl bg-white/[0.03] border border-border">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Target className="w-3.5 h-3.5" />
            Daily Target: {formatCurrency(targetRevenue)}
          </div>
          <span className={cn("text-xs font-bold", targetProgress >= 100 ? "text-success" : targetProgress >= 70 ? "text-warning" : "text-danger")}>
            {targetProgress}%
          </span>
        </div>
        <div className="h-2 rounded-full bg-muted/30 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${targetProgress}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
            className={cn(
              "h-full rounded-full",
              targetProgress >= 100 ? "bg-success" : targetProgress >= 70 ? "bg-warning" : "bg-danger"
            )}
          />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2 mb-4">
        <div className="p-2.5 rounded-xl bg-white/[0.03] text-center">
          <p className="text-xs text-muted-foreground mb-1">This Week</p>
          <p className="text-sm font-bold">{formatCurrency(weekTotal)}</p>
        </div>
        <div className="p-2.5 rounded-xl bg-white/[0.03] text-center">
          <p className="text-xs text-muted-foreground mb-1">Daily Avg</p>
          <p className="text-sm font-bold">{formatCurrency(avgRevenue)}</p>
        </div>
        <div className="p-2.5 rounded-xl bg-white/[0.03] text-center">
          <p className="text-xs text-muted-foreground mb-1">Forecast</p>
          <p className="text-sm font-bold">{formatCurrency(forecastTotal)}</p>
        </div>
      </div>

      {/* Chart */}
      <AreaChart data={data.allData} xKey="name" yKey="revenue" height={160} />

      {/* Divider label */}
      <div className="flex items-center gap-2 mt-3">
        <div className="flex-1 h-px bg-border" />
        <span className="text-[10px] text-muted-foreground uppercase tracking-wider">dotted = forecast</span>
        <div className="flex-1 h-px bg-border" />
      </div>
    </motion.div>
  );
}
