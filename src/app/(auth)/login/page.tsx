"use client";

import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { Orbit, Eye, EyeOff, ChefHat, Utensils, Coffee, Pizza, Sandwich, IceCream, Store, User, Check } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { cn } from "@/lib/utils";
import { useAuth, isAdminEmail } from "@/lib/auth-context";
import { GoogleSignIn } from "@/components/ui/google-signin";
import { OtpVerify } from "@/components/ui/otp-verify";
import { restaurantService } from "@/services/restaurant.service";
import { userService } from "@/services/user.service";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/lib/firebase";

const floatingIcons = [
  { Icon: ChefHat, x: "15%", y: "20%", delay: 0, size: 40 },
  { Icon: Utensils, x: "75%", y: "15%", delay: 0.5, size: 36 },
  { Icon: Coffee, x: "80%", y: "60%", delay: 1, size: 32 },
  { Icon: Pizza, x: "10%", y: "70%", delay: 1.5, size: 38 },
  { Icon: Sandwich, x: "60%", y: "80%", delay: 2, size: 34 },
  { Icon: IceCream, x: "30%", y: "85%", delay: 2.5, size: 30 },
];

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showOtp, setShowOtp] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [role, setRole] = useState<"restaurant" | "customer" | null>(null);
  const router = useRouter();
  const { setRole: setAuthRole, setUser: setAuthUser } = useAuth();

  const validate = () => {
    const e: typeof errors = {};
    if (!email.trim()) e.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = "Invalid email address";
    if (!password) e.password = "Password is required";
    else if (password.length < 6) e.password = "At least 6 characters";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleGoogleSuccess = async (data: { uid: string; name: string; email: string }) => {
    const r = role || "restaurant";
    setAuthRole(r);
    setAuthUser({ uid: data.uid, name: data.name, email: data.email });
    await userService.create({ firebase_uid: data.uid, email: data.email, name: data.name, role: r });
    toast.success("Welcome back!");
    if (isAdminEmail(data.email)) {
      router.push("/admin");
    } else if (r === "customer") {
      router.push("/c/home");
    } else {
      const existing = await restaurantService.getByOwnerUid(data.uid);
      router.push(existing ? "/dashboard" : "/onboarding");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setShowOtp(true);
  };

  const handleOtpVerified = async () => {
    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const uid = userCredential.user.uid;
      const r = role || "restaurant";
      const nameFromEmail = email.split("@")[0].replace(/[._-]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
      await userService.create({ firebase_uid: uid, email, name: nameFromEmail, role: r });
      setAuthRole(r);
      setAuthUser({ uid, name: nameFromEmail, email });
      toast.success("Welcome back!");
      if (isAdminEmail(email)) {
        router.push("/admin");
      } else if (r === "customer") {
        router.push("/c/home");
      } else {
        const existing = await restaurantService.getByOwnerUid(uid);
        router.push(existing ? "/dashboard" : "/onboarding");
      }
    } catch {
      const nameFromEmail = email.split("@")[0].replace(/[._-]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
      const r = role || "restaurant";
      setAuthRole(r);
      setAuthUser({ uid: "local-" + email, name: nameFromEmail, email });
      toast.success("Welcome back!");
      if (r === "customer") {
        router.push("/c/home");
      } else {
        router.push("/onboarding");
      }
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (field: string) =>
    cn(
      "w-full px-4 py-3 rounded-xl bg-white/[0.04] border text-sm outline-none transition-all duration-300 placeholder:text-muted-foreground/60",
      "focus:border-accent focus:bg-white/[0.06] focus:ring-2 focus:ring-accent/10",
      errors[field as keyof typeof errors] ? "border-danger" : "border-white/10"
    );

  return (
    <div className="min-h-screen flex overflow-hidden">
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-accent/20 via-accent/5 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
        <div className="absolute top-20 left-20 w-72 h-72 bg-accent/10 rounded-full blur-[80px] animate-float" />
        <div className="absolute bottom-32 right-20 w-56 h-56 bg-accent/8 rounded-full blur-[60px] animate-float" style={{ animationDelay: "1s" }} />
        <div className="absolute top-1/2 left-1/3 w-40 h-40 bg-orange-400/8 rounded-full blur-[50px] animate-float" style={{ animationDelay: "2s" }} />

        {floatingIcons.map(({ Icon, x, y, delay, size }, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 + delay, type: "spring", stiffness: 200 }}
            className="absolute"
            style={{ left: x, top: y }}
          >
            <div className="w-14 h-14 rounded-2xl bg-white/[0.06] backdrop-blur-sm border border-white/10 flex items-center justify-center animate-float" style={{ animationDelay: `${delay}s` }}>
              <Icon className="text-accent/60" style={{ width: size * 0.6, height: size * 0.6 }} />
            </div>
          </motion.div>
        ))}

        <div className="relative z-10 flex flex-col items-center justify-center w-full p-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-center max-w-md"
          >
            <div className="w-20 h-20 rounded-3xl gradient-accent flex items-center justify-center mx-auto mb-8 shadow-lg shadow-accent/20">
              <Orbit className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-4xl font-bold mb-4 leading-tight">
              The Art of<br />
              <span className="gradient-text italic">Restaurant</span> Management
            </h2>
            <p className="text-muted-foreground text-sm leading-relaxed mb-8">
              Craft extraordinary dining experiences with premium tools built for modern restaurants.
              Made with precision, zero shortcuts.
            </p>
            <div className="flex items-center justify-center gap-8 text-center">
              <div>
                <p className="text-2xl font-bold gradient-text">500+</p>
                <p className="text-xs text-muted-foreground mt-1">Restaurants</p>
              </div>
              <div className="w-px h-10 bg-white/10" />
              <div>
                <p className="text-2xl font-bold gradient-text">4.9★</p>
                <p className="text-xs text-muted-foreground mt-1">Rating</p>
              </div>
              <div className="w-px h-10 bg-white/10" />
              <div>
                <p className="text-2xl font-bold gradient-text">12yr</p>
                <p className="text-xs text-muted-foreground mt-1">Experience</p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center px-6 py-12 lg:px-12 relative">
        <div className="absolute top-1/3 right-1/4 w-[400px] h-[400px] bg-accent/5 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-1/4 left-1/3 w-[300px] h-[300px] bg-accent/3 rounded-full blur-[100px] pointer-events-none" />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative w-full max-w-md"
        >
          <Link href="/" className="flex items-center justify-center gap-3 mb-8 lg:hidden">
            <img src="/logo.jpeg" alt="OrbitDine logo" className="w-10 h-10 rounded-xl object-cover" />
            <span className="text-xl font-bold">OrbitDine</span>
          </Link>

          <AnimatePresence mode="wait">
            {!showOtp ? (
              <motion.div
                key="login-form"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ delay: 0.2 }}
              >
                <div className="mb-8">
                  <h1 className="text-3xl font-bold mb-2">Welcome back</h1>
                  <p className="text-muted-foreground text-sm">Sign in to your account to continue</p>
                </div>

                <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] backdrop-blur-sm p-8">
                  <div className="grid grid-cols-2 gap-3 mb-6">
                    <button
                      onClick={() => setRole("restaurant")}
                      className={cn(
                        "relative flex flex-col items-center gap-2 p-4 rounded-xl border transition-all duration-200",
                        role === "restaurant"
                          ? "border-accent/40 bg-accent/10"
                          : "border-white/[0.06] bg-white/[0.02] hover:border-white/15"
                      )}
                    >
                      {role === "restaurant" && (
                        <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-accent flex items-center justify-center">
                          <Check className="w-2.5 h-2.5 text-white" />
                        </div>
                      )}
                      <Store className={cn("w-5 h-5", role === "restaurant" ? "text-accent" : "text-muted-foreground")} />
                      <span className="text-xs font-medium">Restaurant</span>
                    </button>
                    <button
                      onClick={() => setRole("customer")}
                      className={cn(
                        "relative flex flex-col items-center gap-2 p-4 rounded-xl border transition-all duration-200",
                        role === "customer"
                          ? "border-accent/40 bg-accent/10"
                          : "border-white/[0.06] bg-white/[0.02] hover:border-white/15"
                      )}
                    >
                      {role === "customer" && (
                        <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-accent flex items-center justify-center">
                          <Check className="w-2.5 h-2.5 text-white" />
                        </div>
                      )}
                      <User className={cn("w-5 h-5", role === "customer" ? "text-accent" : "text-muted-foreground")} />
                      <span className="text-xs font-medium">Customer</span>
                    </button>
                  </div>

                  <GoogleSignIn
                    onSuccess={handleGoogleSuccess}
                    text="Continue with Google"
                    mode="signin"
                  />

                  <div className="relative mb-6">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-white/10" />
                    </div>
                    <div className="relative flex justify-center text-xs">
                      <span className="px-4 text-muted-foreground/80 bg-white/[0.02]">or sign in with email</span>
                    </div>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <label className="text-xs font-medium text-muted-foreground/80 mb-2 block uppercase tracking-wider">Email</label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => { setEmail(e.target.value); setErrors((p) => ({ ...p, email: undefined })); }}
                        placeholder="you@email.com"
                        className={inputClass("email")}
                      />
                      {errors.email && <p className="text-[11px] text-danger mt-1.5">{errors.email}</p>}
                    </div>

                    <div>
                      <label className="text-xs font-medium text-muted-foreground/80 mb-2 block uppercase tracking-wider">Password</label>
                      <div className="relative">
                        <input
                          type={showPassword ? "text" : "password"}
                          value={password}
                          onChange={(e) => { setPassword(e.target.value); setErrors((p) => ({ ...p, password: undefined })); }}
                          placeholder="Enter your password"
                          className={cn(inputClass("password"), "pr-11")}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground/60 hover:text-muted-foreground transition-colors"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                      {errors.password && <p className="text-[11px] text-danger mt-1.5">{errors.password}</p>}
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3.5 rounded-xl gradient-accent text-white text-sm font-semibold hover:shadow-lg hover:shadow-accent/20 transition-all duration-300 flex items-center justify-center gap-2 active:scale-[0.98] mt-2"
                    >
                      Send Verification Code
                    </button>
                  </form>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="otp-form"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="rounded-2xl border border-white/[0.06] bg-white/[0.02] backdrop-blur-sm p-8"
              >
                <OtpVerify
                  email={email}
                  onVerified={handleOtpVerified}
                  onBack={() => setShowOtp(false)}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {!showOtp && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-sm text-muted-foreground/80 text-center mt-8"
            >
              Don&apos;t have an account?{" "}
              <Link href="/signup" className="text-accent hover:text-accent-hover transition-colors font-medium">
                Get started free
              </Link>
            </motion.p>
          )}
        </motion.div>
      </div>
    </div>
  );
}
