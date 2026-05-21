"use client";

import { useState, useEffect } from "react";
import { API, DailyVibe, SurvivalNode } from "@/lib/api";
import { Sparkles, MessageCircle, RefreshCw, Send, Loader2, ArrowRight, Zap, Heart, ShieldAlert, Award, User, Flame } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { playClick, playSweep, playSuccess } from "@/lib/audio";

export default function ExtrasPage() {
  const [activeTab, setActiveTab] = useState<"vibe" | "survival">("vibe");

  // Daily Vibe Scanner State
  const [vibeName, setVibeName] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [vibeResult, setVibeResult] = useState<DailyVibe | null>(null);

  // Survival Simulator State
  const [survivalNodes, setSurvivalNodes] = useState<SurvivalNode[]>([]);
  const [currentNodeId, setCurrentNodeId] = useState<string>("start");
  const [chatHistory, setChatHistory] = useState<{ id: string; sender: "crush" | "user"; text: string; reaction?: string }[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [isLoadingSimulator, setIsLoadingSimulator] = useState(true);

  // Initialize Simulator
  useEffect(() => {
    API.getSurvivalNodes().then((nodes) => {
      setSurvivalNodes(nodes);
      const startNode = nodes.find(n => n.id === "start");
      if (startNode) {
        setChatHistory([{ id: "initial", sender: "crush", text: startNode.text, reaction: "💔" }]);
      }
      setIsLoadingSimulator(false);
    });

    // Auto-fill vibe name if user logged in
    const savedUser = localStorage.getItem("rizz_user");
    if (savedUser) {
      try {
        const u = JSON.parse(savedUser);
        if (u.name) setVibeName(u.name);
      } catch (e) {}
    }
  }, []);

  const handleScanVibe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vibeName.trim()) return;

    playSweep(); // scan activation sound sweep!
    setIsScanning(true);
    setVibeResult(null);

    // Dynamic scanning animation delay
    setTimeout(async () => {
      try {
        const result = await API.getDailyVibe(vibeName);
        setVibeResult(result);
        playSuccess(); // play retro happy chime when completed
      } catch (err) {
        console.error("Vibe scan error", err);
      } finally {
        setIsScanning(false);
      }
    }, 2800);
  };

  const handleSurvivalChoice = (choiceText: string, nextNodeId: string) => {
    playClick(); // choice action click trigger
    
    // Add user's choice to chat history
    const userMsgId = `user-${Date.now()}`;
    setChatHistory(prev => [...prev, { id: userMsgId, sender: "user", text: choiceText }]);
    setIsTyping(true);

    // Find next node
    setTimeout(() => {
      const nextNode = survivalNodes.find(n => n.id === nextNodeId);
      if (nextNode) {
        // Pre-populate witty crush reaction emojis depending on nodes for rich visuals
        let crushReaction = undefined;
        if (nextNodeId.includes("victory") || nextNodeId.includes("win")) {
          crushReaction = "💖";
          playSuccess();
        } else if (nextNodeId.includes("fumble") || nextNodeId.includes("ghost")) {
          crushReaction = "💀";
          playSweep(); // dramatic failure sweep
        } else {
          const reactionsList = ["😭", "🤡", "🧐", "🙄", "🔥"];
          crushReaction = reactionsList[Math.floor(Math.random() * reactionsList.length)];
          playClick();
        }

        const crushMsgId = `crush-${Date.now()}`;
        setChatHistory(prev => [...prev, { id: crushMsgId, sender: "crush", text: nextNode.text, reaction: crushReaction }]);
        setCurrentNodeId(nextNodeId);
      }
      setIsTyping(false);
    }, 1200);
  };

  const reactToMessage = (msgId: string, emoji: string) => {
    playClick(); // trigger organic sound tick on reaction tap!
    setChatHistory(prev => prev.map(msg => msg.id === msgId ? { ...msg, reaction: emoji } : msg));
  };

  const restartSurvival = () => {
    playSweep(); // quick reset sweeps!
    setCurrentNodeId("start");
    const startNode = survivalNodes.find(n => n.id === "start");
    if (startNode) {
      setChatHistory([{ id: "initial-reset", sender: "crush", text: startNode.text, reaction: "💔" }]);
    }
  };

  const currentNode = survivalNodes.find(n => n.id === currentNodeId);

  return (
    <div className="w-full flex-grow flex flex-col py-10 px-4 max-w-4xl mx-auto relative z-10 select-none">
      
      {/* Title */}
      <div className="text-center mb-10">
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-3">
          Rizzology{" "}
          <span className="bg-gradient-to-r from-neon-pink to-electric-blue bg-clip-text text-transparent text-glow-purple">
            Mini-Labs 🧪
          </span>
        </h1>
        <p className="text-sm text-gray-400 max-w-md mx-auto">
          Experimental interactive tools to diagnose your daily frequencies and texting survival instincts.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex justify-center mb-8">
        <div className="flex p-1 bg-white/5 border border-white/10 rounded-full backdrop-blur-md relative z-30">
          <button
            onClick={() => {
              playClick();
              setActiveTab("vibe");
            }}
            className={`flex items-center gap-2 px-6 py-2 rounded-full font-bold text-xs sm:text-sm cursor-pointer transition-all ${
              activeTab === "vibe"
                ? "bg-gradient-to-r from-neon-pink to-neon-purple text-white shadow-md shadow-neon-pink/15"
                : "text-gray-400 hover:text-white"
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Daily Vibe Scanner</span>
          </button>
          <button
            onClick={() => {
              playClick();
              setActiveTab("survival");
            }}
            className={`flex items-center gap-2 px-6 py-2 rounded-full font-bold text-xs sm:text-sm cursor-pointer transition-all ${
              activeTab === "survival"
                ? "bg-gradient-to-r from-neon-purple to-electric-blue text-white shadow-md shadow-neon-purple/15"
                : "text-gray-400 hover:text-white"
            }`}
          >
            <MessageCircle className="w-4 h-4" />
            <span>Survival Text Sim</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-grow flex flex-col items-center justify-center">
        {activeTab === "vibe" ? (
          <div className="w-full max-w-lg">
            <div className="glass-panel p-6 sm:p-8 rounded-3xl border-neon-pink/20 relative overflow-hidden flex flex-col items-center">
              {/* background lighting glow */}
              <div className="absolute inset-0 bg-radial-glow pointer-events-none opacity-40"></div>

              <h2 className="text-xl sm:text-2xl font-black mb-1 text-white text-center flex items-center gap-2 relative z-10">
                <Zap className="w-5 h-5 text-neon-pink animate-pulse" />
                <span>Daily Cosmic Vibe Scanner</span>
              </h2>
              <p className="text-xs text-gray-400 text-center mb-6 relative z-10">
                Enter your name to run a localized seed audit on your emotional magnetic aura for today.
              </p>

              <form onSubmit={handleScanVibe} className="w-full flex flex-col sm:flex-row gap-3 mb-6 relative z-30">
                <div className="flex-grow relative">
                  <User className="absolute left-3 top-3.5 w-4 h-4 text-gray-500" />
                  <input
                    type="text"
                    value={vibeName}
                    onChange={(e) => setVibeName(e.target.value)}
                    placeholder="Enter your name..."
                    required
                    disabled={isScanning}
                    className="w-full py-3 pl-10 pr-4 glass-input text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isScanning || !vibeName.trim()}
                  className="py-3 px-6 rounded-xl font-bold bg-gradient-to-r from-neon-pink to-neon-purple text-white shadow-lg active:scale-95 transition-all cursor-pointer text-sm flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isScanning ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Scanning...</span>
                    </>
                  ) : (
                    <>
                      <span>Scan My Aura</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              {/* SCANNING STATE (UPGRADED DYNAMIC SWEET INTERACTION) */}
              {isScanning && (
                <div className="w-full py-12 flex flex-col items-center justify-center relative">
                  {/* Cyber Laser Scanner Visual */}
                  <div className="relative w-40 h-40 border border-white/10 rounded-full flex items-center justify-center bg-black/40 overflow-hidden shadow-inner">
                    {/* Glowing Sweeping Laser Line */}
                    <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-neon-pink to-transparent animate-laser-sweep z-20 shadow-[0_0_12px_#ff007f] opacity-90"></div>
                    
                    <div className="w-32 h-32 border border-neon-purple/30 border-dashed rounded-full animate-spin-slow"></div>
                    
                    {/* Organic 3D fluid lava-lamp droplet */}
                    <div className="absolute w-24 h-24 rounded-full bg-neon-purple/5 flex items-center justify-center">
                      <svg viewBox="0 0 200 200" className="w-20 h-20 animate-morph-blob filter drop-shadow-[0_0_15px_#ff007f]">
                        <defs>
                          <radialGradient id="3d-scan-droplet" cx="35%" cy="35%" r="65%">
                            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
                            <stop offset="30%" stopColor="#ff007f" />
                            <stop offset="75%" stopColor="#8b5cf6" />
                            <stop offset="100%" stopColor="#07070c" />
                          </radialGradient>
                        </defs>
                        <path 
                          fill="url(#3d-scan-droplet)"
                          d="M140,70 C160,90 155,120 135,140 C115,160 85,155 65,135 C45,115 40,85 60,65 C80,45 120,50 140,70 Z" 
                        />
                      </svg>
                    </div>
                  </div>
                  <p className="mt-6 text-xs text-neon-pink font-semibold tracking-widest text-glow-pink animate-pulse">
                    ANALYZING ZODIAC VIBRATIONAL FREQUENCIES...
                  </p>
                  <p className="mt-1 text-[10px] text-gray-500">Calculating localized organic coordinates...</p>
                </div>
              )}

              {/* VIBE RESULT DISPLAY */}
              <AnimatePresence mode="wait">
                {vibeResult && !isScanning && (
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    className="w-full flex flex-col items-center text-center mt-4 relative z-10"
                  >
                    {/* REDESIGNED MOOD AURA AVATAR */}
                    <div className="relative w-36 h-36 mb-6 flex items-center justify-center">
                      {/* Slow rotation colorful backdrop blur */}
                      <div
                        className="absolute inset-0 rounded-full opacity-80 blur-xl animate-float-slow"
                        style={{
                          background: `radial-gradient(circle, ${vibeResult.colors?.[0] || "#ff007f"} 0%, ${vibeResult.colors?.[1] || "#8b5cf6"} 70%, transparent 100%)`,
                        }}
                      ></div>

                      {/* Foreground organic 3D Aura Orb droplet */}
                      <div
                        className="w-28 h-28 rounded-full border border-white/20 backdrop-blur-sm relative overflow-hidden flex items-center justify-center shadow-2xl animate-float-medium"
                        style={{
                          background: `radial-gradient(circle at 35% 35%, rgba(255, 255, 255, 0.15) 0%, rgba(0,0,0,0.6) 80%)`,
                        }}
                      >
                        {/* Fluid 3D colored organic orbiting sphere path inside */}
                        <svg viewBox="0 0 200 200" className="w-24 h-24 animate-morph-blob">
                          <defs>
                            <radialGradient id="3d-aura-sphere" cx="30%" cy="30%" r="70%">
                              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
                              <stop offset="35%" stopColor={vibeResult.colors?.[0] || "#ff007f"} />
                              <stop offset="75%" stopColor={vibeResult.colors?.[1] || "#8b5cf6"} />
                              <stop offset="100%" stopColor="#050508" />
                            </radialGradient>
                          </defs>
                          <path 
                            fill="url(#3d-aura-sphere)"
                            d="M140,70 C160,90 155,120 135,140 C115,160 85,155 65,135 C45,115 40,85 60,65 C80,45 120,50 140,70 Z"
                          />
                        </svg>
                        <div className="absolute text-2xl select-none filter drop-shadow-[0_2px_5px_rgba(0,0,0,0.8)]">🔮</div>
                      </div>
                      
                      {/* Aura name badge floating */}
                      <div className="absolute -bottom-2 bg-black/80 border border-white/10 rounded-full py-0.5 px-3 text-[10px] text-gray-300 font-bold select-none whitespace-nowrap shadow-md">
                        {vibeResult.name}'s Aura Sphere
                      </div>
                    </div>

                    {/* VIBE TITLE & DESCRIPTION */}
                    <div className="mb-4">
                      <div className="inline-block text-[10px] font-bold tracking-widest text-neon-pink uppercase mb-1 bg-neon-pink/10 border border-neon-pink/20 rounded-full px-3 py-0.5">
                        Aura Diagnostics Complete
                      </div>
                      <h3
                        className="text-2xl font-black mb-2 text-glow-purple uppercase"
                        style={{
                          backgroundImage: `linear-gradient(to right, ${vibeResult.colors?.[0] || "#ff007f"}, ${vibeResult.colors?.[1] || "#8b5cf6"})`,
                          WebkitBackgroundClip: "text",
                          WebkitTextFillColor: "transparent",
                        }}
                      >
                        {vibeResult.title}
                      </h3>
                      <p className="text-sm text-gray-300 max-w-sm mx-auto leading-relaxed px-2 font-medium">
                        {vibeResult.description}
                      </p>
                    </div>

                    {/* RADIAL SCORE CHART */}
                    <div className="w-full max-w-xs bg-white/5 border border-white/5 rounded-2xl p-4 flex items-center justify-between gap-4 mt-2">
                      <div className="text-left">
                        <span className="text-[10px] font-semibold text-gray-400 block">Vibe Coefficient</span>
                        <span className="text-2xl font-black text-white">{vibeResult.score}%</span>
                        <span className="text-[9px] text-gray-500 block leading-tight">Highly resonant with the cosmic delulu system</span>
                      </div>
                      
                      {/* SVG Circle Progress */}
                      <div className="relative w-16 h-16 flex items-center justify-center">
                        <svg className="w-full h-full transform -rotate-90">
                          <circle
                            cx="32"
                            cy="32"
                            r="26"
                            className="stroke-white/10"
                            strokeWidth="4.5"
                            fill="transparent"
                          />
                          <motion.circle
                            cx="32"
                            cy="32"
                            r="26"
                            className="stroke-neon-pink"
                            strokeWidth="4.5"
                            fill="transparent"
                            strokeDasharray={2 * Math.PI * 26}
                            initial={{ strokeDashoffset: 2 * Math.PI * 26 }}
                            animate={{ strokeDashoffset: 2 * Math.PI * 26 * (1 - vibeResult.score / 100) }}
                            transition={{ duration: 1.5, ease: "easeOut" }}
                            style={{
                              stroke: vibeResult.colors?.[0] || "#ff007f",
                              filter: `drop-shadow(0 0 5px ${vibeResult.colors?.[0] || "#ff007f"})`
                            }}
                          />
                        </svg>
                        <span className="absolute text-[11px] font-black text-white">{vibeResult.score}%</span>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        playClick();
                        setVibeResult(null);
                      }}
                      className="mt-6 flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors cursor-pointer border border-white/10 rounded-full px-4 py-1.5 bg-white/5 hover:bg-white/10 font-bold"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Re-Scan Frequencies</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        ) : (
          <div className="w-full max-w-md">
            {/* UPGRADED MODERN IPHONE MESSAGING STYLE SURVIVAL SIMULATOR */}
            <div className="glass-panel rounded-3xl border-neon-purple/20 overflow-hidden shadow-2xl relative">
              
              {/* iPhone Header mockup */}
              <div className="bg-black/85 px-4 py-3 flex items-center justify-between border-b border-white/10">
                <div className="flex items-center gap-2.5">
                  <div className="relative">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-neon-purple to-electric-blue flex items-center justify-center font-bold text-sm text-white shadow-md">
                      ✨
                    </div>
                    {/* Pulsing online status circle badge */}
                    <div className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border border-black animate-pulse"></div>
                  </div>
                  <div>
                    <h3 className="font-extrabold text-xs text-white">Your Toxic Crush 💅</h3>
                    <span className="text-[9px] text-emerald-400 block font-bold tracking-wide">
                      {isTyping ? "typing..." : "online"}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-[10px] text-gray-400 font-extrabold bg-white/5 py-1 px-3 rounded-full border border-white/5 shadow-inner">
                  <Flame className="w-3.5 h-3.5 text-neon-pink" />
                  <span>SURVIVAL RATIO</span>
                </div>
              </div>

              {/* Chat Messages Body (Modern premium bubbles with reaction triggers) */}
              <div className="h-96 overflow-y-auto p-4 flex flex-col gap-4 bg-[#07070b]/95 relative scroll-smooth">
                {/* fine aesthetic patterns */}
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-neon-purple/5 via-transparent to-transparent pointer-events-none"></div>

                {isLoadingSimulator ? (
                  <div className="h-full flex flex-col items-center justify-center gap-2">
                    <Loader2 className="w-6 h-6 animate-spin text-neon-purple" />
                    <span className="text-xs text-gray-500">Loading conversation nodes...</span>
                  </div>
                ) : (
                  <>
                    <div className="text-center text-[9px] text-gray-500 my-1 bg-white/5 py-0.5 px-2.5 rounded-full self-center font-bold select-none border border-white/5">
                      Today • Late Night
                    </div>

                    {chatHistory.map((chat) => (
                      <motion.div
                        key={chat.id}
                        initial={{ opacity: 0, scale: 0.95, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        transition={{ duration: 0.25 }}
                        className={`flex flex-col max-w-[80%] relative group ${
                          chat.sender === "user" ? "self-end items-end" : "self-start items-start"
                        }`}
                      >
                        {/* Message Bubble Container */}
                        <div className="relative">
                          
                          <div
                            className={`rounded-2xl px-4 py-2.5 text-xs shadow-md leading-relaxed select-text font-semibold ${
                              chat.sender === "user"
                                ? "bg-gradient-to-r from-neon-purple to-electric-blue text-white rounded-br-none shadow-[0_3px_10px_rgba(139,92,246,0.15)]"
                                : "bg-white/10 text-gray-100 rounded-bl-none border border-white/5"
                            }`}
                          >
                            {chat.text}
                          </div>

                          {/* Pre-attached Reaction Badges */}
                          {chat.reaction && (
                            <motion.div 
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              className={`absolute -bottom-2 bg-black/90 border border-white/15 rounded-full px-1.5 py-0.5 text-[10px] shadow-lg select-none ${
                                chat.sender === "user" ? "-left-1" : "-right-1"
                              }`}
                            >
                              {chat.reaction}
                            </motion.div>
                          )}

                          {/* Hover Emoji Reaction Pop-Up panel (WhatsApp style!) */}
                          <div className={`absolute bottom-full mb-1 flex gap-1 bg-black/95 border border-white/15 p-1 rounded-full opacity-0 group-hover:opacity-100 scale-75 group-hover:scale-100 transition-all duration-200 z-20 shadow-2xl ${
                            chat.sender === "user" ? "right-0" : "left-0"
                          }`}>
                            {["❤️", "😂", "😮", "😭", "💀", "👍"].map(emoji => (
                              <span 
                                key={emoji} 
                                onClick={() => reactToMessage(chat.id, emoji)}
                                className="cursor-pointer hover:scale-130 transition-transform px-1 text-xs block"
                                title={`React with ${emoji}`}
                              >
                                {emoji}
                              </span>
                            ))}
                          </div>

                        </div>

                        <span className="text-[8px] text-gray-500 mt-1 select-none font-bold">
                          {chat.sender === "user" ? "Delivered" : "Read"}
                        </span>
                      </motion.div>
                    ))}

                    {/* Typing Indicator */}
                    {isTyping && (
                      <div className="self-start bg-white/10 rounded-2xl rounded-bl-none px-4 py-3 flex items-center gap-1.5 border border-white/5 max-w-[65px] shadow-inner">
                        <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: "0ms" }}></span>
                        <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: "150ms" }}></span>
                        <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: "300ms" }}></span>
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Chat Input / Choices Footer */}
              <div className="bg-black/95 p-4 border-t border-white/10">
                <AnimatePresence mode="wait">
                  {currentNode && !isTyping && (
                    <motion.div
                      key={currentNode.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="flex flex-col gap-2"
                    >
                      {currentNode.choices && currentNode.choices.length > 0 && (
                        <>
                          <span className="text-[9px] font-black text-neon-purple tracking-widest uppercase mb-1 block">
                            SELECT YOUR RESPONSE GENTLY:
                          </span>
                          <div className="flex flex-col gap-2 relative z-30">
                            {currentNode.choices.map((choice, index) => (
                              <button
                                key={index}
                                onClick={() => handleSurvivalChoice(choice.text, choice.nextNode)}
                                className="w-full py-3 px-3.5 text-left rounded-xl text-xs font-bold bg-white/5 border border-white/10 hover:border-neon-purple/40 hover:bg-white/10 text-gray-200 hover:text-white transition-all duration-200 cursor-pointer flex items-center justify-between group shadow-sm"
                              >
                                <span>{choice.text}</span>
                                <Send className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 text-neon-purple transition-all shrink-0" />
                              </button>
                            ))}
                          </div>
                        </>
                      )}

                      {/* If game over (Restart button displays) */}
                      {(!currentNode.choices || currentNode.choices.length === 0) && (
                        <div className="text-center py-2 flex flex-col items-center">
                          <p className="text-xs text-glow-pink text-neon-pink font-black mb-3">
                            CONVERSATION COMPLETED
                          </p>
                          <button
                            onClick={restartSurvival}
                            className="py-2.5 px-6 rounded-full font-black bg-gradient-to-r from-neon-purple to-neon-pink text-white text-xs hover:scale-105 active:scale-95 transition-all shadow-lg flex items-center gap-1.5 cursor-pointer"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                            <span>Run Another Scenario</span>
                          </button>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

            </div>
          </div>
        )}
      </div>
    </div>
  );
}
