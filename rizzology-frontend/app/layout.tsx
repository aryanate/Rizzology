import type { Metadata, Viewport } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import AudioToggle from "@/components/AudioToggle";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export const metadata: Metadata = {
  title: "Rizzology 🧪 Decode Your Relationship Personality (No Cap)",
  description: "Get funny, meme-style compatibility insights, AI-generated roasts, green/red flags, and toxic love timelines. The ultimate Gen-Z relationship wrap!",
  keywords: ["rizzology", "relationship personality", "compatibility analyzer", "gen z relationships", "ai roast", "spotify wrapped love"],
  openGraph: {
    title: "Rizzology 🧪 Decode Your Relationship Personality",
    description: "Are you emotionally dangerous or a certified green flag? Decode your vibe now!",
    type: "website",
  }
};


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full scroll-smooth">
      <head>
        <link rel="icon" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🧪</text></svg>" />
      </head>
      <body className={`${outfit.className} bg-dark-black text-gray-100 min-h-full flex flex-col relative`}>
        {/* Global Glowing Space Background Elements */}
        <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#050508]">
          {/* Neon Purple Blob */}
          <div className="absolute top-[-20%] left-[-10%] w-[60vw] h-[60vw] rounded-full bg-neon-purple/10 blur-[120px] animate-float-slow"></div>
          {/* Neon Pink Blob */}
          <div className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-neon-pink/10 blur-[100px] animate-float-medium"></div>
          {/* Electric Blue Blob */}
          <div className="absolute top-[40%] right-[20%] w-[30vw] h-[30vw] rounded-full bg-electric-blue/5 blur-[80px] animate-float-slow"></div>
          
          {/* Fine Cyber Grid Overlay */}
          <div 
            className="absolute inset-0 opacity-[0.03]" 
            style={{ 
              backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
              backgroundSize: '40px 40px' 
            }}
          ></div>
        </div>

        {/* Floating Premium Navigation Bar */}
        <header className="sticky top-0 z-50 w-full px-4 py-3 backdrop-blur-md bg-dark-black/40 border-b border-white/5">
          <div className="max-w-5xl mx-auto flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 group">
              <span className="text-2xl font-extrabold bg-gradient-to-r from-neon-pink via-neon-purple to-electric-blue bg-clip-text text-transparent group-hover:scale-105 transition-transform duration-200">
                Rizzology
              </span>
              <span className="text-xl group-hover:rotate-12 transition-transform duration-200">🧪</span>
            </Link>

            <nav className="flex items-center gap-4">
              <Link 
                href="/extras" 
                className="text-sm font-medium text-gray-400 hover:text-white transition-colors py-1 px-3 rounded-full hover:bg-white/5"
              >
                Mini-Apps
              </Link>
              <Link 
                href="/admin" 
                className="text-sm font-medium text-gray-400 hover:text-white transition-colors py-1 px-3 rounded-full hover:bg-white/5"
              >
                Dashboard
              </Link>
              
              <AudioToggle />
              
              {/* Local Storage Auth status client placeholder (Handled inside components) */}
              <div id="auth-status-placeholder" className="text-xs"></div>
            </nav>
          </div>
        </header>

        {/* Application Page Contents */}
        <main className="flex-grow flex flex-col z-10 relative">
          {children}
        </main>

        {/* Global Footer */}
        <footer className="w-full py-6 text-center border-t border-white/5 bg-black/20 text-xs text-gray-500 z-10 relative">
          <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
            <p>© {new Date().getFullYear()} Rizzology. Built for the unhinged & lovely.</p>
            <p className="text-neon-pink/70 text-glow-pink">
              ⚠️ Disclaimer: Generated results are for entertainment purposes only (no cap).
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
