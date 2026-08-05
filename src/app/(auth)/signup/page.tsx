"use client";

import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { Orbit, Check, Store, User, ArrowRight, ArrowLeft, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { cn } from "@/lib/utils";
import { useAuth, isAdminEmail } from "@/lib/auth-context";
import { GoogleSignIn } from "@/components/ui/google-signin";
import { OtpVerify } from "@/components/ui/otp-verify";
import { userService } from "@/services/user.service";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/lib/firebase";

type AccountType = "customer" | "restaurant" | null;

const features = [
  { icon: "📊", title: "Live Dashboard", desc: "Real-time revenue, orders, and analytics at a glance" },
  { icon: "🍳", title: "Kitchen Display", desc: "Streamline orders from screen to plate" },
  { icon: "📋", title: "Menu Management", desc: "Full CRUD with categories, pricing, and availability" },
  { icon: "👥", title: "Staff Tracking", desc: "Monitor shifts, performance, and activity in real time" },
];

export default function SignupPage() {
  const [step, setStep] = useState(1);
  const [accountType, setAccountType] = useState<AccountType>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showOtp, setShowOtp] = useState(false);
  const router = useRouter();
  const { setRole: setAuthRole, setUser: setAuthUser } = useAuth();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [restaurantName, setRestaurantName] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleGoogleSuccess = async (data: { uid: string; name: string; email: string }) => {
    const r = accountType || "restaurant";
    setAuthRole(r);
    setAuthUser({ uid: data.uid, name: data.name, email: data.email });
    await userService.create({ firebase_uid: data.uid, email: data.email, name: data.name, role: r });
    toast.success("Welcome to OrbitDine!");
    if (isAdminEmail(data.email)) {
      router.push("/admin");
    } else {
      router.push(r === "customer" ? "/c/home" : "/onboarding");
    }
  };

  const handleContinue = () => {
    if (!accountType) {
      toast.error("Please select an account type");
      return;
    }
    setStep(2);
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!firstName.trim()) e.firstName = "Required";
    if (!lastName.trim()) e.lastName = "Required";
    if (!email.trim()) e.email = "Required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = "Invalid email";
    if (!password) e.password = "Required";
    else if (password.length < 8) e.password = "At least 8 characters";
    if (accountType === "restaurant" && !restaurantName.trim()) e.restaurantName = "Required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setShowOtp(true);
  };

  const handleOtpVerified = async () => {
    setLoading(true);
    const name = `${firstName} ${lastName}`.trim();
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const uid = userCredential.user.uid;
      await userService.create({
        firebase_uid: uid,
        email,
        name,
        role: accountType || "customer",
      });
      setAuthRole(accountType || "restaurant");
      setAuthUser({
        uid,
        name,
        email,
        restaurantName: accountType === "restaurant" ? restaurantName : undefined,
      });
      toast.success("Account created! Welcome to OrbitDine");
      if (isAdminEmail(email)) {
        router.push("/admin");
      } else {
        router.push(accountType === "customer" ? "/c/home" : "/onboarding");
      }
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Sign up failed. Please try again.";
      toast.error(message.includes("already in use") ? "An account already exists with this email. Try signing in instead." : message);
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (field: string) =>
    cn(
      "w-full px-4 py-3 rounded-xl bg-white/[0.04] border text-sm outline-none transition-all duration-300 placeholder:text-muted-foreground/60",
      "focus:border-accent focus:bg-white/[0.06] focus:ring-2 focus:ring-accent/10",
      errors[field] ? "border-danger" : "border-white/10"
    );

  return (
    <div className="min-h-screen flex overflow-hidden">
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-accent/20 via-accent/5 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
        <div className="absolute top-20 left-20 w-72 h-72 bg-accent/10 rounded-full blur-[80px] animate-float" />
        <div className="absolute bottom-32 right-20 w-56 h-56 bg-accent/8 rounded-full blur-[60px] animate-float" style={{ animationDelay: "1s" }} />
        <div className="absolute top-1/2 left-1/3 w-40 h-40 bg-orange-400/8 rounded-full blur-[50px] animate-float" style={{ animationDelay: "2s" }} />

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
              Start Your<br />
              <span className="gradient-text italic">Restaurant</span> Journey
            </h2>
            <p className="text-muted-foreground text-sm leading-relaxed mb-10">
              Join hundreds of restaurants already using OrbitDine to
              transform their operations and delight customers.
            </p>
            <div className="space-y-4 text-left">
              {features.map((f, i) => (
                <motion.div
                  key={f.title}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + i * 0.15 }}
                  className="flex items-start gap-4 p-4 rounded-xl bg-white/[0.04] border border-white/[0.06] backdrop-blur-sm"
                >
                  <span className="text-2xl flex-shrink-0">{f.icon}</span>
                  <div>
                    <p className="text-sm font-semibold mb-0.5">{f.title}</p>
                    <p className="text-xs text-muted-foreground leading-relaxed">{f.desc}</p>
                  </div>
                </motion.div>
              ))}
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
            {step === 1 && !showOtp && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <div className="mb-8">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="px-2.5 py-1 rounded-full bg-accent/10 text-accent text-[10px] font-bold uppercase tracking-wider">Step 1 of 2</span>
                  </div>
                  <h1 className="text-3xl font-bold mb-2">Create your account</h1>
                  <p className="text-muted-foreground text-sm">Join OrbitDine and transform your restaurant</p>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-6">
                  <button
                    onClick={() => setAccountType("customer")}
                    className={cn(
                      "relative flex flex-col items-center gap-3 p-6 rounded-2xl border transition-all duration-300 group",
                      accountType === "customer"
                        ? "border-accent/40 bg-accent/10 shadow-lg shadow-accent/5"
                        : "border-white/[0.06] bg-white/[0.02] hover:border-white/15 hover:bg-white/[0.04]"
                    )}
                  >
                    {accountType === "customer" && (
                      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute top-3 right-3 w-5 h-5 rounded-full bg-accent flex items-center justify-center">
                        <Check className="w-3 h-3 text-white" />
                      </motion.div>
                    )}
                    <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-300", accountType === "customer" ? "bg-accent text-white" : "bg-white/[0.06] text-muted-foreground group-hover:bg-white/[0.08]")}>
                      <User className="w-6 h-6" />
                    </div>
                    <span className="text-sm font-semibold">Customer</span>
                    <span className="text-[11px] text-muted-foreground text-center leading-relaxed">Browse menus & order food</span>
                  </button>

                  <button
                    onClick={() => setAccountType("restaurant")}
                    className={cn(
                      "relative flex flex-col items-center gap-3 p-6 rounded-2xl border transition-all duration-300 group",
                      accountType === "restaurant"
                        ? "border-accent/40 bg-accent/10 shadow-lg shadow-accent/5"
                        : "border-white/[0.06] bg-white/[0.02] hover:border-white/15 hover:bg-white/[0.04]"
                    )}
                  >
                    {accountType === "restaurant" && (
                      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute top-3 right-3 w-5 h-5 rounded-full bg-accent flex items-center justify-center">
                        <Check className="w-3 h-3 text-white" />
                      </motion.div>
                    )}
                    <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-300", accountType === "restaurant" ? "bg-accent text-white" : "bg-white/[0.06] text-muted-foreground group-hover:bg-white/[0.08]")}>
                      <Store className="w-6 h-6" />
                    </div>
                    <span className="text-sm font-semibold">Restaurant</span>
                    <span className="text-[11px] text-muted-foreground text-center leading-relaxed">Manage your business</span>
                  </button>
                </div>

                <div className="relative mb-6">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-white/10" />
                  </div>
                  <div className="relative flex justify-center text-xs">
                    <span className="px-4 text-muted-foreground/80 bg-white/[0.02]">or continue with</span>
                  </div>
                </div>

                <GoogleSignIn
                  onSuccess={handleGoogleSuccess}
                  text="Continue with Google"
                  mode="signup"
                />

                <button
                  onClick={handleContinue}
                  disabled={!accountType}
                  className="w-full py-3.5 rounded-xl gradient-accent text-white text-sm font-semibold hover:shadow-lg hover:shadow-accent/20 transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:shadow-none active:scale-[0.98]"
                >
                  Continue
                  <ArrowRight className="w-4 h-4" />
                </button>
              </motion.div>
            )}

            {step === 2 && !showOtp && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
              >
                <div className="flex items-center justify-between mb-3">
                  <button onClick={() => setStep(1)} className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors group">
                    <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" /> Back
                  </button>
                  <span className="px-2.5 py-1 rounded-full bg-accent/10 text-accent text-[10px] font-bold uppercase tracking-wider">Step 2 of 2</span>
                </div>

                <div className="mb-8">
                  <h1 className="text-3xl font-bold mb-2">
                    {accountType === "restaurant" ? "Restaurant details" : "Your details"}
                  </h1>
                  <p className="text-muted-foreground text-sm">
                    {accountType === "restaurant" ? "Tell us about your restaurant" : "Almost done!"}
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-medium text-muted-foreground/80 mb-2 block uppercase tracking-wider">First Name</label>
                      <input value={firstName} onChange={(e) => { setFirstName(e.target.value); setErrors((p) => ({ ...p, firstName: "" })); }} placeholder="John" className={inputClass("firstName")} />
                      {errors.firstName && <p className="text-[11px] text-danger mt-1.5">{errors.firstName}</p>}
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted-foreground/80 mb-2 block uppercase tracking-wider">Last Name</label>
                      <input value={lastName} onChange={(e) => { setLastName(e.target.value); setErrors((p) => ({ ...p, lastName: "" })); }} placeholder="Doe" className={inputClass("lastName")} />
                      {errors.lastName && <p className="text-[11px] text-danger mt-1.5">{errors.lastName}</p>}
                    </div>
                  </div>

                  {accountType === "restaurant" && (
                    <div>
                      <label className="text-xs font-medium text-muted-foreground/80 mb-2 block uppercase tracking-wider">Restaurant Name</label>
                      <input value={restaurantName} onChange={(e) => { setRestaurantName(e.target.value); setErrors((p) => ({ ...p, restaurantName: "" })); }} placeholder="The Golden Fork" className={inputClass("restaurantName")} />
                      {errors.restaurantName && <p className="text-[11px] text-danger mt-1.5">{errors.restaurantName}</p>}
                    </div>
                  )}

                  <div>
                    <label className="text-xs font-medium text-muted-foreground/80 mb-2 block uppercase tracking-wider">Email</label>
                    <input type="email" value={email} onChange={(e) => { setEmail(e.target.value); setErrors((p) => ({ ...p, email: "" })); }} placeholder="you@email.com" className={inputClass("email")} />
                    {errors.email && <p className="text-[11px] text-danger mt-1.5">{errors.email}</p>}
                  </div>

                  <div>
                    <label className="text-xs font-medium text-muted-foreground/80 mb-2 block uppercase tracking-wider">Password</label>
                    <div className="relative">
                      <input type={showPassword ? "text" : "password"} value={password} onChange={(e) => { setPassword(e.target.value); setErrors((p) => ({ ...p, password: "" })); }} placeholder="Min. 8 characters" className={cn(inputClass("password"), "pr-11")} />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground/60 hover:text-muted-foreground transition-colors">
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {errors.password && <p className="text-[11px] text-danger mt-1.5">{errors.password}</p>}
                  </div>

                  <button type="submit" className="w-full py-3.5 rounded-xl gradient-accent text-white text-sm font-semibold hover:shadow-lg hover:shadow-accent/20 transition-all duration-300 flex items-center justify-center gap-2 active:scale-[0.98] mt-2">
                    Send Verification Code
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              </motion.div>
            )}

            {showOtp && (
              <motion.div
                key="otp"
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
              Already have an account?{" "}
              <Link href="/login" className="text-accent hover:text-accent-hover transition-colors font-medium">
                Sign in
              </Link>
            </motion.p>
          )}
        </motion.div>
      </div>
    </div>
  );
}
