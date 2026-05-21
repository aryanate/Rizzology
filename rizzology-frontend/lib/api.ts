// API integration client for Rizzology.
// Targets C# ASP.NET Core backend (http://localhost:5051) with seamless local browser sandbox fallback.

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5051/api";

export interface User {
  id: string;
  name: string;
  dob: string;
  gender?: string;
  authProvider: string;
  authProviderId: string;
}

export interface QuizResponseDto {
  question: string;
  answer: string;
}

export interface CompatibilityResult {
  id: string;
  user1Id: string;
  user1Name: string;
  user2Id?: string;
  user2Name?: string;
  personalityType: string;
  loyaltyScore: number;
  dramaScore: number;
  communicationScore: number;
  emotionalAvailabilityScore: number;
  deluluScore: number;
  overthinkingScore: number;
  roastText: string;
  futureTimelineJson: string; // stringified array
  flagsJson: string; // stringified {RedFlags:[], GreenFlags:[]}
  compatibilityMetricsJson: string; // stringified couple metrics
  extraScoresJson: string; // stringified aura, texted style, etc.
  createdAt: string;
}

export interface DailyVibe {
  name: string;
  score: number;
  title: string;
  description: string;
  colors: string[];
}

export interface SurvivalNode {
  id: string;
  text: string;
  choices: { text: string; nextNode: string }[];
}

export interface AdminStats {
  totalUsers: number;
  guestUsers: number;
  googleUsers: number;
  totalTests: number;
  singleTests: number;
  coupleTests: number;
  averageDelulu: number;
  averageOverthinking: number;
  averageLoyalty: number;
  averageDrama: number;
  recentRoasts: { personalityType: string; roastText: string; createdAt: string }[];
  trendingPersonalities: { type: string; count: number }[];
}

// Check if the backend API is alive
export async function isBackendAlive(): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 1200); // Fast timeout
    const res = await fetch(`${BASE_URL.replace("/api", "")}/weatherforecast`, { 
      signal: controller.signal,
      mode: 'cors'
    });
    clearTimeout(timeoutId);
    return res.status === 200;
  } catch {
    return false;
  }
}

// Local mock client data generators (Deterministic, seeded)
function getSeededRandom(seedString: string) {
  let h = 1779033703 ^ seedString.length;
  for (let i = 0; i < seedString.length; i++) {
    h = Math.imul(h ^ seedString.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

function calculateZodiac(dobStr: string): string {
  const date = new Date(dobStr);
  const month = date.getMonth() + 1;
  const day = date.getDate();
  if (month === 1) return day <= 19 ? "Capricorn" : "Aquarius";
  if (month === 2) return day <= 18 ? "Aquarius" : "Pisces";
  if (month === 3) return day <= 20 ? "Pisces" : "Aries";
  if (month === 4) return day <= 19 ? "Aries" : "Taurus";
  if (month === 5) return day <= 20 ? "Taurus" : "Gemini";
  if (month === 6) return day <= 20 ? "Gemini" : "Cancer";
  if (month === 7) return day <= 22 ? "Cancer" : "Leo";
  if (month === 8) return day <= 22 ? "Leo" : "Virgo";
  if (month === 9) return day <= 22 ? "Virgo" : "Libra";
  if (month === 10) return day <= 22 ? "Libra" : "Scorpio";
  if (month === 11) return day <= 21 ? "Scorpio" : "Sagittarius";
  return day <= 21 ? "Sagittarius" : "Capricorn";
}

// MAIN EXPORTED API WRAPPER WITH AUTO FALLBACK
export const API = {
  async guestLogin(name: string, dob: string, gender?: string): Promise<User> {
    try {
      const res = await fetch(`${BASE_URL}/auth/guest`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, dob, gender })
      });
      if (res.ok) return await res.json();
    } catch {
      // Offline fallback
    }
    return {
      id: `local-guest-${Math.random().toString(36).substr(2, 9)}`,
      name,
      dob,
      gender,
      authProvider: "guest",
      authProviderId: `guest_local_${Date.now()}`
    };
  },

  async googleLogin(name: string, email: string, googleId: string): Promise<User> {
    try {
      const res = await fetch(`${BASE_URL}/auth/google`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, googleId })
      });
      if (res.ok) return await res.json();
    } catch {
      // Offline fallback
    }
    return {
      id: `local-google-${googleId}`,
      name,
      dob: "2000-01-01",
      gender: "Not Specified",
      authProvider: "google",
      authProviderId: googleId
    };
  },

  async submitQuiz(userId: string, answers: QuizResponseDto[]): Promise<{ success: boolean }> {
    try {
      const res = await fetch(`${BASE_URL}/quiz/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, answers })
      });
      if (res.ok) return { success: true };
    } catch {
      // Offline fallback
    }
    // Save in local storage in offline mode
    if (typeof window !== "undefined") {
      localStorage.setItem(`quiz_answers_${userId}`, JSON.stringify(answers));
    }
    return { success: true };
  },

  async generateAnalysis(
    userId: string,
    name1: string,
    dob1: string,
    gender1?: string,
    name2?: string,
    dob2?: string
  ): Promise<CompatibilityResult> {
    try {
      const res = await fetch(`${BASE_URL}/analysis/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, name1, dob1, gender1, name2, dob2 })
      });
      if (res.ok) return await res.json();
    } catch {
      // Offline fallback
    }

    // GENERATE LOCALLY deterministic results
    const isCouple = !!name2 && !!dob2;
    const seedStr = name1 + dob1 + (isCouple ? name2 + dob2 : "");
    const rand = getSeededRandom(seedStr);

    const loyalty = Math.floor(rand() * 55) + 45;
    const drama = Math.floor(rand() * 65) + 35;
    const comms = Math.floor(rand() * 60) + 40;
    const emotional = Math.floor(rand() * 80) + 15;
    const delulu = Math.floor(rand() * 50) + 50;
    const overthinking = Math.floor(rand() * 40) + 60;
    const toxicity = Math.floor((drama + delulu) / 2);

    const zodiac1 = calculateZodiac(dob1);
    const zodiac2 = isCouple ? calculateZodiac(dob2!) : "";

    const singlePersonalities = [
      "Emotionally Dangerous 💅", "Certified Green Flag 🛡️", "Soft Heart, Toxic Decisions 💀", 
      "Hopeless Romantic ✨", "Main Character Energy (Unstable) 🎭", "Low-key Obsessive 🕵️‍♂️",
      "Certified Delusional Lover 🔮", "Avoidant Boss Babe/Boy 🏃‍♂️", "Emotional Support Ex 🧸"
    ];
    const couplePersonalities = [
      "Chaotic Soulmates 🌋", "Double Red Flag Disaster 🚩🚩", "Cute but Toxic 🧪", 
      "Golden Retriever & Black Cat 🐶🐈", "Avoidant meets Anxious 🏃‍♂️🥺", 
      "Certified Green Flag Duo 🌳", "Main Characters of a Drama 🎬"
    ];

    const personalityType = isCouple 
      ? couplePersonalities[Math.floor(rand() * couplePersonalities.length)]
      : singlePersonalities[Math.floor(rand() * singlePersonalities.length)];

    let roastText = "";
    let timeline: string[] = [];
    let redFlags: string[] = [];
    let greenFlags: string[] = [];
    let compatibilityMetrics = "{}";

    const redFlagsList = ["Ignores texts but posts close friends stories", "Horoscope obsessed", "Takes 4 business days to reply", "Hides story from friends", "Highly sarcastic but can't handle jokes"];
    const greenFlagsList = ["Knows your coffee order by heart", "Sends cute aesthetic TikToks", "Never replies with a single 'k'", "Shares Spotify Premium", "Remembers minor details from weeks ago"];
    
    redFlags = [redFlagsList[Math.floor(rand() * redFlagsList.length)], redFlagsList[(Math.floor(rand() * redFlagsList.length) + 1) % redFlagsList.length]];
    greenFlags = [greenFlagsList[Math.floor(rand() * greenFlagsList.length)], greenFlagsList[(Math.floor(rand() * greenFlagsList.length) + 1) % greenFlagsList.length]];

    if (isCouple) {
      const coupleRoasts = [
        `One of you (${name1} - ${zodiac1}) views messages in 2 seconds, while the other (${name2} - ${zodiac2}) takes 4 business days to respond. Absolutely unhinged.`,
        `Both of you are certified overthinkers. Your late-night conversations are basically two detectives trying to solve a crime that never happened.`,
        `You say 'I'm fine' and your partner actually believes it. Communication rating: absolute rock bottom. Delulu rating: solar system.`,
        `A classic ${zodiac1} and ${zodiac2} pairing. You are either designing Pinterest boards together or ignoring double texts for 3 days.`
      ];
      roastText = coupleRoasts[Math.floor(rand() * coupleRoasts.length)];
      timeline = [
        "1 Month: Soft Launch on Insta (highly aesthetic hands-only photo holding coffee cups)",
        "3 Months: First massive fight over an unenthusiastic punctuation mark in a text",
        "6 Months: Matching Spotify DP era (the whole friend group finds it cringe, but you love it)",
        "9 Months: Pinterest wedding board creation (deleted 2 hours later in a panic)",
        "1 Year: Ordering takeout and arguing about an incident from 3 business years ago"
      ];

      compatibilityMetrics = JSON.stringify({
        EmotionalMatch: Math.floor(rand() * 35) + 65,
        FightProbability: Math.floor(rand() * 65) + 20,
        GhostingRisk: Math.floor(rand() * 55) + 5,
        MarriageChance: Math.floor(rand() * 59) + 40,
        ReplySpeedMatch: Math.floor(rand() * 65) + 30,
        ToxicityMeter: Math.floor((drama + Math.floor(rand() * 40)) / 2)
      });
    } else {
      const singleRoasts = [
        `As a ${zodiac1}, ${name1} expects a 3-page handwritten apology but replies with 'k'. You're emotionally unavailable but online 24/7.`,
        `You build a whole wedding plan in your head after they view your Instagram story once. Please touch some grass, sweetie.`,
        `Your attachment style is 'running away at the first sign of emotional maturity'. Double texting makes you break out in a sweat.`,
        `You are a professional overthinker. If analyzing a text message from three months ago was an Olympic sport, you'd have a gold medal.`
      ];
      roastText = singleRoasts[Math.floor(rand() * singleRoasts.length)];
      timeline = [
        "1 Week: Overthinking why they liked your post but didn't slide into your DMs",
        "1 Month: Listening to sad playlists while walking in the rain pretending you're in an indie music video",
        "3 Months: Creating a mock fake account to view their profile because they soft-blocked you",
        "6 Months: Adopting a new plant to fill the emotional void left by a fumbled talking stage",
        "1 Year: Looking back at your old screenshots realizing you were indeed clinically delusional"
      ];
    }

    const auraTypes = ["Neon Delusional Magenta", "Avoidant Velvet Violet", "Anxious Buttercup Yellow", "Green-Flag Matcha Green", "Electric Toxic Blue", "Chaotic Ultraviolet"];
    const bollywoodCouples = ["Kabir & Naina (YJHD) 🏔️", "Aditya & Geet (JWM) 🚂", "Rahul & Anjali (KKHH) 🎾", "Barfi & Jhilmil (Barfi) 🌻"];
    const textingStyles = ["The Paragraph Novelist 📚", "The Dry 'K' Sender 💀", "The Double-Texter Storm ⚡", "The Emoji Spammer 🫠", "The Read-Receipt Ghoster 👻"];

    const extraScoresJson = JSON.stringify({
      AuraType: auraTypes[Math.floor(rand() * auraTypes.length)],
      BollywoodCouple: bollywoodCouples[Math.floor(rand() * bollywoodCouples.length)],
      TextingStyle: textingStyles[Math.floor(rand() * textingStyles.length)],
      ToxicityScore: toxicity
    });

    const mockResult: CompatibilityResult = {
      id: `local-card-${Math.random().toString(36).substr(2, 9)}`,
      user1Id: userId,
      user1Name: name1,
      user2Name: name2,
      personalityType,
      loyaltyScore: loyalty,
      dramaScore: drama,
      communicationScore: comms,
      emotionalAvailabilityScore: emotional,
      deluluScore: delulu,
      overthinkingScore: overthinking,
      roastText,
      futureTimelineJson: JSON.stringify(timeline),
      flagsJson: JSON.stringify({ RedFlags: redFlags, GreenFlags: greenFlags }),
      compatibilityMetricsJson: compatibilityMetrics,
      extraScoresJson,
      createdAt: new Date().toISOString()
    };

    // Cache in local storage for retrieval
    if (typeof window !== "undefined") {
      localStorage.setItem(`result_${mockResult.id}`, JSON.stringify(mockResult));
      
      // Update local recent list
      const recentsRaw = localStorage.getItem("local_recents") || "[]";
      const recents = JSON.parse(recentsRaw);
      recents.unshift({
        id: mockResult.id,
        user1Name: name1,
        user2Name: name2 || "",
        personalityType,
        loyaltyScore: loyalty,
        dramaScore: drama,
        createdAt: mockResult.createdAt
      });
      localStorage.setItem("local_recents", JSON.stringify(recents.slice(0, 10)));
    }

    return mockResult;
  },

  async getResult(id: string): Promise<CompatibilityResult> {
    try {
      const res = await fetch(`${BASE_URL}/analysis/${id}`);
      if (res.ok) return await res.json();
    } catch {
      // Offline fallback
    }

    if (typeof window !== "undefined") {
      const local = localStorage.getItem(`result_${id}`);
      if (local) return JSON.parse(local);
    }
    throw new Error("Result card not found.");
  },

  async getRecentResults(): Promise<any[]> {
    try {
      const res = await fetch(`${BASE_URL}/analysis/recent`);
      if (res.ok) return await res.json();
    } catch {
      // Offline fallback
    }

    if (typeof window !== "undefined") {
      const recents = localStorage.getItem("local_recents");
      if (recents) return JSON.parse(recents);
    }
    
    // Static fallbacks
    return [
      { id: "mock-1", User1Name: "Aaryan", User2Name: "Crush", PersonalityType: "Certified Delusional Lover 🔮", LoyaltyScore: 89, DramaScore: 78 },
      { id: "mock-2", User1Name: "Tanya", User2Name: "", PersonalityType: "Emotionally Dangerous 💅", LoyaltyScore: 62, DramaScore: 95 },
      { id: "mock-3", User1Name: "Rohan", User2Name: "Ananya", PersonalityType: "Golden Retriever & Black Cat 🐶🐈", LoyaltyScore: 98, DramaScore: 40 }
    ];
  },

  async getDailyVibe(name: string): Promise<DailyVibe> {
    try {
      const res = await fetch(`${BASE_URL}/extras/vibe/${encodeURIComponent(name)}`);
      if (res.ok) return await res.json();
    } catch {
      // Offline fallback
    }

    const today = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const rand = getSeededRandom(name + today);

    const vibes = [
      { Title: "100% Unhinged Energy 🌪️", Description: "You are currently running on 3 cups of coffee and pure audacity. Approach with caution." },
      { Title: "Certified Loverboy/Girl Vibe 💕", Description: "Your heart is open, your standards are high, but your texting speed is dangerous. Lower the shield." },
      { Title: "Emotionally Unavailable Detective 🕵️‍♂️", Description: "You are viewing stories on an anonymous account. You are online but replying in 5 hours." },
      { Title: "Hopeless Romantic but Make it Chaotic 🥀", Description: "You are currently designing a life with someone who made eye contact with you on the metro." },
      { Title: "Green Flag but Slightly Delulu 💚", Description: "Your vibes are immaculate. You're supportive, sweet, but you definitely overthink exclamation marks." }
    ];
    const selected = vibes[Math.floor(rand() * vibes.length)];
    const gradients = [
      ["#FF007F", "#8B5CF6"],
      ["#06B6D4", "#8B5CF6"],
      ["#F59E0B", "#EF4444"],
      ["#10B981", "#059669"]
    ];

    return {
      name,
      score: Math.floor(rand() * 30) + 70,
      title: selected.Title,
      description: selected.Description,
      colors: gradients[Math.floor(rand() * gradients.length)]
    };
  },

  async getSurvivalNodes(): Promise<SurvivalNode[]> {
    try {
      const res = await fetch(`${BASE_URL}/extras/survival/nodes`);
      if (res.ok) return await res.json();
    } catch {
      // Offline fallback
    }

    // Static local nodes
    return [
      {
        id: "start",
        text: "Your crush sends you a text: 'Hey, I think we need to talk...' at 11:45 PM. What do you do?",
        choices: [
          { text: "Reply instantly: 'Omg what happened?! 🥺'", nextNode: "instant_anxious" },
          { text: "Wait 15 minutes, then reply: 'what's up?'", nextNode: "chill_avoidant" },
          { text: "Ignore it and post a sad Spotify lyrics screenshot on Close Friends.", nextNode: "toxic_lyrics" }
        ]
      },
      {
        id: "instant_anxious",
        text: "They see your instant reply and type... then say: 'Nothing bad! I just wanted to ask if you're free tomorrow?' Your heart is pounding. What's your move?",
        choices: [
          { text: "Yes! I have zero plans. Count me in! 🎉", nextNode: "too_eager" },
          { text: "Let me check my calendar (you are free as a bird).", nextNode: "fake_busy" }
        ]
      },
      {
        id: "chill_avoidant",
        text: "They type for 10 minutes, then reply: 'Are you free for coffee tomorrow?' You want to go but don't want to look too available. How do you respond?",
        choices: [
          { text: "Sure, I can fit you in at 4 PM.", nextNode: "power_move" },
          { text: "I'm busy but we can call?", nextNode: "call_trap" }
        ]
      },
      {
        id: "toxic_lyrics",
        text: "They view your Close Friends story within 2 minutes but don't reply. You wake up to a dry text: 'Okay, nevermind.' You have successfully fumbled the bag! Vibe rating: 100% Toxic. 🥀💀",
        choices: [
          { text: "Restart Simulation", nextNode: "start" }
        ]
      },
      {
        id: "too_eager",
        text: "You show up 15 minutes early. They show up wearing a matching color hoodie! They laugh and say 'Great minds think alike!' You survived the test! Vibe rating: 95% Certified Green Flag. 💖👑",
        choices: [
          { text: "Play Again", nextNode: "start" }
        ]
      },
      {
        id: "fake_busy",
        text: "You took too long to reply 'checking calendar' and they reply: 'Actually, something came up, let's do next week.' You played too hard to get! Vibe rating: Friendzone adjacent. 💀🤦‍♂️",
        choices: [
          { text: "Play Again", nextNode: "start" }
        ]
      },
      {
        id: "power_move",
        text: "They smile when you arrive and appreciate your busy schedule. You order the same iced Americano. It's a match made in heaven! You survived the simulator! 🧪⚡",
        choices: [
          { text: "Play Again", nextNode: "start" }
        ]
      },
      {
        id: "call_trap",
        text: "You get on the call but it's super awkward because their roommate is vacuuming in the background. Vibe check failed. Vibe rating: 40% Awkward talking stage. 🌪",
        choices: [
          { text: "Play Again", nextNode: "start" }
        ]
      }
    ];
  },

  async getAdminStats(): Promise<AdminStats> {
    try {
      const res = await fetch(`${BASE_URL}/admin/stats`);
      if (res.ok) return await res.json();
    } catch {
      // Offline fallback
    }

    // Sandbox Mock Statistics
    return {
      totalUsers: 482,
      guestUsers: 341,
      googleUsers: 141,
      totalTests: 612,
      singleTests: 420,
      coupleTests: 192,
      averageDelulu: 84.6,
      averageOverthinking: 91.2,
      averageLoyalty: 76.5,
      averageDrama: 68.3,
      recentRoasts: [
        { personalityType: "Emotionally Dangerous 💅", roastText: "You say 'k' but expect a 3-page handwritten apology. You're online 24/7 but emotionally unavailable.", createdAt: new Date().toISOString() },
        { personalityType: "Avoidant Meets Anxious 🏃‍♂️🥺", roastText: "One of you views messages in 2 seconds, while the other takes 4 business days to reply. Chaotic monologue.", createdAt: new Date(Date.now() - 1000 * 60).toISOString() }
      ],
      trendingPersonalities: [
        { type: "Hopeless Romantic ✨", count: 182 },
        { type: "Certified Delusional Lover 🔮", count: 140 },
        { type: "Emotionally Dangerous 💅", count: 110 },
        { type: "Certified Green Flag 🛡️", count: 95 },
        { type: "Golden Retriever & Black Cat 🐶🐈", count: 85 }
      ]
    };
  }
};
