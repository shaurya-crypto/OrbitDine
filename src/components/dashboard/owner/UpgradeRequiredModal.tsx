"use client";

import { useState, useEffect } from "react";
import { X, Lock, ArrowUpRight, Crown } from "lucide-react";
import { createPortal } from "react-dom";

export function UpgradeRequiredModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [featureInfo, setFeatureInfo] = useState<{ title: string; desc: string; planRequired: string } | null>(null);

  useEffect(() => {
    const handleUpgradeEvent = (e: CustomEvent) => {
      setFeatureInfo(e.detail);
      setIsOpen(true);
    };

    window.addEventListener("show-upgrade-modal" as any, handleUpgradeEvent);
    return () => window.removeEventListener("show-upgrade-modal" as any, handleUpgradeEvent);
  }, []);

  if (!isOpen) return null;

  const content = (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div 
        className="bg-surface border border-border w-full max-w-md rounded-[2rem] p-8 relative shadow-2xl animate-in fade-in zoom-in-95 duration-200"
      >
        <button 
          onClick={() => setIsOpen(false)}
          className="absolute top-6 right-6 text-text-tertiary hover:text-text-primary transition-colors bg-base p-2 rounded-full"
        >
          <X size={20} />
        </button>

        <div className="w-16 h-16 rounded-2xl bg-orange-500/10 text-orange-500 flex items-center justify-center mb-6">
          <Lock size={32} />
        </div>

        <h2 className="text-2xl font-bold text-text-primary mb-2">Upgrade Required</h2>
        <p className="text-text-secondary mb-6 leading-relaxed">
          {featureInfo?.desc || "You've hit a limit or tried to access a premium feature. Please upgrade your plan to unlock this capability."}
        </p>

        <div className="bg-base border border-border rounded-2xl p-5 mb-8">
          <div className="flex items-center gap-3 mb-4">
             <Crown className="w-5 h-5 text-accent" />
             <span className="font-semibold text-text-primary">Plan Requirement</span>
          </div>
          <div className="flex items-center justify-between text-sm">
             <span className="text-text-secondary">Required Plan:</span>
             <span className="font-bold text-text-primary px-3 py-1 bg-surface rounded-lg">{featureInfo?.planRequired || "Premium"}</span>
          </div>
        </div>

        <div className="flex gap-3">
          <button 
            onClick={() => setIsOpen(false)}
            className="flex-1 py-3.5 px-4 rounded-xl font-medium text-text-primary bg-base border border-border hover:bg-hover transition-colors"
          >
            Maybe Later
          </button>
          <a 
            href="/dashboard/owner/billing"
            className="flex-1 py-3.5 px-4 rounded-xl font-semibold text-white bg-accent hover:bg-accent/90 transition-all flex items-center justify-center gap-2 shadow-lg shadow-accent/20"
          >
            View Plans <ArrowUpRight size={16} />
          </a>
        </div>
      </div>
    </div>
  );

  return createPortal(content, document.body);
}

// Helper to trigger it from anywhere
export const triggerUpgradeModal = (title: string, desc: string, planRequired: string = "Pro") => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("show-upgrade-modal", { detail: { title, desc, planRequired } }));
  }
};
