import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Plane, Utensils, ShieldCheck, Clock } from 'lucide-react';

export default function Hero() {
  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
      {/* Immersive Background */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-secondary/20 rounded-full blur-[120px] animate-pulse delay-1000" />
        
        {/* Animated Clouds/Particles */}
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute bg-white/10 dark:bg-white/5 rounded-full blur-2xl"
            style={{
              width: Math.random() * 300 + 100,
              height: Math.random() * 100 + 50,
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
            }}
            animate={{
              x: [0, 100, 0],
              y: [0, 50, 0],
              opacity: [0.1, 0.3, 0.1],
            }}
            transition={{
              duration: Math.random() * 10 + 10,
              repeat: Infinity,
              ease: "linear",
            }}
          />
        ))}
      </div>

      <div className="max-w-6xl mx-auto px-6 text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 dark:bg-slate-900/50 border border-white/20 dark:border-slate-800/50 backdrop-blur-md mb-8">
            <span className="w-2 h-2 rounded-full bg-primary animate-ping" />
            <span className="text-xs font-bold tracking-widest uppercase text-slate-500 dark:text-slate-400">
              Next-Gen Airline Experience
            </span>
          </div>
          
          <h1 className="text-6xl md:text-8xl font-black tracking-tight mb-8 leading-[0.9]">
            THE FUTURE OF <br />
            <span className="text-gradient">FLIGHT DINING</span>
          </h1>
          
          <p className="text-xl md:text-2xl text-slate-600 dark:text-slate-400 mb-12 max-w-3xl mx-auto font-medium leading-relaxed">
            Experience gourmet excellence at 35,000 feet. 
            Pre-order artisanal meals and bespoke services with AI-powered precision.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-6">
            <Link to="/register" className="neo-btn text-lg px-10 py-5">
              Begin Journey
            </Link>
            <Link
              to="/login"
              className="px-10 py-5 glass rounded-2xl font-bold text-lg hover:bg-white/60 dark:hover:bg-slate-800/60 transition-all border-white/40 dark:border-slate-700/50"
            >
              Sign In
            </Link>
          </div>
        </motion.div>

        {/* Floating Icons */}
        <div className="absolute top-1/2 left-0 -translate-y-1/2 hidden xl:block">
          <motion.div animate={{ y: [0, -20, 0] }} transition={{ duration: 4, repeat: Infinity }} className="glass p-4 rounded-3xl mb-8">
            <Utensils className="w-8 h-8 text-primary" />
          </motion.div>
          <motion.div animate={{ y: [0, 20, 0] }} transition={{ duration: 5, repeat: Infinity }} className="glass p-4 rounded-3xl ml-12">
            <ShieldCheck className="w-8 h-8 text-secondary" />
          </motion.div>
        </div>

        <div className="absolute top-1/2 right-0 -translate-y-1/2 hidden xl:block">
          <motion.div animate={{ y: [0, -30, 0] }} transition={{ duration: 6, repeat: Infinity }} className="glass p-4 rounded-3xl mb-8 mr-12">
            <Clock className="w-8 h-8 text-accent" />
          </motion.div>
          <motion.div animate={{ y: [0, 15, 0] }} transition={{ duration: 4.5, repeat: Infinity }} className="glass p-4 rounded-3xl">
            <Plane className="w-8 h-8 text-primary" />
          </motion.div>
        </div>
      </div>
    </div>
  );
}
