"use client";

import Link from "next/link";
import { Menu, X, Sun, Moon, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from "framer-motion";
import { useTheme } from "@/lib/theme-context";
import gsap from "gsap";
import StarBorder from "@/components/ui/StarBorder";
import StaggeredMenu, {
  StaggeredMenuItem,
  StaggeredMenuSocialItem,
  StaggeredMenuHandle,
} from "@/components/ui/StaggeredMenu";
import { cn } from "@/lib/utils";

type NavItem = {
  label: string;
  href?: string;
  sectionId?: string;
  dropdown?: boolean;
};

const navItems: NavItem[] = [
  { label: "Explore", href: "#explore", sectionId: "explore" },
  { label: "Features", href: "#features", sectionId: "features" },
  { label: "Solutions", dropdown: true },
  { label: "About", href: "#about", sectionId: "about" },
  { label: "Contact", href: "/contact" },
];

const solutions = [
  { label: "QR Ordering", href: "/restaurant-qr-ordering-system" },
  { label: "Digital Menu", href: "/digital-menu-software" },
  { label: "Kitchen Display (KDS)", href: "/kitchen-display-system" },
  { label: "Analytics", href: "/restaurant-analytics" },
  { label: "POS Alternative", href: "/restaurant-pos-alternative" },
  { label: "Management", href: "/restaurant-management-software" },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [solutionsOpen, setSolutionsOpen] = useState(false);
  const [active, setActive] = useState("");
  const { theme, toggle } = useTheme();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<StaggeredMenuHandle>(null);

  const menuItems: StaggeredMenuItem[] = [
    { label: "Explore", link: "/#explore" },
    { label: "Features", link: "/#features" },
    ...solutions.map((s) => ({ label: s.label, link: s.href })),
    { label: "Pricing", link: "/pricing" },
    { label: "About", link: "/#about" },
    { label: "Contact", link: "/contact" },
  ];

  const menuSocials: StaggeredMenuSocialItem[] = [
    { label: "Start Free", link: "/signup" },
    { label: "Login", link: "/login" },
  ];

  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrolled(latest > 20);
  });

  useEffect(() => {
    const ctx = gsap.context(() => {
      const items = navRef.current?.querySelectorAll(".nav-item");
      if (items) {
        gsap.from(items, {
          y: -20,
          opacity: 0,
          duration: 0.6,
          stagger: 0.06,
          ease: "power3.out",
          delay: 0.2,
        });
      }
    }, navRef);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const observers = navItems.map((link) => {
      const el = document.getElementById(link.sectionId ?? "");
      if (!el) return null;
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActive(link.sectionId ?? "");
        },
        { rootMargin: "-40% 0px -55% 0px" }
      );
      obs.observe(el);
      return obs;
    });
    return () => observers.forEach((o) => o?.disconnect());
  }, []);

  const isActive = (item: NavItem) => (item.sectionId ? active === item.sectionId : false);

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="fixed top-0 left-0 right-0 z-[100]"
    >
      <div
        className={`absolute inset-0 transition-all duration-500 ${
          scrolled
            ? "bg-background/60 backdrop-blur-2xl border-b border-border/60 shadow-[0_4px_30px_rgba(0,0,0,0.12)]"
            : "bg-background/30 backdrop-blur-xl border-b border-border/30"
        }`}
      />

      <div ref={navRef} className="relative z-50 max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" onClick={() => menuRef.current?.close()} className="nav-item flex items-center gap-3 group">
          <img src="/logo.jpeg" alt="OrbitDine logo" className="w-8 h-8 rounded-lg object-cover" />
          <span className="font-bold text-lg tracking-tight">OrbitDine</span>
        </Link>

        <div className="hidden md:flex items-center gap-7 absolute left-1/2 -translate-x-1/2">
          {navItems.map((item) =>
            item.dropdown ? (
              <div
                key={item.label}
                className="relative"
                onMouseEnter={() => setSolutionsOpen(true)}
                onMouseLeave={() => setSolutionsOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => setSolutionsOpen((v) => !v)}
                  className="nav-item relative flex items-center gap-1 text-sm transition-colors duration-300 group"
                  aria-expanded={solutionsOpen}
                >
                  {item.label}
                  <ChevronDown
                    className={cn("w-3.5 h-3.5 transition-transform duration-300", solutionsOpen && "rotate-180")}
                  />
                  <span
                    className={cn(
                      "absolute -bottom-0.5 left-0 h-px bg-accent transition-all duration-300",
                      solutionsOpen ? "w-full" : "w-0 group-hover:w-full"
                    )}
                  />
                </button>
                <AnimatePresence>
                  {solutionsOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.98 }}
                      transition={{ duration: 0.15 }}
                      className="absolute left-1/2 -translate-x-1/2 top-full pt-3"
                    >
                      <div className="w-56 rounded-xl bg-card border border-border shadow-2xl shadow-black/40 p-2">
                        {solutions.map((s) => (
                          <Link
                            key={s.label}
                            href={s.href}
                            className="block px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-card-hover transition-colors"
                          >
                            {s.label}
                          </Link>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link
                key={item.label}
                href={item.href ?? "/"}
                className={cn(
                  "nav-item relative text-sm transition-colors duration-300 group",
                  isActive(item) ? "text-accent font-medium" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {item.label}
                <span
                  className={cn(
                    "absolute -bottom-0.5 left-0 h-px bg-accent transition-all duration-300",
                    isActive(item) ? "w-full" : "w-0 group-hover:w-full"
                  )}
                />
              </Link>
            )
          )}
        </div>

        <div className="hidden md:flex items-center gap-3">
          <Link
            href="/pricing"
            className="nav-item px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            Pricing
          </Link>
          <button
            onClick={toggle}
            className="w-9 h-9 rounded-xl bg-card border border-border flex items-center justify-center hover:bg-card-hover transition-colors"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <Sun className="w-4 h-4 text-muted-foreground" /> : <Moon className="w-4 h-4 text-muted-foreground" />}
          </button>
          <Link href="/login" className="px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            Login
          </Link>
          <StarBorder as={Link} href="/signup" color="#FF7A00" speed="6s" thickness={3} className="star-border-container--sm">
            Start Free
          </StarBorder>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <button onClick={toggle} className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-white/5 transition-colors" aria-label="Toggle theme">
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            onClick={() => menuRef.current?.toggle()}
            className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-white/5 transition-colors"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <div className="md:hidden">
        <StaggeredMenu
          ref={menuRef}
          position="right"
          isFixed
          hideHeader
          closeOnClickAway={false}
          className="sm-nav"
          items={menuItems}
          socialItems={menuSocials}
          colors={["#FF7A00", "#D65B00", "#8A3A00", "#4A1E00"]}
          accentColor="#FF7A00"
          onMenuOpen={() => setMobileOpen(true)}
          onMenuClose={() => setMobileOpen(false)}
        />
      </div>
    </motion.nav>
  );
}
