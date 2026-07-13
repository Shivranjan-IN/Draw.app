"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  Pencil,
  Share2,
  Users2,
  Sparkles,
  ArrowRight,
  Github,
  Layers,
  MousePointerClick,
  CheckCircle2,
  Globe,
  Lock,
  Cpu,
  Play
} from "lucide-react";

// --- ANIMATION VARIANTS (Organic & Fluid) ---
const fluidUp = {
  hidden: { opacity: 0, y: 40, scale: 0.95 },
  visible: { 
    opacity: 1, 
    y: 0, 
    scale: 1,
    transition: { type: "spring", stiffness: 40, damping: 20, mass: 1 } as const
  }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15, delayChildren: 0.1 }
  }
};

// --- DATA ---
const features = [
  { icon: <Share2 className="text-rose-400" size={24} />, title: "Real-time Flow", desc: "Collaborate seamlessly with zero friction. Every stroke syncs instantly like water." },
  { icon: <Users2 className="text-purple-400" size={24} />, title: "Shared Presence", desc: "Feel the presence of your team with elegant, smooth-gliding live cursors." },
  { icon: <Globe className="text-teal-400" size={24} />, title: "Boundless Space", desc: "An infinite canvas that breathes and expands organically as your ideas grow." },
  { icon: <Cpu className="text-rose-400" size={24} />, title: "Liquid Performance", desc: "Rendered at a flawless 60fps, every interaction feels incredibly natural and tactile." },
  { icon: <Lock className="text-purple-400" size={24} />, title: "Quiet Security", desc: "Your creative space is protected with invisible, robust end-to-end encryption." },
  { icon: <Sparkles className="text-teal-400" size={24} />, title: "Intuitive Shapes", desc: "Our engine naturally understands and gently formats your freehand sketches." }
];

// FAQs removed

const testimonials = [
  { name: "Elena Rostova", role: "Creative Director", text: "It feels less like software and more like a beautifully crafted physical instrument. Truly calming." },
  { name: "Julian Hayes", role: "Lead Architect", text: "The translucent interface just gets out of the way. It’s the purest environment for deep, focused ideation." },
  { name: "Maya Lin", role: "Product Designer", text: "Draw.app brings a zen-like tranquility to our chaotic brainstorming sessions. It's a breath of fresh air." },
];

export default function LandingPage() {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const { scrollYProgress } = useScroll();
  const opacityY = useTransform(scrollYProgress, [0, 0.3], [1, 0]);
  const scaleY = useTransform(scrollYProgress, [0, 0.3], [1, 0.98]);
  const yOffset = useTransform(scrollYProgress, [0, 1], [0, -100]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) setIsLoggedIn(true);
  }, []);

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-slate-800 font-sans overflow-hidden selection:bg-rose-200/50">
      
      {/* --- ORGANIC BACKGROUND MESH --- */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {/* Soft, fluid blobs (Peach, Lavender, Mint) */}
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] rounded-[100%] bg-rose-200/40 blur-[120px] animate-fluid-1 mix-blend-multiply" />
        <div className="absolute top-[30%] right-[-10%] w-[50%] h-[60%] rounded-[100%] bg-purple-200/40 blur-[130px] animate-fluid-2 mix-blend-multiply animation-delay-2000" />
        <div className="absolute bottom-[-20%] left-[20%] w-[70%] h-[70%] rounded-[100%] bg-teal-100/50 blur-[140px] animate-fluid-3 mix-blend-multiply animation-delay-4000" />
        
        {/* Very subtle grain overlay for tactile texture */}
        <div className="absolute inset-0 opacity-[0.015]" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }}></div>
      </div>

      {/* --- FLOATING NAVIGATION --- */}
      <nav className="fixed top-6 left-0 right-0 z-50 px-6 flex justify-center">
        <motion.div 
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 1, type: "spring" as const, bounce: 0.2 }}
          className="w-full max-w-5xl h-16 rounded-full bg-white/40 backdrop-blur-2xl border border-white/60 shadow-[0_8px_32px_rgba(0,0,0,0.04)] flex items-center justify-between px-6"
        >
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => window.scrollTo(0, 0)}>
            <div className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center text-slate-800">
              <Layers size={20} strokeWidth={1.5} />
            </div>
            <span className="font-medium text-lg tracking-wide text-slate-700">Draw.app</span>
          </div>
          
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-500">
            <a href="#features" className="hover:text-slate-800 transition-colors">Experience</a>
            <a href="#how-it-works" className="hover:text-slate-800 transition-colors">Philosophy</a>
            <a href="#pricing" className="hover:text-slate-800 transition-colors">Plans</a>
          </div>
          
          <div className="flex items-center gap-3">
            {isLoggedIn ? (
              <button onClick={() => router.push("/dashboard")} className="px-6 py-2.5 text-sm font-medium rounded-full bg-slate-800 text-white hover:bg-slate-700 hover:shadow-lg transition-all flex items-center gap-2">
                Dashboard <ArrowRight size={16} />
              </button>
            ) : (
              <>
                <Link href="/signin" className="text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors hidden sm:block px-4">Sign In</Link>
                <Link href="/signup" className="px-6 py-2.5 text-sm font-medium rounded-full bg-slate-800 text-white hover:bg-slate-700 hover:shadow-lg hover:-translate-y-0.5 transition-all flex items-center gap-2">
                  Enter Canvas
                </Link>
              </>
            )}
          </div>
        </motion.div>
      </nav>

      <main className="relative z-10 pt-48 pb-20">
        
        {/* --- ETHEREAL HERO SECTION --- */}
        <section className="max-w-6xl mx-auto px-6 text-center pt-10 pb-32">
          <motion.div initial="hidden" animate="visible" variants={staggerContainer} className="max-w-4xl mx-auto">
            <motion.div variants={fluidUp} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/50 backdrop-blur-md border border-white/60 text-sm font-medium text-slate-600 mb-10 shadow-sm">
              <Sparkles size={16} className="text-purple-400" /> A space for clear thinking.
            </motion.div>
            
            <motion.h1 variants={fluidUp} className="text-6xl md:text-8xl font-medium tracking-tight mb-8 text-slate-800 leading-[1.05]">
              Think in <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-400 via-purple-400 to-teal-400">
                pure fluidity.
              </span>
            </motion.h1>
            
            <motion.p variants={fluidUp} className="text-xl text-slate-500 mb-12 max-w-2xl mx-auto leading-relaxed font-light">
              An exquisitely crafted digital whiteboard that feels as natural as breathing. 
              Step into a calm, translucent environment where your team&apos;s ideas can flow effortlessly.
            </motion.p>
            
            <motion.div variants={fluidUp} className="flex flex-col sm:flex-row items-center justify-center gap-4">
              {isLoggedIn ? (
                 <button onClick={() => router.push("/dashboard")} className="w-full sm:w-auto px-8 py-4 text-lg font-medium rounded-full bg-slate-800 text-white hover:shadow-xl hover:shadow-slate-800/20 hover:-translate-y-1 transition-all duration-300">
                   Open Your Studio
                 </button>
              ) : (
                <>
                  <Link href="/signup" className="w-full sm:w-auto px-8 py-4 text-lg font-medium rounded-full bg-slate-800 text-white hover:shadow-xl hover:shadow-slate-800/20 hover:-translate-y-1 transition-all duration-300 flex items-center justify-center gap-2">
                    Start Creating <ArrowRight size={18} />
                  </Link>
                  <button className="w-full sm:w-auto px-8 py-4 text-lg font-medium rounded-full bg-white/40 backdrop-blur-xl border border-white/60 text-slate-700 hover:bg-white/60 transition-all flex items-center justify-center gap-2 shadow-sm">
                    <Play size={18} /> Watch Experience
                  </button>
                </>
              )}
            </motion.div>
          </motion.div>

          {/* Liquid Glass Dashboard Mockup */}
          <motion.div 
            style={{ opacity: opacityY, scale: scaleY, y: yOffset }}
            initial={{ opacity: 0, y: 150 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.5, type: "spring" as const, bounce: 0.1, delay: 0.3 }}
            className="mt-28 relative mx-auto max-w-5xl"
          >
            {/* Soft backdrop glow behind the glass */}
            <div className="absolute inset-0 bg-white/20 blur-[80px] rounded-[3rem] -z-10" />
            
            <div className="rounded-[2.5rem] border border-white/80 bg-white/30 backdrop-blur-3xl shadow-[0_20px_60px_rgba(0,0,0,0.05)] overflow-hidden relative">
              
              {/* Mockup Top Bar */}
              <div className="h-14 border-b border-white/40 flex items-center px-6 gap-4 bg-white/20">
                <div className="flex gap-2">
                  <div className="w-3.5 h-3.5 rounded-full bg-slate-200" />
                  <div className="w-3.5 h-3.5 rounded-full bg-slate-200" />
                  <div className="w-3.5 h-3.5 rounded-full bg-slate-200" />
                </div>
                <div className="mx-auto px-4 py-1.5 rounded-full bg-white/50 border border-white/50 text-xs text-slate-500 font-medium flex items-center gap-2 shadow-sm">
                  <Lock size={12} className="text-slate-400" /> canvas / project-zen
                </div>
              </div>
              
              {/* Mockup Canvas */}
              <div className="h-[400px] sm:h-[550px] relative overflow-hidden bg-transparent">
                
                {/* Gentle Dot Grid */}
                <div className="absolute inset-0 opacity-30" style={{ backgroundImage: 'radial-gradient(rgba(0, 0, 0, 0.1) 1px, transparent 1px)', backgroundSize: '30px 30px' }} />
                
                {/* SVG Organic Drawing Animation */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 800 500">
                  {/* Organic fluid shapes drawing */}
                  <motion.path 
                    d="M 200 250 C 200 150, 400 150, 400 250 C 400 350, 200 350, 200 250 Z" 
                    stroke="url(#roseGrad)" strokeWidth="3" fill="url(#roseGradFill)"
                    initial={{ pathLength: 0, opacity: 0 }} 
                    animate={{ pathLength: 1, opacity: 1 }} 
                    transition={{ duration: 2, ease: "easeInOut", delay: 1 }} 
                  />
                  
                  <motion.path 
                    d="M 450 300 Q 550 150 650 250" 
                    stroke="url(#tealGrad)" strokeWidth="3" strokeDasharray="6,6" fill="none"
                    initial={{ pathLength: 0, opacity: 0 }} 
                    animate={{ pathLength: 1, opacity: 1 }} 
                    transition={{ duration: 1.5, ease: "easeInOut", delay: 2.5 }} 
                  />
                  
                  <motion.circle 
                    cx="650" cy="250" r="40" 
                    stroke="url(#purpleGrad)" strokeWidth="3" fill="url(#purpleGradFill)"
                    initial={{ pathLength: 0, opacity: 0, scale: 0 }} 
                    animate={{ pathLength: 1, opacity: 1, scale: 1 }} 
                    transition={{ duration: 1.5, type: "spring" as const, delay: 3 }} 
                  />

                  {/* Gradient Definitions */}
                  <defs>
                    <linearGradient id="roseGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#fb7185" /><stop offset="100%" stopColor="#f43f5e" /></linearGradient>
                    <linearGradient id="roseGradFill" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="rgba(251,113,133,0.1)" /><stop offset="100%" stopColor="rgba(251,113,133,0.0)" /></linearGradient>
                    <linearGradient id="tealGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#2dd4bf" /><stop offset="100%" stopColor="#0d9488" /></linearGradient>
                    <linearGradient id="purpleGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#c084fc" /><stop offset="100%" stopColor="#9333ea" /></linearGradient>
                    <linearGradient id="purpleGradFill" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="rgba(192,132,252,0.1)" /><stop offset="100%" stopColor="rgba(192,132,252,0.0)" /></linearGradient>
                  </defs>
                  
                  {/* Floating Liquid Cursor */}
                  <motion.g 
                    animate={{ x: [350, 400, 600, 650], y: [350, 250, 200, 280] }} 
                    transition={{ duration: 5, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
                  >
                    <path d="M0 0L16 12L8 14L6 20L0 0Z" fill="#14b8a6" className="drop-shadow-md" />
                    <rect x="14" y="16" width="50" height="22" rx="11" fill="white" className="drop-shadow-sm" />
                    <text x="22" y="31" fill="#0f766e" fontSize="11" fontWeight="600" fontFamily="sans-serif">Sofia</text>
                  </motion.g>
                </svg>

                {/* Floating Glass Tool UI */}
                <div className="absolute top-6 left-6 p-2 bg-white/60 backdrop-blur-2xl border border-white/80 rounded-2xl flex flex-col gap-2 shadow-[0_8px_32px_rgba(0,0,0,0.04)]">
                  <div className="p-2.5 rounded-xl bg-white shadow-sm text-slate-800"><MousePointerClick size={20} strokeWidth={1.5}/></div>
                  <div className="p-2.5 rounded-xl hover:bg-white/50 text-slate-400 transition-colors cursor-pointer"><Pencil size={20} strokeWidth={1.5}/></div>
                  <div className="p-2.5 rounded-xl hover:bg-white/50 text-slate-400 transition-colors cursor-pointer"><CheckCircle2 size={20} strokeWidth={1.5}/></div>
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        {/* --- ETHEREAL FEATURES --- */}
        <section id="features" className="py-32 relative">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center max-w-3xl mx-auto mb-24">
              <h2 className="text-4xl md:text-5xl font-medium mb-6 text-slate-800 tracking-tight">Form follows feeling.</h2>
              <p className="text-slate-500 text-xl font-light">Every interaction is designed to feel soft, tactile, and incredibly responsive, turning your thoughts directly into visual form.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {features.map((f, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.8, type: "spring" as const, delay: i * 0.1 }}
                  className="group p-10 rounded-[2rem] bg-white/30 backdrop-blur-xl border border-white/60 hover:bg-white/50 hover:shadow-[0_20px_40px_rgba(0,0,0,0.03)] hover:-translate-y-1 transition-all duration-500 relative overflow-hidden"
                >
                  <div className="w-14 h-14 rounded-2xl bg-white shadow-sm flex items-center justify-center mb-8 text-slate-700">
                    {f.icon}
                  </div>
                  <h3 className="text-xl font-medium mb-4 text-slate-800">{f.title}</h3>
                  <p className="text-slate-500 leading-relaxed font-light">{f.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* --- TRANQUIL TESTIMONIALS --- */}
        <section className="py-32 overflow-hidden relative">
          <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-[#FAFAFA] to-transparent z-10 pointer-events-none" />
          <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-[#FAFAFA] to-transparent z-10 pointer-events-none" />
          
          <div className="max-w-7xl mx-auto px-6">
            <h2 className="text-3xl md:text-5xl font-medium text-center mb-24 text-slate-800 tracking-tight">Quietly adored by creatives.</h2>
            
            <div className="flex gap-8 overflow-x-auto pb-16 px-4 hide-scrollbar snap-x">
              {testimonials.map((t, i) => (
                <div key={i} className="min-w-[320px] md:min-w-[420px] snap-center p-10 rounded-[2.5rem] bg-white/40 backdrop-blur-2xl border border-white/80 shadow-[0_8px_32px_rgba(0,0,0,0.02)]">
                  <div className="flex gap-1 mb-8">
                    {[1,2,3,4,5].map(star => <Sparkles key={star} size={16} className="text-rose-300" />)}
                  </div>
                  <p className="text-xl text-slate-700 mb-10 font-light leading-relaxed">&quot;{t.text}&quot;</p>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center font-medium text-slate-600 shadow-sm border border-white">{t.name[0]}</div>
                    <div>
                      <div className="font-medium text-slate-800">{t.name}</div>
                      <div className="text-sm text-slate-400 font-light">{t.role}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* --- BOTTOM GLOW CTA --- */}
        <section className="py-32 relative px-6">
          <div className="max-w-4xl mx-auto rounded-[3rem] p-12 md:p-24 text-center relative overflow-hidden bg-white/40 backdrop-blur-3xl border border-white/80 shadow-[0_20px_60px_rgba(0,0,0,0.03)]">
            <h2 className="text-4xl md:text-5xl font-medium mb-8 text-slate-800 tracking-tight">Step into your new studio.</h2>
            <p className="text-xl text-slate-500 mb-12 max-w-2xl mx-auto font-light leading-relaxed">Embrace a workspace where every detail is designed to bring peace to your process.</p>
            
            <Link href="/signup" className="inline-flex items-center gap-3 px-10 py-5 rounded-full bg-slate-800 text-white font-medium hover:bg-slate-700 hover:shadow-xl hover:-translate-y-1 active:scale-95 transition-all duration-300">
              Create Your First Canvas <ArrowRight size={18} />
            </Link>
          </div>
        </section>
      </main>

      {/* --- MINIMAL FOOTER --- */}
      <footer className="relative z-10 border-t border-white/50 bg-white/20 backdrop-blur-md pt-12 pb-12">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2 text-slate-700">
            <Layers size={20} strokeWidth={1.5} />
            <span className="font-medium text-lg tracking-wide">Draw.app</span>
          </div>
          <div className="text-sm text-slate-400 font-light">
            &copy; {new Date().getFullYear()} Draw.app. Designed with care.
          </div>
          <div className="flex gap-4">
            <a href="https://github.com/Shivranjan-IN" target="_blank" rel="noreferrer" className="w-10 h-10 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-white/50 transition-all">
              <Github size={20} />
            </a>
          </div>
        </div>
      </footer>

      {/* Internal CSS for scrollbar and fluid animations */}
      <style jsx global>{`
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        @keyframes fluid1 {
          0% { transform: translate(0, 0) scale(1) rotate(0deg); }
          33% { transform: translate(5%, -5%) scale(1.05) rotate(5deg); }
          66% { transform: translate(-2%, 5%) scale(0.95) rotate(-5deg); }
          100% { transform: translate(0, 0) scale(1) rotate(0deg); }
        }
        @keyframes fluid2 {
          0% { transform: translate(0, 0) scale(1) rotate(0deg); }
          33% { transform: translate(-5%, 5%) scale(1.02) rotate(-5deg); }
          66% { transform: translate(3%, -3%) scale(0.98) rotate(5deg); }
          100% { transform: translate(0, 0) scale(1) rotate(0deg); }
        }
        @keyframes fluid3 {
          0% { transform: translate(0, 0) scale(1) rotate(0deg); }
          33% { transform: translate(3%, 3%) scale(1.05) rotate(5deg); }
          66% { transform: translate(-3%, -2%) scale(0.95) rotate(-5deg); }
          100% { transform: translate(0, 0) scale(1) rotate(0deg); }
        }
        .animate-fluid-1 {
          animation: fluid1 20s infinite ease-in-out alternate;
        }
        .animate-fluid-2 {
          animation: fluid2 25s infinite ease-in-out alternate;
        }
        .animate-fluid-3 {
          animation: fluid3 30s infinite ease-in-out alternate;
        }
        .animation-delay-2000 {
          animation-delay: -5s;
        }
        .animation-delay-4000 {
          animation-delay: -10s;
        }
      `}</style>
    </div>
  );
}
