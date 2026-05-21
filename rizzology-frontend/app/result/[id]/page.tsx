"use client";

import { useEffect, useState, useRef } from "react";
import { useParams } from "next/navigation";
import { API, CompatibilityResult } from "@/lib/api";
import Link from "next/link";
import { 
  Sparkles, Heart, RefreshCw, Copy, Download, Share2, 
  ShieldAlert, Activity, Check, Calendar, MessageSquare, 
  MapPin, Eye, Trophy, AlertTriangle, AlertCircle, Play, Pause,
  ChevronLeft, ChevronRight, LayoutDashboard, Film, Volume2, Info
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { playClick, playSweep, playSuccess } from "@/lib/audio";

export default function ResultPage() {
  const params = useParams();
  const id = params.id as string;

  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState<CompatibilityResult | null>(null);
  const [copiedCaption, setCopiedCaption] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [downloading, setDownloading] = useState(false);

  // View States: "story" (Spotify Wrapped) or "dashboard" (Classic stats grids)
  const [viewMode, setViewMode] = useState<"story" | "dashboard">("story");
  
  // Story Mode Deck States
  const [currentSlide, setCurrentSlide] = useState(0);
  const [storyPaused, setStoryPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const totalSlides = 7;
  const STORY_DURATION = 5500; // 5.5 seconds per slide

  // Particle Emitter Refs
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<any[]>([]);

  useEffect(() => {
    if (!id) return;
    API.getResult(id)
      .then((res) => {
        setResult(res);
        setLoading(false);
        // Play opening sweep sound once loaded
        setTimeout(() => {
          playSweep();
        }, 300);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, [id]);

  // Particle Physics loop
  useEffect(() => {
    if (loading) return;
    if (typeof window === "undefined") return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);
    handleResize();

    const updateParticles = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const particles = particlesRef.current;
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.14; // Gravity
        p.alpha -= p.decay;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 15;
        ctx.shadowColor = p.color;
        
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (p.alpha <= 0) {
          particles.splice(i, 1);
        }
      }

      animationFrameId = requestAnimationFrame(updateParticles);
    };

    updateParticles();

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [loading]);

  // Auto Advancing Deck Timer
  useEffect(() => {
    if (loading || viewMode !== "story" || storyPaused) return;

    setProgress(0);
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          setCurrentSlide((prevSlide) => {
            if (prevSlide < totalSlides - 1) {
              const nextVal = prevSlide + 1;
              triggerChime(nextVal);
              return nextVal;
            } else {
              clearInterval(interval);
              return prevSlide;
            }
          });
          return 0;
        }
        return prev + 1;
      });
    }, STORY_DURATION / 100);

    return () => clearInterval(interval);
  }, [currentSlide, viewMode, storyPaused, loading]);

  // Helper to play chimes based on active slide transitions
  const triggerChime = (slideIdx: number) => {
    if (slideIdx === 0) playSweep();
    else if (slideIdx === 2) playSuccess(); // Stats chime
    else if (slideIdx === 6) playSuccess(); // Exporter fanfare
    else playClick();
  };

  const triggerSparkles = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    const colors = ["#ff007f", "#8b5cf6", "#06b6d4", "#ffffff", "#f59e0b"];
    for (let i = 0; i < 20; i++) {
      particlesRef.current.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 10,
        vy: (Math.random() - 0.5) * 10 - 4, // burst upward
        size: Math.random() * 3.5 + 2,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 1.0,
        decay: Math.random() * 0.025 + 0.015
      });
    }
  };

  const handleGlobalClick = (e: React.MouseEvent) => {
    // Only spawn sparkles if clicking non-button elements or anywhere
    triggerSparkles(e.clientX, e.clientY);
  };

  if (loading) {
    return (
      <div className="flex-grow flex flex-col items-center justify-center py-20">
        <div className="w-12 h-12 rounded-full border-4 border-t-neon-pink border-r-neon-purple border-b-transparent border-l-transparent animate-spin mb-4"></div>
        <p className="text-sm text-gray-400 font-semibold animate-pulse">Unwrapping your relationship rizz...</p>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="flex-grow flex flex-col items-center justify-center py-20 px-4 text-center">
        <ShieldAlert className="w-16 h-16 text-neon-pink mb-4" />
        <h2 className="text-2xl font-bold text-white mb-2">Card fumbled!</h2>
        <p className="text-sm text-gray-400 max-w-xs mb-6">We couldn't retrieve this analysis. It might have been deleted by the delulu authorities.</p>
        <Link href="/" className="py-2.5 px-6 rounded-xl font-bold bg-white/5 border border-white/10 hover:bg-white/10 text-white text-sm">
          Return Home
        </Link>
      </div>
    );
  }

  // Parse Serialized JSON columns
  const timeline: string[] = JSON.parse(result.futureTimelineJson || "[]");
  const flags = JSON.parse(result.flagsJson || '{"RedFlags":[], "GreenFlags":[]}');
  const metrics = JSON.parse(result.compatibilityMetricsJson || "{}");
  const extras = JSON.parse(result.extraScoresJson || '{"AuraType":"Unstable","BollywoodCouple":"Aditya & Geet","TextingStyle":"Dry Replier","ToxicityScore":50}');

  const isCouple = !!result.user2Name || (metrics && Object.keys(metrics).length > 0);

  // Witty social captions based on results
  const getShareCaption = () => {
    if (isCouple) {
      return `Just decoded our compatibility on Rizzology and we got "${result.personalityType}" with a ${metrics.EmotionalMatch}% Emotional Match & ${metrics.ToxicityMeter}% Toxicity rating 💀. Decide our future on rizzology.com!`;
    }
    return `Just analyzed my relationship rizz on Rizzology and got "${result.personalityType}" with an overthinking score of ${result.overthinkingScore}% and delulu rating of ${result.deluluScore}% 😭. Run your stats on rizzology.com!`;
  };

  const copyCaption = () => {
    navigator.clipboard.writeText(getShareCaption());
    setCopiedCaption(true);
    playSuccess();
    setTimeout(() => setCopiedCaption(false), 2000);
  };

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    playSuccess();
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const nextSlide = () => {
    if (currentSlide < totalSlides - 1) {
      const nextVal = currentSlide + 1;
      triggerChime(nextVal);
      setCurrentSlide(nextVal);
      setProgress(0);
    }
  };

  const prevSlide = () => {
    if (currentSlide > 0) {
      const prevVal = currentSlide - 1;
      triggerChime(prevVal);
      setCurrentSlide(prevVal);
      setProgress(0);
    }
  };

  const downloadShareImage = () => {
    setDownloading(true);

    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Background base
    ctx.fillStyle = "#07070c";
    ctx.fillRect(0, 0, 1080, 1920);

    // Neon purple gradient blob
    const purpleGlow = ctx.createRadialGradient(200, 300, 50, 200, 300, 600);
    purpleGlow.addColorStop(0, "rgba(139, 92, 246, 0.2)");
    purpleGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = purpleGlow;
    ctx.fillRect(0, 0, 1080, 1920);

    // Neon pink gradient blob
    const pinkGlow = ctx.createRadialGradient(880, 1500, 50, 880, 1500, 500);
    pinkGlow.addColorStop(0, "rgba(255, 0, 127, 0.15)");
    pinkGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = pinkGlow;
    ctx.fillRect(0, 0, 1080, 1920);

    // Outer glow border
    ctx.strokeStyle = "rgba(139, 92, 246, 0.3)";
    ctx.lineWidth = 15;
    ctx.strokeRect(30, 30, 1020, 1860);

    // Title Rizzology
    ctx.font = "bold 72px sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.fillText("RIZZOLOGY 🧪", 540, 180);

    ctx.font = "36px sans-serif";
    ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
    ctx.fillText("Your relationship wrap (no cap)", 540, 240);

    // Names
    const displayName = isCouple 
      ? `${result.user1Name.toUpperCase()}  +  ${result.user2Name?.toUpperCase() || "CRUSH"}`
      : result.user1Name.toUpperCase();
    
    ctx.font = "extrabold 52px sans-serif";
    ctx.fillStyle = "#ff007f";
    ctx.fillText(displayName, 540, 380);

    // Personality Badge background
    ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
    ctx.strokeStyle = "rgba(255, 0, 127, 0.4)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(140, 480, 800, 160, 30);
    ctx.fill();
    ctx.stroke();

    // Personality Badge Text
    ctx.font = "bold 44px sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText("PERSONALITY TYPE", 540, 530);
    
    ctx.font = "extrabold 56px sans-serif";
    ctx.fillStyle = "#06b6d4";
    ctx.fillText(result.personalityType.toUpperCase(), 540, 605);

    // Draw circular gauges
    const stats = [
      { name: "Loyalty", val: result.loyaltyScore, color: "#10b981", x: 260, y: 830 },
      { name: "Drama", val: result.dramaScore, color: "#ff007f", x: 540, y: 830 },
      { name: "Delulu", val: result.deluluScore, color: "#8b5cf6", x: 820, y: 830 },
      { name: "Overthinking", val: result.overthinkingScore, color: "#06b6d4", x: 400, y: 1100 },
      { name: "Comms", val: result.communicationScore, color: "#f59e0b", x: 680, y: 1100 }
    ];

    stats.forEach(stat => {
      ctx.strokeStyle = "rgba(255,255,255,0.05)";
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(stat.x, stat.y, 80, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = stat.color;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(stat.x, stat.y, 80, -Math.PI/2, (-Math.PI/2) + (Math.PI * 2 * (stat.val/100)));
      ctx.stroke();

      ctx.font = "bold 36px sans-serif";
      ctx.fillStyle = "#ffffff";
      ctx.fillText(`${stat.val}%`, stat.x, stat.y + 12);

      ctx.font = "semibold 26px sans-serif";
      ctx.fillStyle = "rgba(255,255,255,0.5)";
      ctx.fillText(stat.name, stat.x, stat.y + 130);
    });

    // Roast Box Background
    ctx.fillStyle = "rgba(255, 0, 127, 0.05)";
    ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(140, 1340, 800, 300, 24);
    ctx.fill();
    ctx.stroke();

    // Roast Title
    ctx.font = "bold 32px sans-serif";
    ctx.fillStyle = "#ff007f";
    ctx.fillText("🔥 AI ROAST", 540, 1395);

    ctx.font = "italic 30px sans-serif";
    ctx.fillStyle = "#f3f4f6";
    const words = result.roastText.split(" ");
    let line = "";
    let y = 1450;
    const maxWidth = 720;
    
    for (let n = 0; n < words.length; n++) {
      let testLine = line + words[n] + " ";
      let metricsWidth = ctx.measureText(testLine);
      if (metricsWidth.width > maxWidth && n > 0) {
        ctx.fillText(line, 540, y);
        line = words[n] + " ";
        y += 42;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, 540, y);

    // Footer Watermark
    ctx.font = "bold 34px sans-serif";
    ctx.fillStyle = "rgba(255, 255, 255, 0.3)";
    ctx.fillText("SCAN OR GO TO RIZZOLOGY.COM", 540, 1800);

    try {
      const dataUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.download = `rizzology_${result.user1Name.toLowerCase()}_card.png`;
      link.href = dataUrl;
      link.click();
      playSuccess();
    } catch (e) {
      alert("Failed to render card image. Please take a screenshot instead! 📸");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div 
      onClick={handleGlobalClick}
      className="max-w-5xl mx-auto w-full px-4 py-6 flex flex-col gap-6 relative z-10 select-none min-h-[90vh]"
    >
      {/* High-DPI Emitter Canvas */}
      <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-50 w-screen h-screen" />

      {/* Header Controller Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-3 border-b border-white/5 pb-4">
        <div>
          <Link 
            href="/" 
            onClick={playClick}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-400 hover:text-white transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Decode another vibe</span>
          </Link>
        </div>

        {/* View Switch Pill */}
        <div className="flex items-center gap-1 bg-white/5 border border-white/10 rounded-full p-1 shadow-inner relative z-30">
          <button
            onClick={(e) => {
              e.stopPropagation();
              playClick();
              setViewMode("story");
            }}
            className={`flex items-center gap-1.5 py-1.5 px-4 rounded-full text-xs font-black transition-all cursor-pointer ${
              viewMode === "story"
                ? "bg-gradient-to-r from-neon-pink to-neon-purple text-white shadow-md shadow-pink-glow/25"
                : "text-gray-400 hover:text-white"
            }`}
          >
            <Film className="w-3.5 h-3.5" />
            <span>Story Wrap</span>
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              playClick();
              setViewMode("dashboard");
            }}
            className={`flex items-center gap-1.5 py-1.5 px-4 rounded-full text-xs font-black transition-all cursor-pointer ${
              viewMode === "dashboard"
                ? "bg-gradient-to-r from-electric-blue to-neon-purple text-white shadow-md shadow-blue-glow/25"
                : "text-gray-400 hover:text-white"
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>Dashboard</span>
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        
        {/* VIEW 1: SPOTIFY WRAPPED STORY WRAP MODE */}
        {viewMode === "story" && (
          <motion.div
            key="story-mode-layout"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.3 }}
            className="w-full flex justify-center py-4"
          >
            {/* Main Instagram Frame Mockup */}
            <div 
              onClick={(e) => e.stopPropagation()} // keep card distinct for click sparkle bounds
              className="relative w-full max-w-[430px] aspect-[9/16] min-h-[580px] rounded-3xl bg-gradient-to-b from-[#090812] via-[#050409] to-[#010103] border border-neon-purple/20 overflow-hidden shadow-2xl flex flex-col justify-between p-5 relative z-25 group"
            >
              {/* Morphing Neon Lava Spotlights */}
              <div className="absolute top-[-100px] left-[-100px] w-64 h-64 rounded-full bg-neon-pink/15 blur-[60px] pointer-events-none animate-float-slow"></div>
              <div className="absolute bottom-[-100px] right-[-100px] w-64 h-64 rounded-full bg-electric-blue/15 blur-[60px] pointer-events-none animate-float-slow" style={{ animationDelay: "2s" }}></div>
              <div className="absolute top-[40%] left-[30%] w-48 h-48 rounded-full bg-neon-purple/10 blur-[80px] pointer-events-none"></div>

              {/* Story Top Progress Bars */}
              <div className="flex gap-1.5 w-full relative z-30 mb-2">
                {Array.from({ length: totalSlides }).map((_, idx) => (
                  <div key={idx} className="flex-grow h-1 bg-white/10 rounded-full overflow-hidden relative shadow-inner">
                    <div
                      className="bg-gradient-to-r from-neon-pink to-neon-purple h-full rounded-full transition-all duration-100 ease-linear"
                      style={{
                        width:
                          idx < currentSlide
                            ? "100%"
                            : idx === currentSlide
                            ? `${progress}%`
                            : "0%"
                      }}
                    ></div>
                  </div>
                ))}
              </div>

              {/* Story Header Controls */}
              <div className="flex justify-between items-center relative z-30 mb-4 px-1">
                <span className="text-[10px] font-black uppercase tracking-widest text-neon-pink text-glow-pink">
                  🧪 Rizzology Wrapped
                </span>
                
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => {
                      playClick();
                      setStoryPaused(!storyPaused);
                    }}
                    className="p-1.5 rounded-full bg-white/5 border border-white/10 text-white hover:bg-white/10 active:scale-90 transition-all cursor-pointer"
                    title={storyPaused ? "Resume auto-play" : "Pause auto-play"}
                  >
                    {storyPaused ? <Play className="w-3.5 h-3.5 fill-white text-white" /> : <Pause className="w-3.5 h-3.5 fill-white text-white" />}
                  </button>
                  <span className="text-[10px] font-bold text-gray-500">
                    {currentSlide + 1} / {totalSlides}
                  </span>
                </div>
              </div>

              {/* STORY SLIDES CONTENTS */}
              <div className="flex-grow flex items-center justify-center relative z-20 w-full mb-6">
                
                <AnimatePresence mode="wait">
                  
                  {/* SLIDE 0: COSMIC ARCHETYPE CLASSIFICATION */}
                  {currentSlide === 0 && (
                    <motion.div
                      key="slide-cosmic"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -15 }}
                      className="text-center flex flex-col items-center gap-6 px-3"
                    >
                      <span className="text-[10px] font-bold tracking-widest text-neon-purple uppercase bg-neon-purple/10 border border-neon-purple/20 px-3 py-1 rounded-full">
                        Chemistry Archetype Decoded
                      </span>
                      
                      <div className="relative w-36 h-36 flex items-center justify-center">
                        <div className="absolute inset-0 bg-radial-glow opacity-80 blur-2xl animate-float-slow bg-gradient-to-tr from-neon-pink via-neon-purple to-electric-blue rounded-full"></div>
                        <svg className="w-24 h-24 relative z-10 filter drop-shadow-[0_0_12px_#8b5cf6] animate-morph" viewBox="0 0 100 100">
                          <path 
                            d="M38,20 L62,20 L62,35 L78,72 C82,80 75,88 66,88 L34,88 C25,88 18,80 22,72 L38,35 Z" 
                            fill="none" 
                            stroke="#ffffff" 
                            strokeWidth="3.5" 
                            strokeLinejoin="round" 
                          />
                          <motion.path 
                            d="M27,62 L73,62 C75,70 73,78 68,82 C64,86 58,86 50,86 C42,86 36,86 32,82 C27,78 25,70 27,62 Z" 
                            fill="#ff007f" 
                            animate={{ fill: ["#ff007f", "#8b5cf6", "#06b6d4", "#ff007f"] }}
                            transition={{ duration: 4, repeat: Infinity }}
                          />
                        </svg>
                      </div>

                      <div>
                        <h2 className="text-3xl font-extrabold text-white text-glow-pink tracking-tight leading-none uppercase">
                          {result.personalityType}
                        </h2>
                        <p className="text-xs text-gray-400 mt-2 max-w-[280px] mx-auto">
                          We mapped your astronomical details against double-text delays and overthinking tendencies.
                        </p>
                      </div>

                      <div className="mt-2 text-xs font-bold text-electric-blue">
                        {isCouple 
                          ? `${result.user1Name} + ${result.user2Name || "Crush"}` 
                          : `${result.user1Name}'s Romantic Blueprint`
                        }
                      </div>
                    </motion.div>
                  )}

                  {/* SLIDE 1: SAVAGE AI ROAST */}
                  {currentSlide === 1 && (
                    <motion.div
                      key="slide-roast"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="flex flex-col gap-4 text-center px-4 w-full"
                    >
                      <span className="text-[10px] font-bold tracking-widest text-neon-pink uppercase bg-neon-pink/10 border border-neon-pink/20 px-3 py-1 rounded-full self-center">
                        🔥 Savage AI Roast Report
                      </span>

                      <div className="glass-panel p-5 rounded-2xl border-neon-pink/20 relative shadow-inner text-left mt-3">
                        <div className="absolute top-2 right-4 text-3xl text-neon-pink/25 font-black">“</div>
                        <p className="text-sm font-semibold italic text-gray-200 leading-relaxed pt-2">
                          {result.roastText}
                        </p>
                        <div className="absolute bottom-2 left-4 text-3xl text-neon-pink/25 font-black">”</div>
                      </div>

                      <p className="text-[10px] text-gray-500 italic mt-1 self-center">
                        Warning: Contains unfiltered reality checks.
                      </p>
                    </motion.div>
                  )}

                  {/* SLIDE 2: THE SCIENTIFIC SPECTRUMS */}
                  {currentSlide === 2 && (
                    <motion.div
                      key="slide-stats"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -15 }}
                      className="flex flex-col gap-4 w-full px-2 justify-center"
                    >
                      <div className="text-center">
                        <span className="text-[10px] font-bold tracking-widest text-electric-blue uppercase bg-electric-blue/10 border border-electric-blue/20 px-3 py-1 rounded-full">
                          Vibe Diagnostic Spectrums
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-4 mt-2">
                        {[
                          { name: "Loyalty 👑", val: result.loyaltyScore, color: "from-emerald-500 to-teal-400" },
                          { name: "Drama 🎭", val: result.dramaScore, color: "from-neon-pink to-pink-500" },
                          { name: "Delulu ✨", val: result.deluluScore, color: "from-neon-purple to-purple-500" },
                          { name: "Overthinking 🧠", val: result.overthinkingScore, color: "from-electric-blue to-cyan-500" }
                        ].map((stat, idx) => (
                          <div key={idx} className="glass-panel p-3.5 rounded-xl border-white/5 flex flex-col gap-1 relative overflow-hidden">
                            <span className="text-[10px] font-bold text-gray-400">{stat.name}</span>
                            <div className="flex justify-between items-baseline mt-1">
                              <span className="text-xl font-black text-white">{stat.val}%</span>
                            </div>
                            <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden mt-1.5">
                              <div className={`bg-gradient-to-r ${stat.color} h-full transition-all duration-300`} style={{ width: `${stat.val}%` }}></div>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="glass-panel p-3 rounded-xl border-white/5 text-center mt-2 flex justify-between items-center">
                        <span className="text-[10px] font-bold text-gray-400">Communication Match</span>
                        <span className="text-xs font-black text-amber-400">{result.communicationScore}%</span>
                      </div>
                    </motion.div>
                  )}

                  {/* SLIDE 3: SPARKS & ROMANCE INSIGHTS */}
                  {currentSlide === 3 && (
                    <motion.div
                      key="slide-sparks"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="flex flex-col gap-4 w-full px-2"
                    >
                      {isCouple ? (
                        <>
                          <div className="text-center mb-2">
                            <span className="text-[10px] font-bold tracking-widest text-neon-pink uppercase bg-neon-pink/10 border border-neon-pink/20 px-3 py-1 rounded-full">
                              Spark Compatibility
                            </span>
                          </div>

                          <div className="flex flex-col items-center justify-center py-2 relative">
                            <div className="w-24 h-24 rounded-full border-4 border-neon-pink/25 border-t-neon-pink border-r-neon-purple flex flex-col items-center justify-center shadow-pink-glow relative z-10">
                              <span className="text-2xl font-black text-white">{metrics.EmotionalMatch}%</span>
                              <span className="text-[7px] uppercase tracking-wider text-gray-400 font-bold">Spark Match</span>
                            </div>
                          </div>

                          <div className="flex flex-col gap-2.5 mt-1">
                            {[
                              { label: "Ghosting Risk 👻", val: metrics.GhostingRisk, color: "bg-neon-pink" },
                              { label: "Fight Probability 🌋", val: metrics.FightProbability, color: "bg-neon-purple" },
                              { label: "Marriage Chance 💍", val: metrics.MarriageChance, color: "bg-emerald-400" }
                            ].map((row, idx) => (
                              <div key={idx} className="flex flex-col gap-1">
                                <div className="flex justify-between text-[10px] font-bold">
                                  <span className="text-gray-400">{row.label}</span>
                                  <span className="text-white">{row.val}%</span>
                                </div>
                                <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                                  <div className={`${row.color} h-full`} style={{ width: `${row.val}%` }}></div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="text-center mb-2">
                            <span className="text-[10px] font-bold tracking-widest text-electric-blue uppercase bg-electric-blue/10 border border-electric-blue/20 px-3 py-1 rounded-full">
                              Your Cosmic Aura
                            </span>
                          </div>

                          <div className="flex items-center justify-center py-2 relative">
                            {/* Glowing Aura droplet */}
                            <div 
                              className="w-20 h-20 rounded-full blur-[20px] opacity-75 absolute"
                              style={{ 
                                background: `radial-gradient(circle, ${extras.AuraType.includes("Pink") ? "#ff007f" : extras.AuraType.includes("Blue") ? "#06b6d4" : "#8b5cf6"} 0%, transparent 70%)` 
                              }}
                            ></div>
                            <div className="w-20 h-20 rounded-full border border-white/20 flex items-center justify-center relative z-10 bg-black/40">
                              <Sparkles className="w-6 h-6 text-white animate-pulse" />
                            </div>
                          </div>

                          <div className="flex flex-col gap-3 mt-2">
                            <div className="glass-panel p-3 rounded-xl border-white/5 flex flex-col gap-0.5">
                              <span className="text-[8px] uppercase tracking-widest text-gray-500 font-bold">Aura Hue</span>
                              <span className="text-xs font-bold text-white text-glow-blue">{extras.AuraType}</span>
                            </div>

                            <div className="glass-panel p-3 rounded-xl border-white/5 flex flex-col gap-0.5">
                              <span className="text-[8px] uppercase tracking-widest text-gray-500 font-bold">Texting Configuration</span>
                              <span className="text-xs font-bold text-neon-pink">{extras.TextingStyle}</span>
                            </div>

                            <div className="glass-panel p-3 rounded-xl border-white/5 flex flex-col gap-0.5">
                              <span className="text-[8px] uppercase tracking-widest text-gray-500 font-bold">Bollywood Counterpart</span>
                              <span className="text-xs font-bold text-emerald-400">{extras.BollywoodCouple}</span>
                            </div>
                          </div>
                        </>
                      )}
                    </motion.div>
                  )}

                  {/* SLIDE 4: THE FLAGS */}
                  {currentSlide === 4 && (
                    <motion.div
                      key="slide-flags"
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      className="flex flex-col gap-4 w-full px-2 justify-center"
                    >
                      <div className="text-center">
                        <span className="text-[10px] font-bold tracking-widest text-neon-pink uppercase bg-neon-pink/10 border border-neon-pink/20 px-3 py-1 rounded-full">
                          Flags Diagnostic Report
                        </span>
                      </div>

                      {/* Red flag card */}
                      <div className="glass-panel p-3.5 rounded-xl border-neon-pink/20 bg-neon-pink/5 flex flex-col gap-2">
                        <span className="text-xs font-extrabold text-neon-pink flex items-center gap-1.5">
                          <span>🚩</span>
                          <span>Red Flags (No Cap)</span>
                        </span>
                        <div className="flex flex-col gap-1">
                          {flags.RedFlags?.slice(0, 2).map((flag: string, i: number) => (
                            <p key={i} className="text-[11px] text-gray-300 font-medium truncate">
                              • {flag}
                            </p>
                          ))}
                        </div>
                      </div>

                      {/* Green flag card */}
                      <div className="glass-panel p-3.5 rounded-xl border-emerald-500/20 bg-emerald-500/5 flex flex-col gap-2">
                        <span className="text-xs font-extrabold text-emerald-400 flex items-center gap-1.5">
                          <span>💚</span>
                          <span>Green Flags</span>
                        </span>
                        <div className="flex flex-col gap-1">
                          {flags.GreenFlags?.slice(0, 2).map((flag: string, i: number) => (
                            <p key={i} className="text-[11px] text-gray-300 font-medium truncate">
                              • {flag}
                            </p>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* SLIDE 5: LOVE TIMELINE PREDICTION CAROUSEL */}
                  {currentSlide === 5 && (
                    <motion.div
                      key="slide-timeline"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -15 }}
                      className="flex flex-col gap-4 w-full px-2 justify-center"
                    >
                      <div className="text-center">
                        <span className="text-[10px] font-bold tracking-widest text-neon-purple uppercase bg-neon-purple/10 border border-neon-purple/20 px-3 py-1 rounded-full">
                          Love Timeline Predictions
                        </span>
                      </div>

                      <div className="flex flex-col gap-3 mt-2 max-h-[300px] overflow-y-auto pr-1">
                        {timeline.slice(0, 3).map((event, idx) => (
                          <div key={idx} className="glass-panel p-3 rounded-xl border-white/5 flex gap-3 items-center">
                            <span className="w-5 h-5 rounded-full bg-gradient-to-r from-neon-pink to-neon-purple flex items-center justify-center text-[9px] font-bold text-white shadow-pink-glow shrink-0">
                              {idx + 1}
                            </span>
                            <p className="text-[11px] font-semibold text-gray-200 leading-snug">
                              {event}
                            </p>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {/* SLIDE 6: SUMMARY & DOWNLOAD */}
                  {currentSlide === 6 && (
                    <motion.div
                      key="slide-export"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="flex flex-col gap-4 w-full px-3 text-center justify-center items-center"
                    >
                      <span className="text-[10px] font-bold tracking-widest text-emerald-400 uppercase bg-emerald-400/10 border border-emerald-400/20 px-3 py-1 rounded-full">
                        Ready To Share!
                      </span>

                      {/* Small Preview card image mockup */}
                      <div className="aspect-[9/16] w-24 rounded-lg bg-gradient-to-br from-[#12001a] via-[#05050c] to-[#00101b] border border-neon-purple/40 p-2 flex flex-col justify-between text-center relative overflow-hidden shadow-2xl mt-2">
                        <span className="text-[5px] text-neon-pink font-bold">🧪 RIZZOLOGY</span>
                        <div className="flex flex-col gap-0.5 my-auto">
                          <span className="text-[7px] text-white font-extrabold truncate px-0.5 leading-none">{result.personalityType}</span>
                          <span className="text-[4px] text-electric-blue font-bold">Zodiac Wrapped</span>
                        </div>
                        <div className="bg-white/5 rounded px-0.5 py-0.5 text-[4px] text-left truncate leading-tight border border-white/5">
                          "{result.roastText}"
                        </div>
                      </div>

                      <div className="flex flex-col gap-2 w-full mt-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            downloadShareImage();
                          }}
                          disabled={downloading}
                          className="w-full py-2.5 px-4 rounded-xl font-bold bg-gradient-to-r from-neon-pink to-neon-purple text-white hover:scale-102 active:scale-98 transition-all flex items-center justify-center gap-1.5 text-xs cursor-pointer shadow-lg disabled:opacity-40 disabled:pointer-events-none"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>{downloading ? "Formatting card..." : "Download Share Card PNG"}</span>
                        </button>

                        <div className="grid grid-cols-2 gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              copyCaption();
                            }}
                            className="py-2.5 px-2 rounded-xl font-bold bg-white/5 border border-white/10 hover:bg-white/10 text-white flex items-center justify-center gap-1 text-[10px] transition-all cursor-pointer"
                          >
                            {copiedCaption ? <Check className="w-3 text-emerald-400" /> : <Copy className="w-3" />}
                            <span>Caption</span>
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              copyLink();
                            }}
                            className="py-2.5 px-2 rounded-xl font-bold bg-white/5 border border-white/10 hover:bg-white/10 text-white flex items-center justify-center gap-1 text-[10px] transition-all cursor-pointer"
                          >
                            {copiedLink ? <Check className="w-3 text-emerald-400" /> : <Share2 className="w-3" />}
                            <span>Copy Link</span>
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                  
                </AnimatePresence>

              </div>

              {/* Story Manual Navigation click zones (Tap right to advance, tap left to reverse) */}
              <div className="absolute inset-0 flex relative z-10 pointer-events-none">
                <div 
                  onClick={(e) => {
                    e.stopPropagation();
                    prevSlide();
                  }}
                  className="w-[35%] h-[80%] absolute left-0 bottom-10 cursor-w-resize pointer-events-auto"
                  title="Previous slide"
                ></div>
                <div 
                  onClick={(e) => {
                    e.stopPropagation();
                    nextSlide();
                  }}
                  className="w-[65%] h-[80%] absolute right-0 bottom-10 cursor-e-resize pointer-events-auto"
                  title="Next slide"
                ></div>
              </div>

              {/* Story Footer Navigation pill buttons */}
              <div className="flex justify-between items-center relative z-30 px-1 pt-2 border-t border-white/5">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    prevSlide();
                  }}
                  disabled={currentSlide === 0}
                  className="p-2 rounded-xl bg-white/5 border border-white/10 text-white hover:bg-white/10 active:scale-95 transition-all disabled:opacity-30 disabled:pointer-events-none cursor-pointer flex items-center gap-1 text-[10px] font-bold"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>

                <div className="flex gap-1">
                  {Array.from({ length: totalSlides }).map((_, idx) => (
                    <div
                      key={idx}
                      onClick={(e) => {
                        e.stopPropagation();
                        triggerChime(idx);
                        setCurrentSlide(idx);
                        setProgress(0);
                      }}
                      className={`w-2 h-2 rounded-full cursor-pointer transition-all ${
                        currentSlide === idx ? "bg-neon-pink scale-125" : "bg-white/20 hover:bg-white/40"
                      }`}
                    ></div>
                  ))}
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (currentSlide === totalSlides - 1) {
                      setViewMode("dashboard");
                      playClick();
                    } else {
                      nextSlide();
                    }
                  }}
                  className="p-2 rounded-xl bg-white/5 border border-white/10 text-white hover:bg-white/10 active:scale-95 transition-all cursor-pointer flex items-center gap-1 text-[10px] font-bold"
                >
                  <span>{currentSlide === totalSlides - 1 ? "Dashboard" : "Next"}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

            </div>
          </motion.div>
        )}

        {/* VIEW 2: DETAILED DASHBOARD MODE */}
        {viewMode === "dashboard" && (
          <motion.div
            key="dashboard-mode-layout"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 15 }}
            transition={{ duration: 0.3 }}
            className="flex flex-col gap-8 w-full"
          >
            
            {/* Main Cover Section (Personality + Roast bubble) */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Visual Spotify Wrapped Left Card */}
              <div className="lg:col-span-7 glass-panel p-6 sm:p-8 rounded-3xl border-neon-pink/20 relative overflow-hidden flex flex-col justify-between min-h-[480px]">
                {/* Background Radial Glow */}
                <div className="absolute inset-0 bg-radial-glow opacity-30 pointer-events-none"></div>
                
                <div className="flex justify-between items-start relative z-10">
                  <span className="text-xs font-bold tracking-widest text-neon-pink uppercase bg-neon-pink/15 py-1 px-3 rounded-full border border-neon-pink/30 shadow-pink-glow">
                    Chemistry Badge 🧪
                  </span>
                  <span className="text-xs text-gray-400 font-semibold">{new Date(result.createdAt).toLocaleDateString()}</span>
                </div>

                <div className="my-10 relative z-10">
                  <span className="text-[10px] uppercase tracking-widest text-gray-500 block mb-1">We classified you as</span>
                  <h1 className="text-3xl sm:text-5xl font-extrabold text-white text-glow-pink tracking-tight leading-none mb-3 uppercase">
                    {result.personalityType}
                  </h1>
                  <h3 className="text-base sm:text-lg font-semibold bg-gradient-to-r from-electric-blue to-neon-purple bg-clip-text text-transparent">
                    {isCouple 
                      ? `${result.user1Name} + ${result.user2Name || "Crush"}` 
                      : `${result.user1Name}'s Romantic Blueprint`
                    }
                  </h3>
                </div>

                <div className="relative z-10 bg-white/5 border border-white/5 rounded-2xl p-5 flex flex-col gap-2 shadow-inner">
                  <span className="text-[9px] uppercase tracking-widest text-neon-pink font-bold flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-neon-pink animate-ping"></span>
                    <span>AI Roast Report</span>
                  </span>
                  <p className="text-sm italic text-gray-200 leading-relaxed font-medium">
                    "{result.roastText}"
                  </p>
                </div>
              </div>

              {/* Share & Actions Sidebar Panel */}
              <div className="lg:col-span-5 flex flex-col gap-6 w-full">
                <div className="glass-panel p-6 rounded-3xl border-neon-purple/20 flex flex-col gap-5">
                  <h3 className="font-extrabold text-lg text-white">Share Your Card 📲</h3>
                  <p className="text-xs text-gray-400">Save your custom neon card or copy the roast caption to post on Instagram Stories, TikTok, or WhatsApp!</p>

                  <div className="flex flex-col gap-3">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        downloadShareImage();
                      }}
                      disabled={downloading}
                      className="w-full py-3.5 px-4 rounded-xl font-bold bg-gradient-to-r from-neon-pink to-neon-purple text-white hover:scale-102 active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg disabled:opacity-40 disabled:pointer-events-none"
                    >
                      <Download className="w-4 h-4" />
                      <span>{downloading ? "Formatting card..." : "Download Share Card PNG"}</span>
                    </button>

                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        copyCaption();
                      }}
                      className="w-full py-3 px-4 rounded-xl font-bold bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 text-white flex items-center justify-center gap-2 text-xs transition-all cursor-pointer"
                    >
                      {copiedCaption ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                      <span>{copiedCaption ? "Caption Copied!" : "Copy Roast Caption"}</span>
                    </button>

                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        copyLink();
                      }}
                      className="w-full py-3 px-4 rounded-xl font-bold bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 text-white flex items-center justify-center gap-2 text-xs transition-all cursor-pointer"
                    >
                      {copiedLink ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
                      <span>{copiedLink ? "Link Copied!" : "Copy Analysis Link"}</span>
                    </button>
                  </div>

                  {/* Simulated Live Instagram Story preview mockup */}
                  <div className="border-t border-white/5 pt-4">
                    <span className="text-[10px] uppercase font-bold text-gray-500 block mb-2 text-center">Instagram Story Mockup</span>
                    <div className="aspect-[9/16] w-36 mx-auto rounded-xl bg-gradient-to-br from-[#12001a] via-[#05050c] to-[#00101b] border-2 border-neon-purple/40 p-2 flex flex-col justify-between text-center relative overflow-hidden shadow-2xl">
                      <div className="absolute inset-0 bg-radial-glow opacity-30"></div>
                      <span className="text-[7px] text-neon-pink font-bold relative z-10">🧪 RIZZOLOGY</span>
                      <div className="my-auto relative z-10 flex flex-col gap-1">
                        <span className="text-[9px] text-white font-extrabold truncate px-1 leading-none">{result.personalityType}</span>
                        <span className="text-[6px] text-electric-blue font-semibold">Spark Match</span>
                      </div>
                      <div className="bg-white/5 rounded p-1 text-[5px] text-left relative z-10 border border-white/5 truncate max-w-full">
                        "{result.roastText}"
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            </section>

            {/* Chemistry & Aura Indicators Section */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Texting Style Card */}
              <div className="glass-panel p-6 rounded-2xl flex flex-col gap-3 justify-between border-white/5">
                <div className="flex flex-col gap-2">
                  <span className="text-[9px] uppercase tracking-widest font-bold text-neon-purple">Communication</span>
                  <h3 className="font-extrabold text-xl text-white">Texting Style</h3>
                  <p className="text-base text-neon-pink font-semibold">{extras.TextingStyle}</p>
                </div>
                <p className="text-xs text-gray-400">Seeded from your answer logs regarding dry texting, paragraph speeds, and reply delays.</p>
              </div>

              {/* Custom Glowing Mood Aura Card */}
              <div className="glass-panel p-6 rounded-2xl flex flex-col gap-3 justify-between border-white/5 relative overflow-hidden">
                <div 
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 rounded-full blur-[35px] opacity-45"
                  style={{ 
                    background: `radial-gradient(circle, ${extras.AuraType.includes("Pink") ? "#ff007f" : extras.AuraType.includes("Magenta") ? "#ff007f" : extras.AuraType.includes("Blue") ? "#06b6d4" : "#8b5cf6"} 0%, transparent 70%)` 
                  }}
                ></div>
                <div className="flex flex-col gap-2 relative z-10">
                  <span className="text-[9px] uppercase tracking-widest font-bold text-electric-blue">Vibe Aura</span>
                  <h3 className="font-extrabold text-xl text-white">Mood Aura</h3>
                  <p className="text-base text-glow-blue font-semibold text-white">{extras.AuraType}</p>
                </div>
                <p className="text-xs text-gray-400 relative z-10">A custom glowing CSS projection of your current emotional wavelength.</p>
              </div>

              {/* Bollywood Couple Card */}
              <div className="glass-panel p-6 rounded-2xl flex flex-col gap-3 justify-between border-white/5">
                <div className="flex flex-col gap-2">
                  <span className="text-[9px] uppercase tracking-widest font-bold text-emerald-400">Match Affinity</span>
                  <h3 className="font-extrabold text-xl text-white">Bollywood Counterpart</h3>
                  <p className="text-base text-emerald-400 font-semibold">{extras.BollywoodCouple}</p>
                </div>
                <p className="text-xs text-gray-400">The iconic Bollywood dynamic that represents your overall attachment configuration.</p>
              </div>
            </section>

            {/* Radial and Linear Gauge Statistics Dashboard */}
            <section className="glass-panel p-6 sm:p-8 rounded-3xl border-white/5">
              <h3 className="font-extrabold text-lg text-white mb-6">Relationship Chemistry Stats 📊</h3>
              <div className="grid grid-cols-2 md:grid-cols-6 gap-6 text-center">
                
                <div className="flex flex-col items-center gap-2">
                  <div className="w-20 h-20 rounded-full border-4 border-emerald-500/20 border-t-emerald-500 flex items-center justify-center relative shadow-emerald-500/5">
                    <span className="font-bold text-white text-base">{result.loyaltyScore}%</span>
                  </div>
                  <span className="text-xs font-semibold text-gray-400">Loyalty</span>
                </div>

                <div className="flex flex-col items-center gap-2">
                  <div className="w-20 h-20 rounded-full border-4 border-neon-pink/20 border-t-neon-pink flex items-center justify-center relative shadow-pink-glow">
                    <span className="font-bold text-white text-base">{result.dramaScore}%</span>
                  </div>
                  <span className="text-xs font-semibold text-gray-400">Drama</span>
                </div>

                <div className="flex flex-col items-center gap-2">
                  <div className="w-20 h-20 rounded-full border-4 border-neon-purple/20 border-t-neon-purple flex items-center justify-center relative shadow-purple-glow">
                    <span className="font-bold text-white text-base">{result.deluluScore}%</span>
                  </div>
                  <span className="text-xs font-semibold text-gray-400">Delulu Energy</span>
                </div>

                <div className="flex flex-col items-center gap-2">
                  <div className="w-20 h-20 rounded-full border-4 border-electric-blue/20 border-t-electric-blue flex items-center justify-center relative shadow-electric-blue/5">
                    <span className="font-bold text-white text-base">{result.overthinkingScore}%</span>
                  </div>
                  <span className="text-xs font-semibold text-gray-400">Overthinking</span>
                </div>

                <div className="flex flex-col items-center gap-2">
                  <div className="w-20 h-20 rounded-full border-4 border-amber-500/20 border-t-amber-500 flex items-center justify-center relative">
                    <span className="font-bold text-white text-base">{result.communicationScore}%</span>
                  </div>
                  <span className="text-xs font-semibold text-gray-400">Communication</span>
                </div>

                <div className="flex flex-col items-center gap-2">
                  <div className="w-20 h-20 rounded-full border-4 border-pink-400/20 border-t-pink-400 flex items-center justify-center relative">
                    <span className="font-bold text-white text-base">{result.emotionalAvailabilityScore}%</span>
                  </div>
                  <span className="text-xs font-semibold text-gray-400">Availability</span>
                </div>

              </div>
            </section>

            {/* Double Couple Compatibility Scores (only if couple match exists) */}
            {isCouple && (
              <section className="glass-panel p-6 sm:p-8 rounded-3xl border-neon-pink/20">
                <div className="flex items-center gap-2.5 mb-6">
                  <Heart className="w-5 h-5 text-neon-pink fill-neon-pink animate-pulse" />
                  <h3 className="font-extrabold text-lg text-white">Couple Match Analysis 💑</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Primary Gauge */}
                  <div className="flex flex-col items-center justify-center text-center border-r border-white/5 pr-0 md:pr-8">
                    <span className="text-xs text-gray-500 font-bold uppercase tracking-widest mb-2">Overall Connection Match</span>
                    <div className="w-36 h-36 rounded-full border-8 border-neon-pink/15 border-t-neon-pink border-r-neon-purple flex flex-col items-center justify-center shadow-pink-glow relative">
                      <span className="text-4xl font-extrabold text-white">{metrics.EmotionalMatch}%</span>
                      <span className="text-[9px] uppercase tracking-wider text-gray-400 font-bold">Spark Match</span>
                    </div>
                  </div>

                  {/* Slider list */}
                  <div className="flex flex-col gap-4 justify-center">
                    
                    <div>
                      <div className="flex justify-between text-xs font-bold mb-1">
                        <span className="text-gray-400">Ghosting Risk</span>
                        <span className="text-neon-pink">{metrics.GhostingRisk}%</span>
                      </div>
                      <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                        <div className="bg-neon-pink h-full transition-all duration-300" style={{ width: `${metrics.GhostingRisk}%` }}></div>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs font-bold mb-1">
                        <span className="text-gray-400">Fight Probability</span>
                        <span className="text-neon-purple">{metrics.FightProbability}%</span>
                      </div>
                      <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                        <div className="bg-neon-purple h-full transition-all duration-300" style={{ width: `${metrics.FightProbability}%` }}></div>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs font-bold mb-1">
                        <span className="text-gray-400">Reply Speed Compatibility</span>
                        <span className="text-electric-blue">{metrics.ReplySpeedMatch}%</span>
                      </div>
                      <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                        <div className="bg-electric-blue h-full transition-all duration-300" style={{ width: `${metrics.ReplySpeedMatch}%` }}></div>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs font-bold mb-1">
                        <span className="text-gray-400">Marriage Chance</span>
                        <span className="text-emerald-400">{metrics.MarriageChance}%</span>
                      </div>
                      <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                        <div className="bg-emerald-400 h-full transition-all duration-300" style={{ width: `${metrics.MarriageChance}%` }}></div>
                      </div>
                    </div>

                  </div>
                </div>
              </section>
            )}

            {/* Red Flags / Green Flags side-by-side comparative inspection */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Red Flags */}
              <div className="glass-panel p-6 rounded-3xl border-neon-pink/15">
                <h4 className="text-neon-pink font-extrabold text-base mb-4 flex items-center gap-2 text-glow-pink">
                  <span>🚩</span>
                  <span>Unfiltered Red Flags</span>
                </h4>
                <ul className="flex flex-col gap-3">
                  {flags.RedFlags?.map((flag: string, idx: number) => (
                    <li key={idx} className="glass-panel p-3.5 rounded-xl border-white/5 text-xs text-gray-200 flex items-start gap-3">
                      <span className="text-neon-pink">✦</span>
                      <span>{flag}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Green Flags */}
              <div className="glass-panel p-6 rounded-3xl border-emerald-500/10">
                <h4 className="text-emerald-400 font-extrabold text-base mb-4 flex items-center gap-2">
                  <span>💚</span>
                  <span>Honorable Green Flags</span>
                </h4>
                <ul className="flex flex-col gap-3">
                  {flags.GreenFlags?.map((flag: string, idx: number) => (
                    <li key={idx} className="glass-panel p-3.5 rounded-xl border-white/5 text-xs text-gray-200 flex items-start gap-3">
                      <span className="text-emerald-400">✦</span>
                      <span>{flag}</span>
                    </li>
                  ))}
                </ul>
              </div>

            </section>

            {/* Fake Future Timeline vertical prediction nodes */}
            <section className="glass-panel p-6 sm:p-8 rounded-3xl border-white/5">
              <h3 className="font-extrabold text-lg text-white mb-8 flex items-center gap-2">
                <span>⏱️</span>
                <span>Your Chaotic Love Timeline</span>
              </h3>
              
              <div className="relative border-l border-white/10 pl-6 flex flex-col gap-8 max-w-2xl mx-auto py-2">
                {timeline.map((event, idx) => (
                  <div key={idx} className="relative group">
                    <span className="absolute -left-[31px] top-1.5 w-4 h-4 rounded-full bg-gradient-to-r from-neon-pink to-neon-purple border-2 border-dark-black z-10 group-hover:scale-125 transition-transform duration-200 shadow-pink-glow"></span>
                    
                    <div className="glass-panel p-4 rounded-2xl border-white/5 group-hover:border-neon-purple/20 transition-all">
                      <p className="text-xs font-bold text-neon-pink mb-1">Phase {idx + 1}</p>
                      <p className="text-xs sm:text-sm text-gray-200 leading-relaxed font-semibold">{event}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}
