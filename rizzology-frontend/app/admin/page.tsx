"use client";

import { useEffect, useState } from "react";
import { API, AdminStats, isBackendAlive } from "@/lib/api";
import { 
  Users, Activity, Award, ShieldAlert, Zap, Flame, BarChart3, 
  Settings, Loader2, Sparkles, MessageSquare, Save, RotateCcw
} from "lucide-react";
import { motion } from "framer-motion";

export default function AdminPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [backendStatus, setBackendStatus] = useState<"checking" | "online" | "offline">("checking");
  
  // Custom Prompt Tuning Settings
  const [aiSystemPrompt, setAiSystemPrompt] = useState(
    "You are RizzGPT, an unhinged, ultra-sarcastic Gen-Z AI relationship coach. " +
    "Use TikTok slang, emojis (💅, 💀, 🚩, 🥺, 🫠), and roast the user's attachment style."
  );
  const [temperature, setTemperature] = useState(0.85);
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saved" | "error">("idle");

  useEffect(() => {
    // Audit backend state
    isBackendAlive().then((alive) => {
      setBackendStatus(alive ? "online" : "offline");
    });

    // Load admin statistics
    API.getAdminStats()
      .then((data) => {
        setStats(data);
      })
      .catch((err) => {
        console.error("Failed to load admin stats", err);
      })
      .finally(() => {
        setLoading(false);
      });

    // Check if custom prompt saved in localStorage
    const savedPrompt = localStorage.getItem("rizz_admin_prompt");
    if (savedPrompt) setAiSystemPrompt(savedPrompt);

    const savedTemp = localStorage.getItem("rizz_admin_temp");
    if (savedTemp) setTemperature(parseFloat(savedTemp));
  }, []);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingSettings(true);
    setSaveStatus("idle");

    setTimeout(() => {
      try {
        localStorage.setItem("rizz_admin_prompt", aiSystemPrompt);
        localStorage.setItem("rizz_admin_temp", temperature.toString());
        setSaveStatus("saved");
      } catch (err) {
        setSaveStatus("error");
      } finally {
        setIsSavingSettings(false);
      }
    }, 1000);
  };

  const handleResetPrompt = () => {
    const defaultPrompt = "You are RizzGPT, an unhinged, ultra-sarcastic Gen-Z AI relationship coach. Use TikTok slang, emojis (💅, 💀, 🚩, 🥺, 🫠), and roast the user's attachment style.";
    setAiSystemPrompt(defaultPrompt);
    setTemperature(0.85);
    localStorage.removeItem("rizz_admin_prompt");
    localStorage.removeItem("rizz_admin_temp");
  };

  if (loading) {
    return (
      <div className="w-full flex-grow flex flex-col items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-neon-purple mb-3" />
        <p className="text-xs text-gray-500 font-semibold tracking-wider">AGGREGATING RIZZOLOGY INTELLIGENCE TELEMETRY...</p>
      </div>
    );
  }

  return (
    <div className="w-full flex-grow flex flex-col py-10 px-4 max-w-6xl mx-auto relative z-10">
      
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10 pb-6 border-b border-white/5">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight flex items-center gap-2">
            <BarChart3 className="w-8 h-8 text-neon-purple" />
            <span>Rizzology Dashboard 🖥️</span>
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Realtime DB traffic counts, average delulu coefficient parameters & AI prompt behavior settings.
          </p>
        </div>

        {/* Connection status capsule */}
        <div className="flex items-center gap-2">
          {backendStatus === "online" ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <Activity className="w-3.5 h-3.5 animate-pulse" />
              <span>LIVE SERVER SYNCED</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold bg-neon-pink/10 border border-neon-pink/20 text-neon-pink text-glow-pink">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>SANDBOX OFFLINE MODE</span>
            </span>
          )}
        </div>
      </div>

      {stats && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* LEFT 2 COLUMNS: METRICS & TRAFFIC */}
          <div className="lg:col-span-2 flex flex-col gap-8">
            
            {/* Numeric Counters Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="glass-panel p-4 rounded-2xl flex flex-col justify-between border-white/5">
                <div className="flex items-center justify-between text-gray-400 mb-2">
                  <span className="text-[10px] font-bold tracking-wider uppercase">Total Users</span>
                  <Users className="w-4 h-4 text-neon-purple" />
                </div>
                <div>
                  <span className="text-2xl font-black text-white">{stats.totalUsers}</span>
                  <span className="text-[9px] text-gray-500 block mt-1">
                    {stats.guestUsers} Guests • {stats.googleUsers} Google
                  </span>
                </div>
              </div>

              <div className="glass-panel p-4 rounded-2xl flex flex-col justify-between border-white/5">
                <div className="flex items-center justify-between text-gray-400 mb-2">
                  <span className="text-[10px] font-bold tracking-wider uppercase">Total Tests</span>
                  <Activity className="w-4 h-4 text-neon-pink" />
                </div>
                <div>
                  <span className="text-2xl font-black text-white">{stats.totalTests}</span>
                  <span className="text-[9px] text-gray-500 block mt-1">
                    {stats.singleTests} Solo • {stats.coupleTests} Couple
                  </span>
                </div>
              </div>

              <div className="glass-panel p-4 rounded-2xl flex flex-col justify-between border-white/5">
                <div className="flex items-center justify-between text-gray-400 mb-2">
                  <span className="text-[10px] font-bold tracking-wider uppercase">Avg Delulu</span>
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                </div>
                <div>
                  <span className="text-2xl font-black text-white text-glow-blue">{stats.averageDelulu}%</span>
                  <span className="text-[9px] text-gray-500 block mt-1">Severe character energy</span>
                </div>
              </div>

              <div className="glass-panel p-4 rounded-2xl flex flex-col justify-between border-white/5">
                <div className="flex items-center justify-between text-gray-400 mb-2">
                  <span className="text-[10px] font-bold tracking-wider uppercase">Avg Overthinking</span>
                  <Award className="w-4 h-4 text-electric-blue" />
                </div>
                <div>
                  <span className="text-2xl font-black text-white">{stats.averageOverthinking}%</span>
                  <span className="text-[9px] text-gray-500 block mt-1">Overanalyzing punctuation</span>
                </div>
              </div>
            </div>

            {/* Average Personality Scores Bars */}
            <div className="glass-panel p-5 rounded-3xl border-white/5">
              <h3 className="text-base font-bold text-white mb-4 flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-neon-pink" />
                <span>Cosmic Compatibility Metrics Average</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                
                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="font-semibold text-gray-300">Loyalty Coefficient</span>
                    <span className="font-bold text-emerald-400">{stats.averageLoyalty}%</span>
                  </div>
                  <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-emerald-400 rounded-full" 
                      style={{ width: `${stats.averageLoyalty}%` }}
                    ></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="font-semibold text-gray-300">Drama Probability</span>
                    <span className="font-bold text-neon-pink">{stats.averageDrama}%</span>
                  </div>
                  <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-neon-pink" 
                      style={{ width: `${stats.averageDrama}%` }}
                    ></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="font-semibold text-gray-300">Delusion Quotient</span>
                    <span className="font-bold text-neon-purple">{stats.averageDelulu}%</span>
                  </div>
                  <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-neon-purple" 
                      style={{ width: `${stats.averageDelulu}%` }}
                    ></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="font-semibold text-gray-300">Overthinking Frequency</span>
                    <span className="font-bold text-electric-blue">{stats.averageOverthinking}%</span>
                  </div>
                  <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-electric-blue" 
                      style={{ width: `${stats.averageOverthinking}%` }}
                    ></div>
                  </div>
                </div>

              </div>
            </div>

            {/* Trending Personality Types Ranking */}
            <div className="glass-panel p-5 rounded-3xl border-white/5">
              <h3 className="text-base font-bold text-white mb-4 flex items-center gap-1.5">
                <BarChart3 className="w-4 h-4 text-electric-blue" />
                <span>Trending Personality Diagnostics (Top 5)</span>
              </h3>
              
              <div className="flex flex-col gap-3">
                {stats.trendingPersonalities.map((item, idx) => {
                  // Calculate percentage relative to total tests
                  const maxCount = stats.trendingPersonalities[0]?.count || 1;
                  const ratio = Math.max(10, (item.count / maxCount) * 100);

                  return (
                    <div key={idx} className="flex items-center gap-3">
                      <span className="w-5 text-xs text-gray-500 font-bold text-center">#{idx + 1}</span>
                      <div className="flex-grow">
                        <div className="flex justify-between text-xs mb-1">
                          <span className="font-semibold text-gray-200">{item.type}</span>
                          <span className="font-bold text-gray-400">{item.count} hits</span>
                        </div>
                        <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-neon-purple to-electric-blue rounded-full" 
                            style={{ width: `${ratio}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: AI CONFIGURATION & RECENT ROAST FEED */}
          <div className="flex flex-col gap-8">
            
            {/* Live Settings Tuning Panel */}
            <div className="glass-panel p-5 rounded-3xl border-neon-purple/20 relative">
              <div className="absolute top-4 right-4 text-neon-purple animate-pulse">
                <Settings className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-white mb-4 flex items-center gap-1.5">
                <span>RizzGPT Behavior Tuning</span>
              </h3>
              
              <form onSubmit={handleSaveSettings} className="flex flex-col gap-4">
                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase block mb-1.5">
                    AI System Prompt Instructions
                  </label>
                  <textarea
                    rows={4}
                    value={aiSystemPrompt}
                    onChange={(e) => setAiSystemPrompt(e.target.value)}
                    className="w-full py-2 px-3 text-xs glass-input resize-none leading-relaxed font-mono"
                  ></textarea>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase">
                      Roast Temperature
                    </label>
                    <span className="text-xs font-mono font-bold text-neon-pink">{temperature}</span>
                  </div>
                  <input
                    type="range"
                    min="0.2"
                    max="1.5"
                    step="0.05"
                    value={temperature}
                    onChange={(e) => setTemperature(parseFloat(e.target.value))}
                    className="w-full accent-neon-pink"
                  />
                  <div className="flex justify-between text-[9px] text-gray-500 mt-1">
                    <span>Deterministic 🤖</span>
                    <span>Highly Chaotic 🌋</span>
                  </div>
                </div>

                <div className="flex gap-2 mt-2">
                  <button
                    type="submit"
                    disabled={isSavingSettings}
                    className="flex-grow py-2 px-4 rounded-xl text-xs font-bold bg-gradient-to-r from-neon-pink to-neon-purple text-white shadow-md flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    {isSavingSettings ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Save className="w-3.5 h-3.5" />
                    )}
                    <span>Save Config</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleResetPrompt}
                    className="py-2 px-3 rounded-xl border border-white/10 text-gray-400 hover:text-white bg-white/5 transition-colors cursor-pointer"
                    title="Reset to defaults"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>

                {saveStatus === "saved" && (
                  <p className="text-[10px] text-emerald-400 font-semibold text-center mt-1 animate-pulse">
                    ✨ Tuning profile deployed to local mock coefficients!
                  </p>
                )}
              </form>
            </div>

            {/* Recent Savage Roasts Logs */}
            <div className="glass-panel p-5 rounded-3xl border-white/5 flex-grow flex flex-col">
              <h3 className="text-base font-bold text-white mb-4 flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-neon-pink" />
                <span>Recent Diagnostics Feed</span>
              </h3>

              <div className="flex flex-col gap-4 overflow-y-auto max-h-[350px] pr-1">
                {stats.recentRoasts && stats.recentRoasts.length > 0 ? (
                  stats.recentRoasts.map((roast, idx) => (
                    <div 
                      key={idx} 
                      className="border-b border-white/5 pb-3 last:border-0 last:pb-0 text-left"
                    >
                      <div className="flex justify-between items-center text-[10px] text-gray-400 mb-1">
                        <span className="font-extrabold text-neon-purple">{roast.personalityType}</span>
                        <span>{new Date(roast.createdAt).toLocaleTimeString()}</span>
                      </div>
                      <p className="text-xs text-gray-300 italic leading-relaxed bg-white/3 p-2.5 rounded-xl border border-white/5">
                        "{roast.roastText}"
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-xs text-gray-500">
                    No diagnostics records generated yet today. Go run the quiz!
                  </div>
                )}
              </div>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
