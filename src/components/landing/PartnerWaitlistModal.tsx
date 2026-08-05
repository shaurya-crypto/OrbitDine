"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, CheckCircle } from "lucide-react";

const SHEETS_WEBHOOK_URL = process.env.NEXT_PUBLIC_SHEETS_WEBHOOK_URL || "";

interface PartnerWaitlistModalProps {
  open: boolean;
  onClose: () => void;
}

export default function PartnerWaitlistModal({ open, onClose }: PartnerWaitlistModalProps) {
  const [step, setStep] = useState<"form" | "success">("form");
  const [name, setName] = useState("");
  const [restaurant, setRestaurant] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!name.trim() || !restaurant.trim() || !email.trim()) {
      setError("Please fill in your name, restaurant name, and email.");
      return;
    }

    setSubmitting(true);

    const form = document.createElement("form");
    form.method = "POST";
    form.action = SHEETS_WEBHOOK_URL;
    form.target = "gsheet-iframe";
    form.style.display = "none";
    const fields = { name, restaurant, email, phone };
    (Object.keys(fields) as (keyof typeof fields)[]).forEach((k) => {
      const inp = document.createElement("input");
      inp.name = k;
      inp.value = fields[k];
      form.appendChild(inp);
    });
    const iframe = document.createElement("iframe");
    iframe.name = "gsheet-iframe";
    iframe.style.display = "none";
    document.body.appendChild(iframe);
    document.body.appendChild(form);
    form.submit();
    setTimeout(() => {
      document.body.removeChild(iframe);
      document.body.removeChild(form);
    }, 3000);

    setSubmitting(false);
    setStep("success");
    localStorage.setItem("partner_waitlist_submitted", "true");
  };

  const handleClose = () => {
    setStep("form");
    setName("");
    setRestaurant("");
    setEmail("");
    setPhone("");
    setError("");
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-6"
        >
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={handleClose} />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="relative w-full max-w-lg rounded-3xl border border-border/50 bg-background p-8 md:p-10 shadow-2xl"
          >
            <button
              onClick={handleClose}
              className="absolute top-4 right-4 w-8 h-8 rounded-xl flex items-center justify-center hover:bg-card-hover transition-colors"
              aria-label="Close"
            >
              <X className="w-4 h-4 text-muted-foreground" />
            </button>

            {step === "form" && (
              <>
                <div className="text-center mb-6">
                  <h2 className="text-2xl md:text-3xl font-bold mb-2">Join the Partner Waitlist</h2>
                  <p className="text-sm text-muted-foreground">
                    This program is for restaurant owners only. Fill in your details below and we&apos;ll keep you posted.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1 text-muted-foreground">Full Name</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Raj Patel"
                      className="w-full px-4 py-2.5 rounded-xl border border-border bg-card text-foreground placeholder:text-muted-foreground/40 text-sm outline-none focus:border-accent/50 transition-colors"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1 text-muted-foreground">Restaurant Name</label>
                    <input
                      type="text"
                      value={restaurant}
                      onChange={(e) => setRestaurant(e.target.value)}
                      placeholder="e.g. Spice Kitchen"
                      className="w-full px-4 py-2.5 rounded-xl border border-border bg-card text-foreground placeholder:text-muted-foreground/40 text-sm outline-none focus:border-accent/50 transition-colors"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1 text-muted-foreground">Email</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@restaurant.com"
                      className="w-full px-4 py-2.5 rounded-xl border border-border bg-card text-foreground placeholder:text-muted-foreground/40 text-sm outline-none focus:border-accent/50 transition-colors"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1 text-muted-foreground">Phone (optional)</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1 555-000-0000"
                      className="w-full px-4 py-2.5 rounded-xl border border-border bg-card text-foreground placeholder:text-muted-foreground/40 text-sm outline-none focus:border-accent/50 transition-colors"
                    />
                  </div>

                  {error && (
                    <p className="text-xs text-red-500">{error}</p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 rounded-xl gradient-accent text-white font-semibold text-sm hover:shadow-lg hover:shadow-accent/25 transition-all disabled:opacity-50"
                  >
                    {submitting ? "Submitting..." : "Join Waitlist"}
                  </button>
                </form>

                <p className="mt-4 text-xs text-center text-muted-foreground/50">
                  No spam, ever. We&apos;ll only reach out about the partner program launch.
                </p>
              </>
            )}

            {step === "success" && (
              <div className="text-center py-6">
                <div className="w-16 h-16 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-8 h-8 text-accent" />
                </div>
                <h2 className="text-2xl font-bold mb-2">You&apos;re on the list!</h2>
                <p className="text-sm text-muted-foreground mb-6">
                  Thanks{name ? `, ${name.split(" ")[0]}` : ""}! We&apos;ll reach out once the partner program launches.
                </p>
                <button
                  onClick={handleClose}
                  className="px-6 py-2.5 rounded-xl gradient-accent text-white font-semibold text-sm"
                >
                  Got it
                </button>
              </div>
            )}


          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
