import React, { useState } from "react";
import Head from "next/head";
import { motion, AnimatePresence } from "framer-motion";
import { FiShoppingCart, FiUser, FiArrowRight, FiStar, FiPackage, FiCopy } from "react-icons/fi";

// ─── Navbar ──────────────────────────────────────────────────────────────────
const Navbar = () => {
  const [cartCount] = useState(2);

  return (
    <nav className="fixed top-0 w-full z-50 bg-[#020503]/50 backdrop-blur-3xl border-b border-white/5 shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Logo */}
        <motion.div
          className="flex items-center gap-3 cursor-pointer"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <div className="relative w-11 h-11 rounded-xl bg-gradient-to-tr from-green-500 via-emerald-400 to-teal-300 flex items-center justify-center shadow-[0_0_20px_rgba(52,211,153,0.5)] overflow-hidden">
            <div className="absolute inset-0 bg-white/20 blur-md" />
            <svg
              className="relative z-10"
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
              <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
            </svg>
          </div>
          <span className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400 tracking-wider">
            CropCoin
          </span>
        </motion.div>

        {/* Nav Links */}
        <div className="hidden md:flex items-center gap-10 text-sm font-semibold text-gray-400 tracking-wide">
          {["Shop", "Features", "Delivery", "Contact"].map((item) => (
            <motion.a
              key={item}
              href="#"
              className="relative hover:text-green-400 transition-colors py-2 group"
              whileHover={{ y: -2 }}
            >
              {item}
              <span className="absolute left-0 bottom-0 w-full h-[2px] bg-green-400 origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-out" />
            </motion.a>
          ))}
        </div>

        {/* Auth + Cart */}
        <div className="flex items-center gap-6 text-white">
          <motion.a
            href="/dashboard"
            className="flex items-center gap-2 hover:text-green-400 transition-colors text-sm font-semibold tracking-wide"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <FiUser className="w-5 h-5" />
            <span className="hidden sm:inline">Dashboard</span>
          </motion.a>

          <motion.div
            className="relative cursor-pointer group"
            whileHover={{ scale: 1.15, rotate: -5 }}
            whileTap={{ scale: 0.9 }}
            transition={{ type: "spring", stiffness: 400, damping: 10 }}
          >
            <div className="w-11 h-11 rounded-full bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-gradient-to-tr group-hover:from-green-500 group-hover:to-teal-400 group-hover:border-transparent transition-all shadow-[0_0_15px_rgba(0,0,0,0.5)]">
              <FiShoppingCart className="w-5 h-5 group-hover:text-black transition-colors" />
            </div>
            <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-green-400 text-black text-xs flex items-center justify-center font-extrabold shadow-[0_0_15px_rgba(74,222,128,0.8)] border-2 border-[#020503]">
              {cartCount}
            </span>
          </motion.div>
        </div>
      </div>
    </nav>
  );
};

// ─── Hero Section ─────────────────────────────────────────────────────────────
const HeroSection = () => {
  const particles = Array.from({ length: 25 }, (_, i) => ({
    id: i,
    left: `${(i * 37 + 13) % 100}%`,
    top: `${(i * 29 + 7) % 100}%`,
    opacity: 0.3 + (i % 7) * 0.1,
    duration: 4 + (i % 6),
    xOffset: (i % 5) * 10 - 20,
    delay: (i % 5) * 1.2,
  }));

  return (
    <section className="relative min-h-screen pt-32 pb-16 px-6 flex items-center justify-center overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-[#020503] z-0" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(16,185,129,0.12),transparent_60%),radial-gradient(circle_at_bottom_left,rgba(20,184,166,0.1),transparent_60%)] z-0" />

      {/* Glowing Orbs */}
      <motion.div
        className="absolute top-[10%] right-[10%] w-[600px] h-[600px] bg-green-500/20 rounded-full blur-[150px] mix-blend-screen pointer-events-none"
        animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.8, 0.5] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-1/4 left-1/4 w-[400px] h-[400px] bg-teal-600/20 rounded-full blur-[120px] mix-blend-screen pointer-events-none"
        animate={{ scale: [1.2, 1, 1.2], opacity: [0.6, 0.3, 0.6] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Floating Particles */}
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute w-1.5 h-1.5 bg-green-400 rounded-full shadow-[0_0_10px_rgba(74,222,128,0.8)] pointer-events-none"
          style={{ left: p.left, top: p.top, opacity: p.opacity }}
          animate={{ y: [0, -100, 0], x: [0, p.xOffset, 0], scale: [0, 1.5, 0] }}
          transition={{ duration: p.duration, repeat: Infinity, ease: "easeInOut", delay: p.delay }}
        />
      ))}

      <div className="relative z-10 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        {/* Left: Text */}
        <motion.div
          initial={{ opacity: 0, x: -80 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.9, type: "spring", bounce: 0.35 }}
          className="order-2 lg:order-1"
        >
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-8 backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse shadow-[0_0_8px_rgba(74,222,128,1)]" />
            <span className="text-xs font-bold text-gray-300 tracking-widest uppercase">
              Verified Farm Network
            </span>
          </div>

          <h1 className="text-5xl md:text-7xl lg:text-[5.5rem] font-extrabold text-white leading-[1.05] mb-8 tracking-tighter drop-shadow-2xl">
            DIRECT FROM <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-green-400 to-teal-300 drop-shadow-[0_0_30px_rgba(52,211,153,0.3)]">
              FARMS
            </span>{" "}
            <br />
            TO YOUR HOME
          </h1>

          <p className="text-gray-400 text-lg md:text-xl mb-12 max-w-lg leading-relaxed font-medium">
            Skip the middlemen. Every product you order comes directly from a
            government-verified farmer — with transparent pricing and full
            traceability from harvest to your doorstep.
          </p>

          <div className="flex flex-wrap gap-6 items-center">
            {/* Primary CTA */}
            <motion.a
              href="/dashboard"
              className="group relative px-8 py-4 rounded-full bg-gradient-to-r from-green-500 via-emerald-400 to-teal-500 text-[#020503] font-black flex items-center gap-4 hover:shadow-[0_0_40px_rgba(52,211,153,0.6)] transition-all overflow-hidden cursor-pointer"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
              <span className="relative z-10 text-lg tracking-wide">Enter Market</span>
              <div className="relative z-10 w-10 h-10 rounded-full bg-[#020503]/10 flex items-center justify-center backdrop-blur-sm group-hover:bg-[#020503]/20 transition-colors shadow-inner">
                <FiArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </div>
            </motion.a>

            {/* Secondary CTA */}
            <motion.button
              className="px-8 py-4 rounded-full text-white font-bold tracking-wide border border-white/20 hover:border-green-400/50 transition-all hover:bg-white/5 hover:shadow-[0_0_15px_rgba(52,211,153,0.2)]"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Learn More
            </motion.button>
          </div>
        </motion.div>

        {/* Right: Hero Image */}
        <motion.div
          className="relative flex justify-center items-center order-1 lg:order-2"
          initial={{ opacity: 0, scale: 0.8, rotateZ: -10 }}
          animate={{ opacity: 1, scale: 1, rotateZ: 0 }}
          transition={{ duration: 1.2, type: "spring", bounce: 0.4, delay: 0.2 }}
        >
          <motion.div
            className="relative w-full aspect-square max-w-lg cursor-pointer"
            animate={{ y: [-25, 25, -25], rotateX: [0, 5, 0], rotateY: [0, -5, 0] }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            whileHover={{ scale: 1.05, transition: { duration: 0.3 } }}
          >
            {/* Glow behind image */}
            <div className="absolute inset-0 bg-gradient-to-tr from-green-500/30 to-teal-500/20 blur-[100px] rounded-full scale-90 mix-blend-screen" />
            <img
              src="/hero_basket.png"
              alt="CropCoin — Fresh Produce Basket"
              className="relative w-full h-full object-contain filter drop-shadow-[0_40px_60px_rgba(0,0,0,0.8)] z-10 scale-125"
            />
            {/* Futuristic shadow ring */}
            <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 w-[70%] h-16 border-b-[4px] border-green-500/30 rounded-[50%] z-0 shadow-[0_20px_40px_rgba(52,211,153,0.3)] animate-pulse" />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};
const Categories = () => {
  return (
    <div className="text-white mt-10">
      Categories Section
    </div>
  );
};

const ProductSection = () => {
  return (
    <div className="text-white mt-10">
      Product Section
    </div>
  );
};
// ─── Page ─────────────────────────────────────────────────────────────────────
export default function Home() {
  return (
    <>
      <Head>
        <title>CropCoin – Direct From Farm, Fair For All</title>
        <meta
          name="description"
          content="Buy fresh produce directly from verified local farmers with transparent pricing and full traceability."
        />
      </Head>

      <div className="min-h-screen bg-[#020503] font-sans overflow-x-hidden relative">
        <Navbar />
        <HeroSection />

        {/* Category & Products overlapping hero slightly */}
        <div className="relative -mt-32 flex flex-col items-center">
          <Categories />
          <ProductSection />
        </div>
      </div>
    </>
  );
}
