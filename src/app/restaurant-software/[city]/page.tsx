"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Check, X, Star } from "lucide-react";
import { useParams } from "next/navigation";

const cityData: Record<
  string,
  { name: string; state: string; restaurants: string; orders: string; testimonial: string; owner: string }
> = {
  delhi: {
    name: "Delhi",
    state: "NCR",
    restaurants: "120+",
    orders: "50,000+",
    testimonial:
      "OrbitDine transformed our restaurant operations. QR ordering alone reduced our wait times by 40%.",
    owner: "Rajesh Kumar, Owner – Delhi Spice Kitchen",
  },
  mumbai: {
    name: "Mumbai",
    state: "Maharashtra",
    restaurants: "150+",
    orders: "75,000+",
    testimonial:
      "Managing multiple outlets in Mumbai is seamless with OrbitDine. The analytics dashboard is a game changer.",
    owner: "Priya Sharma, Founder – Mumbai Street Bites",
  },
  bangalore: {
    name: "Bangalore",
    state: "Karnataka",
    restaurants: "180+",
    orders: "90,000+",
    testimonial:
      "As a tech-forward city, Bangalore demanded the best. OrbitDine delivered exactly that for our cloud kitchens.",
    owner: "Arjun Reddy, CEO – Bangalore Bistro Group",
  },
  hyderabad: {
    name: "Hyderabad",
    state: "Telangana",
    restaurants: "90+",
    orders: "40,000+",
    testimonial:
      "From biryani chains to fine dining, OrbitDine handles our diverse menu needs effortlessly.",
    owner: "Fatima Begum, Director – Hyderabad Biryani House",
  },
  pune: {
    name: "Pune",
    state: "Maharashtra",
    restaurants: "75+",
    orders: "35,000+",
    testimonial:
      "The kitchen display system revolutionized our workflow. Orders are faster and more accurate.",
    owner: "Sachin Patil, Owner – Pune Food Hub",
  },
  chennai: {
    name: "Chennai",
    state: "Tamil Nadu",
    restaurants: "85+",
    orders: "38,000+",
    testimonial:
      "OrbitDine's customer CRM helps us retain loyal customers with personalized offers. Our revenue grew 30%.",
    owner: "Lakshmi Iyer, Manager – Chennai Banana Leaf",
  },
  kolkata: {
    name: "Kolkata",
    state: "West Bengal",
    restaurants: "65+",
    orders: "28,000+",
    testimonial:
      "The digital menu feature is perfect for our seasonal specials. Updating it takes seconds.",
    owner: "Amit Banerjee, Owner – Kolkata Sweets & Savories",
  },
  ahmedabad: {
    name: "Ahmedabad",
    state: "Gujarat",
    restaurants: "70+",
    orders: "30,000+",
    testimonial:
      "OrbitDine is affordable yet powerful. Perfect for our growing restaurant chain in Gujarat.",
    owner: "Dhaval Mehta, Co-founder – Ahmedabad Thali Express",
  },
  jaipur: {
    name: "Jaipur",
    state: "Rajasthan",
    restaurants: "55+",
    orders: "22,000+",
    testimonial:
      "Our tourist-facing restaurant now accepts orders in multiple languages via OrbitDine. Brilliant feature!",
    owner: "Neha Singh, Owner – Jaipur Royal Kitchen",
  },
  chandigarh: {
    name: "Chandigarh",
    state: "Punjab",
    restaurants: "45+",
    orders: "18,000+",
    testimonial:
      "The staff management tools saved us hours every week. OrbitDine lets us focus on great food.",
    owner: "Gurpreet Singh, Owner – Chandigarh Dhaba Nights",
  },
};

const features = [
  {
    title: "QR Ordering",
    description: "Contactless QR code menus for effortless dine-in ordering.",
  },
  {
    title: "Digital Menu",
    description: "Beautiful, customizable digital menus updated in real time.",
  },
  {
    title: "Kitchen Display",
    description: "Streamline kitchen workflow with live order displays.",
  },
  {
    title: "Analytics",
    description: "Deep insights into sales, peak hours, and top dishes.",
  },
  {
    title: "Staff Management",
    description: "Scheduling, roles, and performance tracking in one place.",
  },
  {
    title: "Customer CRM",
    description: "Build loyalty with personalized offers and customer profiles.",
  },
];

const navLinks = [
  { label: "Features", href: "#features" },
  { label: "Pricing", href: "#pricing" },
  { label: "About", href: "#about" },
];

export default function CityPage() {
  const params = useParams();
  const citySlug = params.city as string;
  const city = cityData[citySlug];

  if (!city) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-[#fafafa] flex items-center justify-center">
        <div className="text-center">
          <img src="/logo.jpeg" alt="OrbitDine logo" className="w-16 h-16 mx-auto mb-6 rounded-2xl object-cover" />
          <h1 className="text-4xl font-bold mb-4">City Not Found</h1>
          <p className="text-gray-400 mb-8">
            We haven&apos;t expanded to this city yet, but we&apos;re growing fast.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 bg-[#f97316] text-white px-6 py-3 rounded-xl font-semibold hover:bg-[#ea580c] transition-colors"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-[#fafafa]">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-[#0a0a0a]/80 backdrop-blur-xl border-b border-[#262626]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2">
              <img src="/logo.jpeg" alt="OrbitDine logo" className="w-8 h-8 rounded-lg object-cover" />
              <span className="text-xl font-bold">OrbitDine</span>
            </Link>
            <div className="hidden md:flex items-center gap-8">
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </div>
            <div className="flex items-center gap-3">
              <Link
                href="/login"
                className="px-4 py-2 text-sm font-medium text-gray-300 hover:text-white transition-colors"
              >
                Login
              </Link>
              <Link
                href="/signup"
                className="px-4 py-2 text-sm font-medium bg-[#f97316] text-white rounded-xl hover:bg-[#ea580c] transition-colors"
              >
                Sign Up
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-block px-4 py-1.5 bg-[#f97316]/10 text-[#f97316] rounded-full text-sm font-medium mb-6 border border-[#f97316]/20">
              Now serving {city.name}, {city.state}
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
              Restaurant Software in{" "}
              <span className="text-[#f97316]">{city.name}</span>
            </h1>
            <p className="text-lg text-gray-400 max-w-2xl mx-auto mb-8">
              Empowering restaurants across {city.name} with smart ordering,
              real-time analytics, and seamless operations. Join the growing
              community of restaurants transforming their business with OrbitDine.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/signup"
                className="px-8 py-3.5 bg-[#f97316] text-white rounded-xl font-semibold hover:bg-[#ea580c] transition-colors"
              >
                Start Free Trial
              </Link>
              <Link
                href="/contact"
                className="px-8 py-3.5 border border-[#262626] text-white rounded-xl font-semibold hover:bg-[#141414] transition-colors"
              >
                Book a Demo
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 border-t border-b border-[#262626]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { value: city.restaurants, label: `Restaurants in ${city.name}` },
            { value: city.orders, label: "Orders Processed" },
            { value: "4.9★", label: "Average Rating" },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="text-center"
            >
              <div className="text-3xl sm:text-4xl font-bold text-[#f97316] mb-2">
                {stat.value}
              </div>
              <div className="text-gray-400">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Everything Your Restaurant Needs
            </h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Powerful features designed specifically for restaurants in {city.name}.
            </p>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="card-gradient rounded-2xl border border-[#262626] p-6"
              >
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-gray-400 text-sm">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonial */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 border-t border-[#262626]">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="card-gradient rounded-2xl border border-[#262626] p-8 sm:p-12 text-center"
          >
            <Star className="w-10 h-10 text-[#f97316] mx-auto mb-6 fill-[#f97316]" />
            <blockquote className="text-xl sm:text-2xl font-medium leading-relaxed mb-8">
              &ldquo;{city.testimonial}&rdquo;
            </blockquote>
            <div className="flex items-center justify-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#f97316]/20 flex items-center justify-center text-[#f97316] font-bold text-sm">
                {city.owner.charAt(0)}
              </div>
              <div className="text-left">
                <div className="font-semibold text-sm">{city.owner.split(",")[0]}</div>
                <div className="text-gray-400 text-xs">{city.owner.split(", ")[1]}</div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl sm:text-4xl font-bold mb-6">
              Start Your Free Trial
            </h2>
            <p className="text-gray-400 max-w-xl mx-auto mb-8">
              Join {city.restaurants} restaurants in {city.name} already using OrbitDine.
              No credit card required.
            </p>
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 px-8 py-4 bg-[#f97316] text-white rounded-xl font-semibold hover:bg-[#ea580c] transition-colors text-lg"
            >
              Get Started Free
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#262626] py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <img src="/logo.jpeg" alt="OrbitDine logo" className="w-6 h-6 rounded-md object-cover" />
                <span className="text-lg font-bold">OrbitDine</span>
              </div>
              <p className="text-gray-400 text-sm">
                Smart restaurant management for the modern world.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-3">Product</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link href="/#features" className="hover:text-white transition-colors">Features</Link></li>
                <li><Link href="/pricing" className="hover:text-white transition-colors">Pricing</Link></li>
                <li><Link href="/contact" className="hover:text-white transition-colors">Contact</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-3">Company</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link href="/about" className="hover:text-white transition-colors">About</Link></li>
                <li><Link href="/digital-menu-software" className="hover:text-white transition-colors">Digital Menu</Link></li>
                <li><Link href="/restaurant-analytics" className="hover:text-white transition-colors">Analytics</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-3">Legal</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link href="/privacy" className="hover:text-white transition-colors">Privacy</Link></li>
                <li><Link href="/terms" className="hover:text-white transition-colors">Terms</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-[#262626] pt-8 text-center text-sm text-gray-500">
            &copy; {new Date().getFullYear()} OrbitDine. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
