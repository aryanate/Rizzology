"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { API, isBackendAlive } from "@/lib/api";
import { 
  Sparkles, Heart, Activity, ShieldAlert, Award, ArrowRight, 
  Compass, Flame, Smile, Star, Zap, Eye, RefreshCw, User as UserIcon, Calendar
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { playClick, playSweep, playSuccess } from "@/lib/audio";

export default function LandingPage() {
  const [backendStatus, setBackendStatus] = useState<"checking" | "online" | "offline">("checking");
  const [recentCards, setRecentCards] = useState<any[]>([]);
  const [userName, setUserName] = useState("");
  const [userDOB, setUserDOB] = useState("");
  const [userGender, setUserGender] = useState("");
  const [authProfile, setAuthProfile] = useState<any>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [matchMode, setMatchMode] = useState(false);

  // Instant Zodiac Vibe Matcher Widget State
  const [userZodiac, setUserZodiac] = useState("Aries");
  const [crushZodiac, setCrushZodiac] = useState("Single");
  const [instantPrediction, setInstantPrediction] = useState<string | null>(null);
  const [isMatchingInstant, setIsMatchingInstant] = useState(false);
  const [instantStage, setInstantStage] = useState("");

  const zodiacSigns = [
    { name: "Aries", emoji: "♈" }, { name: "Taurus", emoji: "♉" }, 
    { name: "Gemini", emoji: "♊" }, { name: "Cancer", emoji: "♋" },
    { name: "Leo", emoji: "♌" }, { name: "Virgo", emoji: "♍" }, 
    { name: "Libra", emoji: "♎" }, { name: "Scorpio", emoji: "♏" },
    { name: "Sagittarius", emoji: "♐" }, { name: "Capricorn", emoji: "♑" }, 
    { name: "Aquarius", emoji: "♒" }, { name: "Pisces", emoji: "♓" }
  ];

  // Mouse move spotlight effect state
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const handleMouseMove = (e: React.MouseEvent) => {
    if (typeof window !== "undefined") {
      const rect = e.currentTarget.getBoundingClientRect();
      setMousePosition({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      });
    }
  };

  useEffect(() => {
    // Check connection to ASP.NET Backend
    isBackendAlive().then((alive) => {
      setBackendStatus(alive ? "online" : "offline");
    });

    // Check if user already exists in localStorage
    const saved = localStorage.getItem("rizz_user");
    if (saved) {
      setAuthProfile(JSON.parse(saved));
    }

    // Load recent compatibility cards
    API.getRecentResults().then((cards) => {
      setRecentCards(cards);
    });
  }, []);

  const handleGuestLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName || !userDOB) return;

    const user = await API.guestLogin(userName, userDOB, userGender || undefined);
    localStorage.setItem("rizz_user", JSON.stringify(user));
    setAuthProfile(user);
    setShowAuthModal(false);

    // Redirect to quiz page
    window.location.href = `/quiz?mode=${matchMode ? "couple" : "single"}`;
  };

  const handleGoogleMockLogin = async () => {
    const user = await API.googleLogin(
      "Unstable Lover ✨",
      "lover@rizzology.com",
      "google_mock_12345"
    );
    localStorage.setItem("rizz_user", JSON.stringify(user));
    setAuthProfile(user);
    setShowAuthModal(false);
    window.location.href = `/quiz?mode=${matchMode ? "couple" : "single"}`;
  };

  const handleSignOut = () => {
    localStorage.removeItem("rizz_user");
    if (typeof window !== "undefined") {
      localStorage.removeItem("local_recents");
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && (key.startsWith("result_") || key.startsWith("quiz_answers_"))) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach(key => localStorage.removeItem(key));
    }
    setAuthProfile(null);
    setRecentCards([]);
  };

  const startQuizFlow = (coupleMode: boolean) => {
    setMatchMode(coupleMode);
    if (!authProfile) {
      setShowAuthModal(true);
    } else {
      window.location.href = `/quiz?mode=${coupleMode ? "couple" : "single"}`;
    }
  };

  const calculateInstantMatch = () => {
    setIsMatchingInstant(true);
    setInstantPrediction(null);
    setInstantStage("ALIGNING COSMIC TRANSITS... 🔮");
    playSweep();

    // Stage 2
    setTimeout(() => {
      setInstantStage("SCANNING FOR REPLY DELAYS... ⏳");
      playSweep();
    }, 600);

    // Stage 3
    setTimeout(() => {
      setInstantStage("SEPARATING DELULU COEFFICIENTS... 🧠");
      playSweep();
    }, 1200);

    // Final result
    setTimeout(() => {
      const singleRoasts: Record<string, string> = {
        Aries: "♈ As an Aries, your rizz is at 98% but your patience is at 2%. You want love NOW, or you're running away. 🏃‍♂️💨",
        Taurus: "♉ You love luxury and consistency, which is a green flag, but you'd rather argue for 4 days than admit you were wrong. 😤",
        Gemini: "♊ You have 2 personalities and BOTH of them are currently overthinking a text message from a week ago. 💀🧠",
        Cancer: "♋ You are currently walking in the rain pretending you are the main character in an indie music video. 🌧️🥺",
        Leo: "♌ 10/10 main character energy. You expect a 3-page handwritten apology but reply with 'k'. 💅👑",
        Virgo: "♍ You are a professional overthinker. If stalking followers was an Olympic sport, you'd have a gold medal. 🕵️‍♂️🥇",
        Libra: "♎ You literally took 3 hours to decide what to wear today and you still want someone else to make all your life decisions. 🫠",
        Scorpio: "♏ You soft-block people just to see if they'll notice. Emotionally dangerous but online 24/7. 🕵️‍♀️🚩",
        Sagittarius: "♐ Your attachment style is 'running away at the first sign of emotional maturity'. You ghost to stay safe. 🏃‍♂️🌾",
        Capricorn: "♑ You are in a committed relationship with your Google Calendar and work planner. Touch some grass. 📅💼",
        Aquarius: "♒ You claim you want deep connection but break out in a sweat if someone asks 'how was your day'. 🏃‍♂️🧪",
        Pisces: "♓ You build a whole Pinterest wedding board with someone who viewed your Instagram story once. Delusional. 🔮👰"
      };

      const coupleRoasts: Record<string, string[]> = {
        Aries: [
          "Aries + Fire signs: Absolute fire pairing. You either design matching Pinterest boards or scream at 3 AM. 🔥💥",
          "Aries + Water signs: You are literally trying to drown their flames, and they are evaporating your patience. 🌊🔥"
        ],
        Gemini: [
          "Gemini + Scorpio: Two FBI agents trying to investigate each other. Absolute chaos. 10/10 toxicity. 🕵️‍♂️🚩",
          "Gemini + Libra: Non-stop talking. Your late-night conversations are basically two podcasts recording simultaneously. 🎙️⚡"
        ],
        Scorpio: [
          "Scorpio + Scorpio: Double red flag disaster. The mutual soft-blocking frequency is off the charts. 🌋💀",
          "Scorpio + Leo: Two egos competing for one mirror. But the chemistry is undeniably electric. ⚡💅"
        ]
      };

      if (crushZodiac === "Single") {
        setInstantPrediction(singleRoasts[userZodiac]);
      } else {
        const key = userZodiac === "Scorpio" || userZodiac === "Gemini" || userZodiac === "Aries" ? userZodiac : "Aries";
        const options = coupleRoasts[key] || [
          `A classic ${userZodiac} and ${crushZodiac} pairing. One of you views messages in 2 seconds, while the other takes 4 business days. 💀⏳`,
          `Sparks rating: 85% Delulu Match. You are either planning a wedding or ignoring double texts for 3 days. 💍🔮`
        ];
        const selected = options[Math.floor(Math.random() * options.length)];
        setInstantPrediction(selected);
      }
      setIsMatchingInstant(false);
      playSuccess();
    }, 1800);
  };

  return (
    <div 
      onMouseMove={handleMouseMove}
      className="w-full flex-grow flex flex-col justify-between py-12 px-4 relative z-10 overflow-hidden"
    >
      {/* Premium Spotlight Background Follower */}
      <div 
        className="absolute w-[400px] h-[400px] rounded-full pointer-events-none opacity-20 blur-[100px] transition-all duration-300 z-0 bg-radial-glow"
        style={{
          left: `${mousePosition.x - 200}px`,
          top: `${mousePosition.y - 200}px`,
        }}
      ></div>

      {/* Sandbox Connection State Capsule */}
      <div className="max-w-md mx-auto mb-6 relative z-10">
        {backendStatus === "online" && (
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold glass-panel text-emerald-400 border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.1)]"
          >
            <Activity className="w-3 h-3 animate-pulse" />
            <span>Connected to SQLite ASP.NET API 🚀</span>
          </motion.div>
        )}
        {backendStatus === "offline" && (
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold glass-panel text-neon-pink text-glow-pink border-neon-pink/30 animate-pulse"
          >
            <ShieldAlert className="w-3 h-3" />
            <span>Backend offline • Sandbox Active 🔮</span>
          </motion.div>
        )}
        {backendStatus === "checking" && (
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold glass-panel text-gray-400">
            <div className="w-2 h-2 rounded-full bg-gray-500 animate-ping"></div>
            <span>Scanning cosmic channels...</span>
          </div>
        )}
      </div>

      {/* Floating Interactive Decorative Icons */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden max-w-5xl mx-auto z-0">
        <span className="absolute top-[15%] left-[5%] text-4xl opacity-30 animate-float-slow filter drop-shadow-[0_0_15px_#ff007f]">💅</span>
        <span className="absolute top-[10%] right-[8%] text-5xl opacity-35 animate-float-medium filter drop-shadow-[0_0_20px_#8b5cf6]">🧪</span>
        <span className="absolute bottom-[40%] left-[8%] text-4xl opacity-20 animate-float-fast">💀</span>
        <span className="absolute bottom-[42%] right-[10%] text-4xl opacity-25 animate-float-slow filter drop-shadow-[0_0_15px_#06b6d4]">🚩</span>
        <span className="absolute top-[45%] left-[2%] text-3xl opacity-20 animate-float-medium">🥺</span>
        <span className="absolute bottom-[20%] right-[3%] text-5xl opacity-35 animate-float-fast">🫠</span>
      </div>

      {/* Hero Section */}
      <section className="text-center max-w-3xl mx-auto mt-6 relative z-10">
        
        {/* Glow Tagline */}
        <div className="inline-block text-[10px] font-bold tracking-widest text-glow-pink text-neon-pink uppercase mb-3 bg-neon-pink/10 border border-neon-pink/25 rounded-full px-4 py-1 animate-pulse">
          🔥 Spotify Wrapped for your talking stages
        </div>

        <h1 className="text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight leading-none mb-6">
          Decode Your{" "}
          <span className="bg-gradient-to-r from-neon-pink via-neon-purple to-electric-blue bg-clip-text text-transparent text-glow-purple drop-shadow-md">
            Relationship Personality
          </span>
        </h1>
        
        <p className="text-base sm:text-xl text-gray-400 max-w-xl mx-auto mb-10 font-medium leading-relaxed">
          Get custom compatibility scores, red/green flags, dynamic aura gradients & savage AI-style roasts. 100% aesthetic, 0% real astrology.
        </p>

        {/* User Info Bar if signed in */}
        {authProfile && (
          <div className="mb-8 flex items-center justify-center gap-2">
            <span className="text-xs glass-panel py-1 px-3.5 rounded-full border-neon-purple/20 text-gray-300">
              Welcome, <span className="font-semibold text-neon-pink">{authProfile.name}</span> 🧪
            </span>
            <button 
              onClick={handleSignOut} 
              className="text-[10px] text-gray-500 hover:text-white underline cursor-pointer transition-colors"
            >
              Sign out
            </button>
          </div>
        )}

        {/* Action CTAs */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center px-4 max-w-lg mx-auto mb-16 relative z-10">
          <button
            onClick={() => startQuizFlow(false)}
            className="w-full sm:w-1/2 py-4 px-6 rounded-2xl font-bold bg-gradient-to-r from-neon-pink to-neon-purple text-white shadow-[0_0_20px_rgba(255,0,127,0.25)] hover:shadow-[0_0_35px_rgba(255,0,127,0.45)] hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer flex items-center justify-center gap-2 group"
          >
            <span>Analyze My Rizz</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
          </button>
          <button
            onClick={() => startQuizFlow(true)}
            className="w-full sm:w-1/2 py-4 px-6 rounded-2xl font-bold bg-white/5 border border-white/10 hover:border-electric-blue/40 text-white hover:bg-white/10 hover:shadow-[0_0_25px_rgba(6,182,212,0.15)] hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer flex items-center justify-center gap-2"
          >
            <Heart className="w-4 h-4 text-neon-pink fill-neon-pink animate-pulse" />
            <span>Match With Crush</span>
          </button>
        </div>
      </section>

      {/* NEW WIDGET: INSTANT ZODIAC RIZZ MATCHER */}
      <section className="max-w-xl mx-auto w-full mb-20 px-4 relative z-10">
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border-neon-purple/20 relative overflow-hidden shadow-2xl">
          {/* Laser Scanner Sweep Line */}
          {isMatchingInstant && (
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-neon-pink to-transparent animate-laser-sweep opacity-80 z-20 pointer-events-none"></div>
          )}

          <div className="absolute top-0 right-0 p-3 bg-neon-purple/10 border-l border-b border-neon-purple/20 rounded-bl-2xl text-xs text-neon-purple font-extrabold flex items-center gap-1">
            <Zap className="w-3.5 h-3.5 text-neon-pink animate-pulse" />
            <span>INSTANT WIDGET</span>
          </div>

          <h3 className="text-lg sm:text-xl font-black mb-1 text-white flex items-center gap-2">
            <span>Cosmic Vibe Matcher 🔮</span>
          </h3>
          <p className="text-xs text-gray-400 mb-6">
            Pick zodiac signs to instantly calculate compatibility roasts without answering the full quiz.
          </p>

          <div className="flex flex-col gap-4">
            {/* User Zodiac select */}
            <div>
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-2">Your Zodiac Sign</span>
              <div className="grid grid-cols-6 gap-2">
                {zodiacSigns.map((z, idx) => (
                  <button
                    key={idx}
                    onClick={() => { setUserZodiac(z.name); playClick(); }}
                    className={`py-2 rounded-xl text-center text-xs font-bold transition-all border flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                      userZodiac === z.name
                        ? "bg-gradient-to-tr from-neon-pink/20 to-neon-purple/20 border-neon-pink shadow-[0_0_10px_rgba(255,0,127,0.15)] text-white"
                        : "glass-panel border-white/5 text-gray-400 hover:text-white"
                    }`}
                    title={z.name}
                  >
                    <span className="text-base">{z.emoji}</span>
                    <span className="text-[8px] uppercase tracking-wider hidden sm:inline">{z.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Crush Zodiac select */}
            <div>
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-2">Crush's Sign (Or Select Single)</span>
              <div className="grid grid-cols-6 gap-2">
                <button
                  onClick={() => { setCrushZodiac("Single"); playClick(); }}
                  className={`py-2 rounded-xl text-center text-xs font-bold transition-all border flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                    crushZodiac === "Single"
                      ? "bg-gradient-to-tr from-electric-blue/20 to-neon-purple/20 border-electric-blue shadow-[0_0_10px_rgba(6,182,212,0.15)] text-white"
                      : "glass-panel border-white/5 text-gray-400 hover:text-white"
                  }`}
                >
                  <span className="text-base">👤</span>
                  <span className="text-[8px] uppercase tracking-wider hidden sm:inline">Single</span>
                </button>
                {zodiacSigns.map((z, idx) => (
                  <button
                    key={idx}
                    onClick={() => { setCrushZodiac(z.name); playClick(); }}
                    className={`py-2 rounded-xl text-center text-xs font-bold transition-all border flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                      crushZodiac === z.name
                        ? "bg-gradient-to-tr from-electric-blue/20 to-neon-purple/20 border-electric-blue shadow-[0_0_10px_rgba(6,182,212,0.15)] text-white"
                        : "glass-panel border-white/5 text-gray-400 hover:text-white"
                    }`}
                    title={z.name}
                  >
                    <span className="text-base">{z.emoji}</span>
                    <span className="text-[8px] uppercase tracking-wider hidden sm:inline">{z.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Instant Match button */}
            <button
              onClick={() => { calculateInstantMatch(); }}
              disabled={isMatchingInstant}
              className="w-full py-3 mt-2 rounded-xl font-bold bg-white text-black hover:bg-gray-100 active:scale-97 transition-all text-xs cursor-pointer flex items-center justify-center gap-1.5 shadow-md relative overflow-hidden group border border-white/10"
            >
              {isMatchingInstant ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-neon-pink" />
                  <span className="font-mono text-[10px] tracking-wider text-neon-pink animate-pulse">{instantStage}</span>
                </>
              ) : (
                <>
                  <span>Instantly Calculate Sparks</span>
                  <Sparkles className="w-3.5 h-3.5 text-neon-pink" />
                </>
              )}
            </button>

            {/* Match output card */}
            <AnimatePresence mode="wait">
              {instantPrediction && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-white/3 border border-white/8 rounded-2xl p-4 mt-3 text-center"
                >
                  <span className="text-[9px] font-bold text-neon-pink tracking-widest uppercase mb-1 block">Zodiac Spark Report</span>
                  <p className="text-xs text-gray-200 italic font-semibold leading-relaxed">
                    "{instantPrediction}"
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

          </div>
        </div>
      </section>

      {/* Grid of sample features / cards */}
      <section className="max-w-5xl mx-auto w-full mb-20 relative z-10 px-4">
        <h2 className="text-2xl font-bold text-center mb-10 bg-gradient-to-r from-gray-100 to-gray-400 bg-clip-text text-transparent">
          What the chemistry lab generates 🧪
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-panel glass-panel-hover p-6 rounded-2xl flex flex-col gap-3 border-white/5">
            <div className="w-10 h-10 rounded-xl bg-neon-pink/10 flex items-center justify-center">
              <Flame className="w-5 h-5 text-neon-pink" />
            </div>
            <h3 className="font-bold text-lg text-white">Savage AI Roast</h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              "As a Pisces, you build an entire Pinterest wedding board after they view your Instagram story once. Touch some grass."
            </p>
          </div>
          <div className="glass-panel glass-panel-hover p-6 rounded-2xl flex flex-col gap-3 border-white/5">
            <div className="w-10 h-10 rounded-xl bg-neon-purple/10 flex items-center justify-center">
              <Compass className="w-5 h-5 text-neon-purple" />
            </div>
            <h3 className="font-bold text-lg text-white">Toxic Love Timeline</h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Chronological predictions from "Insta Soft-Launch" to "Matching Spotify profiles" and "Pinterest wedding board panic deletions".
            </p>
          </div>
          <div className="glass-panel glass-panel-hover p-6 rounded-2xl flex flex-col gap-3 border-white/5">
            <div className="w-10 h-10 rounded-xl bg-electric-blue/10 flex items-center justify-center">
              <Smile className="w-5 h-5 text-electric-blue" />
            </div>
            <h3 className="font-bold text-lg text-white">Gen-Z Aura Traits</h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Radial percentage gauges for Loyalty, Delulu level, and Overthinking, accompanied by a dynamic glowing CSS aura avatar.
            </p>
          </div>
        </div>
      </section>

      {/* Testimonials Carousel (Static & Clean) */}
      <section className="max-w-4xl mx-auto w-full mb-20 text-center px-4 relative z-10">
        <h2 className="text-2xl font-bold mb-10 flex items-center justify-center gap-1.5">
          <span>Trending on TikTok</span>
          <span className="text-neon-pink">📲</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          <div className="glass-panel p-5 rounded-2xl text-left border-neon-pink/15 flex flex-col justify-between">
            <p className="text-xs italic text-gray-300 mb-4 leading-relaxed">
              "He replies in 2 seconds but takes 2 weeks to process emotions. 11/10 accuracy. I felt personally targeted."
            </p>
            <div className="flex justify-between items-center mt-2 border-t border-white/5 pt-2">
              <span className="text-[10px] font-semibold text-neon-pink">@delulugirl</span>
              <div className="flex gap-0.5 text-amber-400 text-[10px]"><Star className="w-2.5 h-2.5 fill-amber-400" /><Star className="w-2.5 h-2.5 fill-amber-400" /><Star className="w-2.5 h-2.5 fill-amber-400" /><Star className="w-2.5 h-2.5 fill-amber-400" /><Star className="w-2.5 h-2.5 fill-amber-400" /></div>
            </div>
          </div>
          <div className="glass-panel p-5 rounded-2xl text-left border-neon-purple/15 flex flex-col justify-between">
            <p className="text-xs italic text-gray-300 mb-4 leading-relaxed">
              "I got roasted so hard by this AI that I actually scheduled a therapy session. Honestly, best relationship diagnostics tool ever."
            </p>
            <div className="flex justify-between items-center mt-2 border-t border-white/5 pt-2">
              <span className="text-[10px] font-semibold text-neon-purple">@toxicking</span>
              <div className="flex gap-0.5 text-amber-400 text-[10px]"><Star className="w-2.5 h-2.5 fill-amber-400" /><Star className="w-2.5 h-2.5 fill-amber-400" /><Star className="w-2.5 h-2.5 fill-amber-400" /><Star className="w-2.5 h-2.5 fill-amber-400" /><Star className="w-2.5 h-2.5 fill-amber-400" /></div>
            </div>
          </div>
          <div className="glass-panel p-5 rounded-2xl text-left border-electric-blue/15 sm:col-span-2 md:col-span-1 flex flex-col justify-between">
            <p className="text-xs italic text-gray-300 mb-4 leading-relaxed">
              "Spotify wrapped but for my fumbled talking stages. Rizzology literally called me out for double texting at 3 business years ago."
            </p>
            <div className="flex justify-between items-center mt-2 border-t border-white/5 pt-2">
              <span className="text-[10px] font-semibold text-electric-blue">@avoidantbabe</span>
              <div className="flex gap-0.5 text-amber-400 text-[10px]"><Star className="w-2.5 h-2.5 fill-amber-400" /><Star className="w-2.5 h-2.5 fill-amber-400" /><Star className="w-2.5 h-2.5 fill-amber-400" /><Star className="w-2.5 h-2.5 fill-amber-400" /><Star className="w-2.5 h-2.5 fill-amber-400" /></div>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Matches Activity Feed */}
      {recentCards.length > 0 && (
        <section className="max-w-5xl mx-auto w-full mb-12 relative z-10 px-4">
          <h2 className="text-xl font-bold text-center mb-6 flex items-center justify-center gap-2">
            <Sparkles className="w-4 h-4 text-neon-pink animate-spin-slow" />
            <span>Recent Rizzology Cards</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {recentCards.map((card, idx) => (
              <Link 
                href={`/result/${card.id}`} 
                key={card.id || idx}
                className="glass-panel p-4 rounded-xl flex flex-col justify-between hover:scale-103 transition-transform border-white/5 hover:border-neon-purple/20 cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between text-[10px] text-gray-400 mb-2">
                    <span className="font-semibold text-gray-300">{card.user1Name} {card.user2Name ? `+ ${card.user2Name}` : "(Solo)"}</span>
                    <span>{new Date(card.createdAt).toLocaleDateString()}</span>
                  </div>
                  <h4 className="font-extrabold text-glow-pink text-white text-xs truncate">{card.personalityType}</h4>
                </div>
                <div className="flex items-center justify-between text-[10px] text-gray-500 mt-3 pt-2 border-t border-white/5">
                  <span>Loyalty: <strong className="text-emerald-400">{card.loyaltyScore}%</strong></span>
                  <span>Drama: <strong className="text-neon-pink">{card.dramaScore}%</strong></span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Dynamic Modal for Auth onboarding */}
      <AnimatePresence>
        {showAuthModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              className="glass-panel max-w-sm w-full p-6 rounded-3xl border-neon-purple/30 relative overflow-hidden"
            >
              <button 
                onClick={() => setShowAuthModal(false)}
                className="absolute top-4 right-4 text-gray-500 hover:text-white text-sm cursor-pointer transition-colors"
              >
                ✕
              </button>
              <h3 className="text-xl font-bold mb-2 flex items-center gap-2">
                <span>Who goes there?</span>
                <span>🧪</span>
              </h3>
              <p className="text-xs text-gray-400 mb-6">
                Create a quick guest profile or log in with Google to save your compatibility results.
              </p>

              <form onSubmit={handleGuestLogin} className="flex flex-col gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-300 block mb-1.5 flex items-center gap-1">
                    <UserIcon className="w-3.5 h-3.5 text-neon-pink" />
                    <span>Your Name</span>
                  </label>
                  <input 
                    type="text" 
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    placeholder="e.g. Aaryan" 
                    required
                    className="w-full py-2.5 px-3 glass-input text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-gray-300 block mb-1.5 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-neon-purple" />
                      <span>Date of Birth</span>
                    </label>
                    <input 
                      type="date" 
                      value={userDOB}
                      onChange={(e) => setUserDOB(e.target.value)}
                      required
                      className="w-full py-2.5 px-2 glass-input text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-300 block mb-1.5">Gender (Optional)</label>
                    <select 
                      value={userGender}
                      onChange={(e) => setUserGender(e.target.value)}
                      className="w-full py-2.5 px-2 glass-input text-xs"
                    >
                      <option value="">Select...</option>
                      <option value="Male">Male 🙋‍♂️</option>
                      <option value="Female">Female 🙋‍♀️</option>
                      <option value="Non-Binary">Non-Binary 🪐</option>
                    </select>
                  </div>
                </div>

                <button 
                  type="submit" 
                  className="w-full mt-2 py-3 px-4 rounded-xl font-bold bg-gradient-to-r from-neon-pink to-neon-purple text-white shadow-md active:scale-95 transition-all text-sm cursor-pointer"
                >
                  Let's Go (Guest Mode) 🚀
                </button>
              </form>

              <div className="relative my-6 text-center">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/5"></div></div>
                <span className="text-[10px] text-gray-500 uppercase tracking-widest bg-[#0a0a14] px-2 relative z-10">or</span>
              </div>

              <button 
                onClick={handleGoogleMockLogin}
                className="w-full py-2.5 px-4 rounded-xl font-bold bg-white text-black hover:bg-gray-100 flex items-center justify-center gap-2 text-xs cursor-pointer shadow-sm transition-all"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="#EA4335" d="M12 5.04c1.62 0 3.08.56 4.22 1.65l3.16-3.16C17.45 1.68 14.93 1 12 1 7.24 1 3.2 3.73 1.24 7.74l3.77 2.92C5.9 7.72 8.7 5.04 12 5.04z" />
                  <path fill="#4285F4" d="M23.49 12.27c0-.81-.07-1.59-.2-2.35H12v4.51h6.44c-.28 1.47-1.11 2.71-2.36 3.55l3.66 2.84c2.14-1.97 3.38-4.87 3.38-8.55z" />
                  <path fill="#FBBC05" d="M4.91 14.82c-.24-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29L1.14 7.32C.41 8.77 0 10.38 0 12s.41 3.23 1.14 4.68l3.77-2.86z" />
                  <path fill="#34A853" d="M12 23c3.24 0 5.97-1.07 7.96-2.91l-3.66-2.84c-1.01.68-2.31 1.08-3.96 1.08-3.3 0-6.1-2.68-7.09-5.62L1.48 16.57C3.44 20.27 7.48 23 12 23z" />
                </svg>
                <span>Continue with Google</span>
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
