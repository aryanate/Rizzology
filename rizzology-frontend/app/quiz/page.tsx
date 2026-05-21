"use client";

import { useEffect, useState, Suspense, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { API } from "@/lib/api";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, ArrowRight, ArrowLeft, Heart, Moon, Flame, Brain, Calendar, User as UserIcon, HelpCircle } from "lucide-react";
import { playClick, playBubbling } from "@/lib/audio";

// Wrap search params logic in a safe sub-component for Next.js build requirements
function QuizContent() {
  const searchParams = useSearchParams();
  const initialMode = searchParams.get("mode") === "couple";

  const [currentStep, setCurrentStep] = useState(1);
  const [loadingResult, setLoadingResult] = useState(false);
  const [loadingText, setLoadingText] = useState("Consulting the delulu oracle...");
  
  // Form States
  const [uName, setUName] = useState("");
  const [uDOB, setUDOB] = useState("");
  const [uGender, setUGender] = useState("");
  
  const [cName, setCName] = useState("");
  const [cDOB, setCDOB] = useState("");

  // Quiz Questions & Answers
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});

  // Canvas particle state
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<any[]>([]);

  useEffect(() => {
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
        p.vy += 0.12; // Gravity
        p.alpha -= p.decay;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 12;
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
  }, []);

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
        vx: (Math.random() - 0.5) * 8,
        vy: (Math.random() - 0.5) * 8 - 4, // burst upward
        size: Math.random() * 4 + 2.5,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 1.0,
        decay: Math.random() * 0.02 + 0.015
      });
    }
  };

  const questions = [
    {
      id: "replies_late",
      title: "Who takes 4 business days to reply?",
      icon: <Brain className="w-5 h-5 text-neon-pink" />,
      options: [
        { text: "Me (extremely busy being main character) 🙋‍♂️", value: "me_late" },
        { text: "Crush (replies when planets align) 🙋‍♀️", value: "crush_late" },
        { text: "Both of us (dry texting champions) 💀", value: "both_late" },
        { text: "Neither (we have zero chill, instant replies) ⚡", value: "neither_late" }
      ]
    },
    {
      id: "silent_treatment",
      title: "Who says 'I'm fine' when they're obviously mad?",
      icon: <Flame className="w-5 h-5 text-neon-purple" />,
      options: [
        { text: "Me (passive-aggressive silent treatment specialist) 😤", value: "me_fine" },
        { text: "Crush (expects you to read their mind) 🤐", value: "crush_fine" },
        { text: "Both of us (literal emotional warfare) 🌋", value: "both_fine" },
        { text: "Neither (we have actual healthy communication) 🛡️", value: "neither_fine" }
      ]
    },
    {
      id: "attachment_style",
      title: "How would you describe the attachment style?",
      icon: <Heart className="w-5 h-5 text-electric-blue" />,
      options: [
        { text: "Anxious (views stories 1 second after posting) 🥺", value: "anxious" },
        { text: "Avoidant (flees at the sight of standard affection) 🏃‍♂️", value: "avoidant" },
        { text: "Secure (too stable and mature to be on this app) 👑", value: "secure" },
        { text: "Delusional (already named our future pets) ✨", value: "delulu" }
      ]
    },
    {
      id: "red_flag",
      title: "What is the biggest relationship red flag?",
      icon: <Sparkles className="w-5 h-5 text-neon-pink" />,
      options: [
        { text: "Hides screen and changes angles while texting 📱", value: "hide_screen" },
        { text: "Birth chart obsessed (checks transit charts weekly) 🌌", value: "astrology" },
        { text: "Gorgeous but replies in emojis and single letters 💅", value: "hot_empty" },
        { text: "Posts depressing Spotify lyrics on Close Friends 🎧", value: "sad_lyrics" }
      ]
    },
    {
      id: "overthinking",
      title: "What is your late-night overthinking score?",
      icon: <Moon className="w-5 h-5 text-neon-purple" />,
      options: [
        { text: "0% (sleep soundly like a brick) 😴", value: "none" },
        { text: "45% (analyzing punctuation from a text in 2022) 🧠", value: "moderate" },
        { text: "85% (buying matching rings in my head) 🤵", value: "wedding" },
        { text: "150% (stalking their best friend's dog's followers) 🕵️‍♂️", value: "extreme" }
      ]
    }
  ];

  useEffect(() => {
    // Load pre-registered user if cached
    const saved = localStorage.getItem("rizz_user");
    if (saved) {
      const user = JSON.parse(saved);
      setUName(user.name);
      setUDOB(user.dob?.split("T")[0] || "");
      setUGender(user.gender || "");
    }
  }, []);

  const totalSteps = initialMode ? 7 : 6; // 1: User, 2: Crush (if couple), 3-7: Questions

  const handleNext = () => {
    if (currentStep === 1 && (!uName || !uDOB)) return;
    if (currentStep === 2 && initialMode && (!cName || !cDOB)) return;
    playClick();
    setCurrentStep((prev) => Math.min(totalSteps, prev + 1));
  };

  const handleBack = () => {
    playClick();
    setCurrentStep((prev) => Math.max(1, prev - 1));
  };

  const selectOption = (e: React.MouseEvent, questionId: string, optionValue: string) => {
    playClick();
    triggerSparkles(e.clientX, e.clientY);
    setQuizAnswers((prev) => ({ ...prev, [questionId]: optionValue }));
    
    // Auto advance after short kinetic delay
    setTimeout(() => {
      if (currentStep < totalSteps) {
        setCurrentStep((prev) => prev + 1);
      } else {
        // Trigger calculation
        submitQuizResults();
      }
    }, 350);
  };

  const submitQuizResults = async () => {
    setLoadingResult(true);
    
    const loadingTexts = [
      "Consulting the delulu oracle... 🔮",
      "Stalking your birth charts... 🌌",
      "Mixing highly toxic chemicals... 🧪",
      "Drafting a savage AI roast... ✍️🔥",
      "Calculating your future timeline... ⏱️",
      "Analyzing double-text ratios... ⚡",
      "Ready! Unwrapping package... 🎁"
    ];

    let txtIndex = 0;
    playBubbling();
    const interval = setInterval(() => {
      txtIndex = (txtIndex + 1) % loadingTexts.length;
      setLoadingText(loadingTexts[txtIndex]);
      playBubbling();
    }, 1100);

    // Retrieve or register guest user
    let userObj = null;
    const saved = localStorage.getItem("rizz_user");
    if (saved) {
      userObj = JSON.parse(saved);
    } else {
      userObj = await API.guestLogin(uName, uDOB, uGender || undefined);
      localStorage.setItem("rizz_user", JSON.stringify(userObj));
    }

    const userId = userObj.id;

    // Compile and save answers
    const answersArray = Object.entries(quizAnswers).map(([qId, ans]) => ({
      question: qId,
      answer: ans
    }));

    await API.submitQuiz(userId, answersArray);

    // Generate Compatibility Result
    try {
      const result = await API.generateAnalysis(
        userId,
        uName,
        uDOB,
        uGender || undefined,
        initialMode ? cName : undefined,
        initialMode ? cDOB : undefined
      );

      clearInterval(interval);
      setTimeout(() => {
        window.location.href = `/result/${result.id}`;
      }, 1000);

    } catch (err) {
      clearInterval(interval);
      setLoadingResult(false);
      alert("Constellation fumbled! Please try again.");
    }
  };

  // Determine current active question
  const questionIndex = initialMode ? currentStep - 3 : currentStep - 2;
  const isQuestionStep = currentStep >= (initialMode ? 3 : 2);
  const activeQuestion = isQuestionStep ? questions[questionIndex] : null;

  return (
    <div className="flex-grow flex items-center justify-center py-10 px-4 relative">
      
      {/* Sparkles Canvas Emitter */}
      <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-40 w-screen h-screen" />
      
      {/* Dynamic Background Spotlight Follower */}
      <div className="absolute w-[350px] h-[350px] rounded-full pointer-events-none opacity-20 blur-[100px] z-0 bg-radial-glow"></div>

      {/* Loading Screen Overlay (Masterpiece of Visuals) */}
      {loadingResult && (
        <div className="fixed inset-0 z-50 bg-dark-black/98 flex flex-col items-center justify-center p-6 backdrop-blur-lg">
          <div className="relative w-44 h-44 mb-8 flex items-center justify-center">
            {/* Spinning background glow */}
            <div className="absolute inset-0 bg-radial-glow opacity-80 blur-2xl animate-float-slow bg-gradient-to-tr from-neon-pink via-neon-purple to-electric-blue rounded-full"></div>
            
            {/* Morphing Flask SVG */}
            <svg className="w-24 h-24 relative z-10 filter drop-shadow-[0_0_15px_#8b5cf6]" viewBox="0 0 100 100">
              {/* Flask body outline */}
              <path 
                d="M38,20 L62,20 L62,35 L78,72 C82,80 75,88 66,88 L34,88 C25,88 18,80 22,72 L38,35 Z" 
                fill="none" 
                stroke="#ffffff" 
                strokeWidth="4" 
                strokeLinejoin="round" 
              />
              {/* Brewing Liquid inside */}
              <motion.path 
                d="M27,62 L73,62 C75,70 73,78 68,82 C64,86 58,86 50,86 C42,86 36,86 32,82 C27,78 25,70 27,62 Z" 
                fill="#ff007f" 
                animate={{ 
                  fill: ["#ff007f", "#8b5cf6", "#06b6d4", "#ff007f"],
                  d: [
                    "M27,62 L73,62 C75,70 73,78 68,82 C64,86 58,86 50,86 C42,86 36,86 32,82 C27,78 25,70 27,62 Z",
                    "M26,60 L74,60 C76,68 74,76 69,80 C65,84 59,85 50,85 C41,85 35,84 31,80 C26,76 24,68 26,60 Z",
                    "M27,62 L73,62 C75,70 73,78 68,82 C64,86 58,86 50,86 C42,86 36,86 32,82 C27,78 25,70 27,62 Z"
                  ]
                }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              />
              {/* Floating Bubbles */}
              <circle cx="50" cy="40" r="3" fill="#ffffff" className="animate-ping" style={{ animationDuration: '1.2s' }} />
              <circle cx="45" cy="52" r="4.5" fill="rgba(255,255,255,0.7)" className="animate-bounce" style={{ animationDuration: '1.6s' }} />
              <circle cx="56" cy="48" r="2.5" fill="rgba(255,255,255,0.6)" className="animate-bounce" style={{ animationDuration: '0.9s' }} />
            </svg>
          </div>
          
          <h2 className="text-3xl font-black text-white text-glow-purple text-center mb-2 tracking-tight">
            RIZZOLOGY CHEMISTRY LAB
          </h2>
          <p className="text-sm font-bold text-neon-pink text-glow-pink animate-pulse text-center max-w-xs">
            {loadingText}
          </p>
        </div>
      )}

      {/* Main Wizard Card Container */}
      <div className="max-w-md w-full glass-panel p-6 sm:p-8 rounded-3xl relative overflow-hidden border-neon-purple/20 shadow-2xl z-10">
        
        {/* Step Progress Indicators */}
        <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden mb-8 flex relative shadow-inner">
          <div 
            className="bg-gradient-to-r from-neon-pink via-neon-purple to-electric-blue h-full transition-all duration-300 rounded-full"
            style={{ width: `${(currentStep / totalSteps) * 100}%` }}
          ></div>
        </div>

        <AnimatePresence mode="wait">
          {/* STEP 1: USER DETAILS */}
          {currentStep === 1 && (
            <motion.div
              key="step-user"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col gap-5"
            >
              <div>
                <span className="text-[10px] font-bold tracking-widest text-neon-pink uppercase bg-neon-pink/10 border border-neon-pink/20 rounded-full px-3 py-0.5">
                  Step 1 of {totalSteps} • Your Vitals
                </span>
                <h2 className="text-2xl font-black text-white mt-2 leading-none">Tell us about yourself 🧬</h2>
                <p className="text-xs text-gray-400 mt-1">We need your date of birth to seed zodiac analysis coefficients.</p>
              </div>

              <div className="flex flex-col gap-4">
                <div>
                  <label className="text-xs font-bold text-gray-300 block mb-1.5 flex items-center gap-1.5">
                    <UserIcon className="w-3.5 h-3.5 text-neon-pink" />
                    <span>Your First Name</span>
                  </label>
                  <input
                    type="text"
                    value={uName}
                    onChange={(e) => setUName(e.target.value)}
                    placeholder="e.g. Aaryan"
                    className="w-full p-3.5 glass-input text-sm font-bold border-white/8 focus:border-neon-pink"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-gray-300 block mb-1.5 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-neon-purple" />
                      <span>Birth Date</span>
                    </label>
                    <input
                      type="date"
                      value={uDOB}
                      onChange={(e) => setUDOB(e.target.value)}
                      className="w-full p-3.5 glass-input text-xs font-bold border-white/8 focus:border-neon-purple"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-300 block mb-1.5">Gender (Optional)</label>
                    <select
                      value={uGender}
                      onChange={(e) => setUGender(e.target.value)}
                      className="w-full p-3.5 glass-input text-xs font-bold border-white/8"
                    >
                      <option value="">Select...</option>
                      <option value="Male">Male 🙋‍♂️</option>
                      <option value="Female">Female 🙋‍♀️</option>
                      <option value="Non-Binary">Non-Binary 🪐</option>
                    </select>
                  </div>
                </div>
              </div>

              <button
                disabled={!uName || !uDOB}
                onClick={handleNext}
                className="w-full mt-4 py-3.5 px-6 rounded-2xl font-black bg-gradient-to-r from-neon-pink to-neon-purple text-white shadow-[0_0_15px_rgba(255,0,127,0.2)] active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 disabled:pointer-events-none"
              >
                <span>Continue to Quiz</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>
          )}

          {/* STEP 2: CRUSH DETAILS (If couple mode active) */}
          {currentStep === 2 && initialMode && (
            <motion.div
              key="step-crush"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col gap-5"
            >
              <div>
                <span className="text-[10px] font-bold tracking-widest text-neon-purple uppercase bg-neon-purple/10 border border-neon-purple/20 rounded-full px-3 py-0.5">
                  Step 2 of {totalSteps} • Partner Vitals
                </span>
                <h2 className="text-2xl font-black text-white mt-2 leading-none">Crush/Partner details 💖</h2>
                <p className="text-xs text-gray-400 mt-1">Let's calculate the romantic gravity between your birth stars.</p>
              </div>

              <div className="flex flex-col gap-4">
                <div>
                  <label className="text-xs font-bold text-gray-300 block mb-1.5 flex items-center gap-1.5">
                    <UserIcon className="w-3.5 h-3.5 text-neon-purple" />
                    <span>Their First Name</span>
                  </label>
                  <input
                    type="text"
                    value={cName}
                    onChange={(e) => setCName(e.target.value)}
                    placeholder="e.g. Tanya"
                    className="w-full p-3.5 glass-input text-sm font-bold border-white/8 focus:border-neon-purple"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-300 block mb-1.5 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-electric-blue" />
                    <span>Their Birth Date</span>
                  </label>
                  <input
                    type="date"
                    value={cDOB}
                    onChange={(e) => setCDOB(e.target.value)}
                    className="w-full p-3.5 glass-input text-xs font-bold border-white/8 focus:border-electric-blue"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 mt-4">
                <button
                  onClick={handleBack}
                  className="py-3.5 px-4 rounded-2xl font-black bg-white/5 border border-white/10 text-white hover:bg-white/10 active:scale-95 transition-all flex items-center justify-center gap-1 text-xs cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>
                <button
                  disabled={!cName || !cDOB}
                  onClick={handleNext}
                  className="py-3.5 px-4 rounded-2xl font-black bg-gradient-to-r from-neon-pink to-neon-purple text-white shadow-md active:scale-95 transition-all flex items-center justify-center gap-1 text-xs cursor-pointer disabled:opacity-40 disabled:pointer-events-none"
                >
                  <span>Continue</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 3+: QUIZ QUESTIONS */}
          {isQuestionStep && activeQuestion && (
            <motion.div
              key={`question-${activeQuestion.id}`}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col gap-5"
            >
              <div>
                <span className="text-[10px] font-bold tracking-widest text-electric-blue uppercase bg-electric-blue/10 border border-electric-blue/20 rounded-full px-3 py-0.5">
                  Question {questionIndex + 1} of 5 • Diagnostic
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-white mt-2 flex items-center gap-2.5 leading-tight">
                  <div className="p-1.5 bg-white/5 rounded-lg">{activeQuestion.icon}</div>
                  <span>{activeQuestion.title}</span>
                </h2>
              </div>

              <div className="flex flex-col gap-3">
                {activeQuestion.options.map((opt, oIdx) => (
                  <button
                    key={oIdx}
                    onClick={(e) => selectOption(e, activeQuestion.id, opt.value)}
                    className={`w-full p-4 rounded-2xl text-left font-bold transition-all text-xs sm:text-sm flex justify-between items-center cursor-pointer ${
                      quizAnswers[activeQuestion.id] === opt.value
                        ? "bg-gradient-to-r from-neon-pink/15 to-neon-purple/15 border-neon-pink border shadow-[0_0_15px_rgba(255,0,127,0.1)] text-white"
                        : "glass-panel glass-panel-hover border-white/5 text-gray-300 hover:text-white"
                    }`}
                  >
                    <span>{opt.text}</span>
                    <div className={`w-4.5 h-4.5 rounded-full border flex items-center justify-center transition-all ${
                      quizAnswers[activeQuestion.id] === opt.value
                        ? "border-neon-pink bg-neon-pink shadow-[0_0_8px_#ff007f]"
                        : "border-white/20"
                    }`}>
                      {quizAnswers[activeQuestion.id] === opt.value && (
                        <div className="w-1.5 h-1.5 rounded-full bg-white"></div>
                      )}
                    </div>
                  </button>
                ))}
              </div>

              <div className="mt-4">
                <button
                  onClick={handleBack}
                  className="py-3 px-4 rounded-xl font-bold bg-white/5 border border-white/10 text-white hover:bg-white/10 active:scale-95 transition-all flex items-center gap-1.5 text-xs cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function QuizPage() {
  return (
    <Suspense fallback={
      <div className="flex-grow flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-neon-pink"></div>
      </div>
    }>
      <QuizContent />
    </Suspense>
  );
}
