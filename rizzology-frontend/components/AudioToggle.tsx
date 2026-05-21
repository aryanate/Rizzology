"use client";

import { useEffect, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { isSFXEnabled, toggleSFX, playClick } from "@/lib/audio";

export default function AudioToggle() {
  const [enabled, setEnabled] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setEnabled(isSFXEnabled());
    setMounted(true);
  }, []);

  const handleToggle = () => {
    const newState = toggleSFX();
    setEnabled(newState);
    if (newState) {
      // Play a satisfying validation feedback beep immediately
      setTimeout(() => {
        playClick();
      }, 50);
    }
  };

  if (!mounted) {
    return (
      <div className="w-8 h-8 rounded-full bg-white/5 border border-white/5 flex items-center justify-center text-gray-500 animate-pulse">
        <VolumeX className="w-3.5 h-3.5" />
      </div>
    );
  }

  return (
    <button
      onClick={handleToggle}
      className={`w-8 h-8 rounded-full flex items-center justify-center border transition-all duration-300 cursor-pointer shadow-md ${
        enabled
          ? "bg-neon-pink/10 border-neon-pink/30 text-neon-pink shadow-[0_0_10px_rgba(255,0,127,0.15)] hover:scale-110"
          : "bg-white/5 border-white/8 text-gray-400 hover:text-white hover:bg-white/10 hover:scale-110"
      }`}
      title={enabled ? "Mute SFX 🔊" : "Unmute SFX 🔇"}
    >
      {enabled ? (
        <Volume2 className="w-3.5 h-3.5" />
      ) : (
        <VolumeX className="w-3.5 h-3.5" />
      )}
    </button>
  );
}
