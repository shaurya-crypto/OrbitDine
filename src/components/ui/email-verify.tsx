"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Loader2, Mail, CheckCircle2, RefreshCw, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";
import { auth } from "@/lib/firebase";
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInWithEmailAndPassword,
  reload,
  type User,
} from "firebase/auth";

type EmailVerifyProps = {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  onVerified: (user: User) => void;
  onBack: () => void;
  mode: "signup" | "login";
};

export function EmailVerify({ email, password, firstName, lastName, onVerified, onBack, mode }: EmailVerifyProps) {
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(true);
  const [verified, setVerified] = useState(false);
  const [checking, setChecking] = useState(false);
  const [resendTimer, setResendTimer] = useState(30);
  const [user, setUser] = useState<User | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const sentRef = useRef(false);

  // Send verification email on mount
  useEffect(() => {
    if (sentRef.current) return;
    sentRef.current = true;
    handleSendVerification();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Resend timer
  useEffect(() => {
    if (resendTimer <= 0) return;
    const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendTimer]);

  // Cleanup poll on unmount
  useEffect(() => {
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, []);

  const handleSendVerification = async () => {
    setSending(true);
    try {
      if (mode === "signup") {
        // Create new user account
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const newUser = userCredential.user;

        // Send verification email (server-side)
        await sendEmailVerification(newUser, {
          url: window.location.origin,
        });

        setUser(newUser);
        toast.success("Verification email sent! Check your inbox.");
        startPolling(newUser);
      } else {
        // Login mode — sign in and check if already verified
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const loginUser = userCredential.user;

        if (loginUser.emailVerified) {
          // Already verified
          toast.success("Email already verified!");
          onVerified(loginUser);
          return;
        }

        // Not verified — send verification email
        await sendEmailVerification(loginUser, {
          url: window.location.origin,
        });

        setUser(loginUser);
        toast.success("Verification email sent! Check your inbox.");
        startPolling(loginUser);
      }
    } catch (error: unknown) {
      const err = error as { code?: string; message?: string };
      if (err.code === "auth/email-already-in-use") {
        // For signup — try login instead
        if (mode === "signup") {
          try {
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            const loginUser = userCredential.user;
            if (loginUser.emailVerified) {
              toast.success("Account already exists and verified. Logging in...");
              onVerified(loginUser);
              return;
            }
            await sendEmailVerification(loginUser, { url: window.location.origin });
            setUser(loginUser);
            toast.success("Verification email sent! Check your inbox.");
            startPolling(loginUser);
          } catch {
            toast.error("Wrong password for existing account.");
          }
        }
      } else if (err.code === "auth/wrong-password" || err.code === "auth/user-not-found" || err.code === "auth/invalid-credential") {
        toast.error("Invalid email or password.");
      } else {
        toast.error("Something went wrong. Please try again.");
      }
    }
    setSending(false);
  };

  const startPolling = (firebaseUser: User) => {
    // Poll every 3 seconds to check if email is verified
    pollRef.current = setInterval(async () => {
      try {
        await reload(firebaseUser);
        if (firebaseUser.emailVerified) {
          if (pollRef.current) clearInterval(pollRef.current);
          setVerified(true);
          toast.success("Email verified successfully!");
          setTimeout(() => onVerified(firebaseUser), 1500);
        }
      } catch {
        // Silently retry
      }
    }, 3000);
  };

  const handleCheckNow = async () => {
    if (!user) return;
    setChecking(true);
    try {
      await reload(user);
      if (user.emailVerified) {
        if (pollRef.current) clearInterval(pollRef.current);
        setVerified(true);
        toast.success("Email verified successfully!");
        setTimeout(() => onVerified(user), 1500);
      } else {
        toast.error("Email not verified yet. Check your inbox and click the link.");
      }
    } catch {
      toast.error("Could not check status. Try again.");
    }
    setChecking(false);
  };

  const handleResend = async () => {
    if (!user) return;
    setResendTimer(30);
    try {
      await sendEmailVerification(user, { url: window.location.origin });
      toast.success("New verification email sent!");
    } catch {
      toast.error("Failed to resend. Try again.");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="space-y-6"
    >
      {/* Back button */}
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors group"
      >
        <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" /> Back
      </button>

      {/* Header */}
      <div className="text-center">
        {verified ? (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="w-16 h-16 rounded-full bg-success-muted flex items-center justify-center mx-auto mb-4"
          >
            <CheckCircle2 className="w-8 h-8 text-success" />
          </motion.div>
        ) : (
          <div className="w-16 h-16 rounded-2xl bg-accent/10 flex items-center justify-center mx-auto mb-4 relative">
            <Mail className="w-8 h-8 text-accent" />
            <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-white dark:bg-zinc-900 flex items-center justify-center border border-border">
              <ShieldCheck className="w-3.5 h-3.5 text-accent" />
            </div>
          </div>
        )}

        <h2 className="text-2xl font-bold mb-1">
          {verified ? "Email verified!" : "Check your email"}
        </h2>
        <p className="text-sm text-muted-foreground">
          {verified
            ? "Redirecting you now..."
            : "We sent a verification link to"
          }
        </p>
        {!verified && (
          <p className="text-sm font-medium text-foreground mt-0.5">{email}</p>
        )}
      </div>

      {/* Security badge */}
      {!verified && (
        <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-accent/5 border border-accent/10">
          <ShieldCheck className="w-4 h-4 text-accent flex-shrink-0" />
          <p className="text-xs text-muted-foreground">
            Server-side verified — cannot be bypassed from browser
          </p>
        </div>
      )}

      {/* Sending indicator */}
      {sending && (
        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground py-4">
          <Loader2 className="w-4 h-4 animate-spin text-accent" />
          Creating account and sending verification email...
        </div>
      )}

      {/* Actions */}
      {!sending && !verified && (
        <div className="space-y-3">
          {/* Open email inbox */}
          <button
            onClick={() => {
              const emailDomain = email.split("@")[1];
              if (emailDomain.includes("gmail")) {
                window.open("https://mail.google.com", "_blank");
              } else if (emailDomain.includes("outlook") || emailDomain.includes("hotmail")) {
                window.open("https://outlook.live.com", "_blank");
              } else if (emailDomain.includes("yahoo")) {
                window.open("https://mail.yahoo.com", "_blank");
              } else {
                toast("Open your email inbox and click the verification link.", { icon: "📧" });
              }
            }}
            className="w-full py-3 rounded-xl bg-accent/10 border border-accent/20 text-accent text-sm font-semibold hover:bg-accent/15 transition-all flex items-center justify-center gap-2"
          >
            <Mail className="w-4 h-4" /> Open Email Inbox
          </button>

          {/* I've verified button */}
          <button
            onClick={handleCheckNow}
            disabled={checking}
            className="w-full py-3.5 rounded-xl gradient-accent text-white text-sm font-semibold hover:shadow-lg hover:shadow-accent/20 transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50 active:scale-[0.98]"
          >
            {checking ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Checking...</>
            ) : (
              <><CheckCircle2 className="w-4 h-4" /> I&apos;ve Verified — Continue</>
            )}
          </button>

          {/* Resend */}
          <div className="text-center">
            {resendTimer > 0 ? (
              <p className="text-xs text-muted-foreground">
                Resend email in <span className="text-accent font-medium">{resendTimer}s</span>
              </p>
            ) : (
              <button
                onClick={handleResend}
                className="text-xs text-accent hover:text-accent-hover font-medium transition-colors flex items-center gap-1 mx-auto"
              >
                <RefreshCw className="w-3 h-3" /> Resend verification email
              </button>
            )}
          </div>
        </div>
      )}
    </motion.div>
  );
}
