"use client";

import { cn } from "@/lib/utils";
import { useState } from "react";
import { Plus, Minus } from "lucide-react";

interface NumberInputProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  className?: string;
}

export function NumberInput({ value, onChange, min = 0, max = 999, className }: NumberInputProps) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <button
        onClick={() => onChange(Math.max(min, value - 1))}
        className="w-8 h-8 rounded-lg bg-card border border-border flex items-center justify-center hover:border-border-hover transition-colors"
      >
        <Minus className="w-3 h-3" />
      </button>
      <span className="w-8 text-center text-sm font-medium">{value}</span>
      <button
        onClick={() => onChange(Math.min(max, value + 1))}
        className="w-8 h-8 rounded-lg bg-card border border-border flex items-center justify-center hover:border-border-hover transition-colors"
      >
        <Plus className="w-3 h-3" />
      </button>
    </div>
  );
}
