"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Users, Clock, Utensils } from "lucide-react";

type TableStatus = "available" | "occupied" | "reserved" | "bill-pending";

type TableInfo = {
  id: string;
  status: TableStatus;
  guests: number;
  seatedAt: string;
  orderTotal: number;
};

const STATUSES: TableStatus[] = ["available", "occupied", "reserved", "bill-pending"];

const STATUS_CONFIG: Record<TableStatus, { label: string; color: string; bg: string; border: string }> = {
  available: { label: "Available", color: "text-success", bg: "bg-success/10", border: "border-success/20" },
  occupied: { label: "Occupied", color: "text-danger", bg: "bg-danger/10", border: "border-danger/20" },
  reserved: { label: "Reserved", color: "text-warning", bg: "bg-warning/10", border: "border-warning/20" },
  "bill-pending": { label: "Bill Pending", color: "text-info", bg: "bg-info/10", border: "border-info/20" },
};

function genTables(): TableInfo[] {
  return Array.from({ length: 32 }, (_, i) => {
    const status = STATUSES[Math.floor(Math.random() * 4)];
    return {
      id: `T${String(i + 1).padStart(2, "0")}`,
      status,
      guests: status === "available" ? 0 : Math.floor(1 + Math.random() * 6),
      seatedAt: status === "available" ? "" : `${Math.floor(5 + Math.random() * 90)} min ago`,
      orderTotal: status === "available" ? 0 : Math.floor(15 + Math.random() * 180),
    };
  });
}

export function TableGrid() {
  const [tables, setTables] = useState<TableInfo[]>([]);
  const [selectedTable, setSelectedTable] = useState<TableInfo | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setTables(genTables());
  }, []);

  // Slowly shift table statuses to simulate real-time changes
  useEffect(() => {
    if (!mounted) return;
    const iv = setInterval(() => {
      setTables((prev) => {
        const next = [...prev];
        const idx = Math.floor(Math.random() * next.length);
        const newStatus = STATUSES[Math.floor(Math.random() * 4)];
        next[idx] = {
          ...next[idx],
          status: newStatus,
          guests: newStatus === "available" ? 0 : Math.floor(1 + Math.random() * 6),
          seatedAt: newStatus === "available" ? "" : `${Math.floor(1 + Math.random() * 30)} min ago`,
          orderTotal: newStatus === "available" ? 0 : Math.floor(15 + Math.random() * 180),
        };
        return next;
      });
    }, 5000);
    return () => clearInterval(iv);
  }, [mounted]);

  const counts = tables.reduce(
    (acc, t) => {
      acc[t.status]++;
      return acc;
    },
    { available: 0, occupied: 0, reserved: 0, "bill-pending": 0 }
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="card-gradient rounded-2xl border border-border p-6"
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-medium text-muted-foreground">Floor Plan</h3>
          <p className="text-2xl font-bold mt-1">{tables.length} Tables</p>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mb-4 flex-wrap">
        {(Object.entries(STATUS_CONFIG) as [TableStatus, typeof STATUS_CONFIG[TableStatus]][]).map(([key, cfg]) => (
          <div key={key} className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className={cn("w-2.5 h-2.5 rounded-full", cfg.bg, cfg.border, "border")} />
            {cfg.label} ({counts[key]})
          </div>
        ))}
      </div>

      {/* Table Grid */}
      <div className="grid grid-cols-8 gap-2">
        {tables.map((table) => {
          const cfg = STATUS_CONFIG[table.status];
          return (
            <button
              key={table.id}
              onClick={() => setSelectedTable(selectedTable?.id === table.id ? null : table)}
              className={cn(
                "relative aspect-square rounded-xl border flex flex-col items-center justify-center text-xs font-medium transition-all duration-200 hover:scale-105",
                cfg.bg,
                cfg.border,
                selectedTable?.id === table.id && "ring-2 ring-accent ring-offset-2 ring-offset-background"
              )}
            >
              <span className={cn("text-[10px] font-bold", cfg.color)}>{table.id}</span>
              {table.status !== "available" && (
                <span className="text-[8px] text-muted-foreground mt-0.5">{table.guests}p</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Selected Table Detail */}
      {selectedTable && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="mt-4 p-4 rounded-xl bg-white/[0.03] border border-border"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold", STATUS_CONFIG[selectedTable.status].bg, STATUS_CONFIG[selectedTable.status].color)}>
                <Utensils className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-semibold">{selectedTable.id}</p>
                <p className={cn("text-xs font-medium", STATUS_CONFIG[selectedTable.status].color)}>
                  {STATUS_CONFIG[selectedTable.status].label}
                </p>
              </div>
            </div>
            <div className="text-right">
              {selectedTable.status !== "available" && (
                <>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Users className="w-3 h-3" />
                    {selectedTable.guests} guests
                  </div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                    <Clock className="w-3 h-3" />
                    {selectedTable.seatedAt}
                  </div>
                </>
              )}
            </div>
            {selectedTable.orderTotal > 0 && (
              <p className="text-lg font-bold">${selectedTable.orderTotal}</p>
            )}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
