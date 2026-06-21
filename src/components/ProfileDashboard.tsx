import React from "react";
import { User, Flame, Award, BookOpen, Clock, Settings, Volume2, ShieldCheck } from "lucide-react";
import { ModelSpeedMode } from "../types";

interface ProfileDashboardProps {
  modelSpeed: ModelSpeedMode;
  onSetModelSpeed: (speed: ModelSpeedMode) => void;
  voiceVoiceEnabled: boolean;
  onSetVoiceEnabled: (enabled: boolean) => void;
}

export default function ProfileDashboard({
  modelSpeed,
  onSetModelSpeed,
  voiceVoiceEnabled,
  onSetVoiceEnabled,
}: ProfileDashboardProps) {

  const badges = [
    { title: "Wave Pioneer", desc: "First quantum mechanics chat", icon: "✨", color: "bg-purple-500/10 text-purple-400 border-purple-500/20" },
    { title: "Visual Thinker", desc: "Successfully resolved canvas sketches", icon: "🎨", color: "bg-pink-500/10 text-pink-400 border-pink-500/20" },
    { title: "Quiz Scholar", desc: "Obtained 100% on dynamic diagnostic tests", icon: "🎓", color: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20" },
    { title: "Curriculum Curator", desc: "De-constructed 5+ course study blocks", icon: "📚", color: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" },
  ];

  const statistics = [
    { label: "Flashcards Studied", val: "42", metric: "cards", change: "+12 today" },
    { label: "Completed Quizzes", val: "14", metric: "tests", change: "92% Average Score" },
    { label: "Analyzed Notes Documents", val: "8", metric: "summaries", change: "+4 this week" },
    { label: "Active Drawing Submissions", val: "9", metric: "sketches", change: "100% compliant rate" },
  ];

  return (
    <div className="bg-white border-2 border-[#5A5A40]/15 p-6 rounded-[32px] shadow-sm max-w-4xl mx-auto font-sans" id="profile-analytics-suite">
      {/* Intro section */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-5 border-b border-black/10 pb-6 mb-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#5A5A40] to-[#B5838D] flex items-center justify-center text-white relative shadow-sm">
            <User className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-xl font-serif italic text-[#5A5A40] font-bold flex items-center gap-1.5 leading-none">
              Cosmic Student
              <span className="text-[10px] uppercase font-mono font-bold bg-[#5A5A40]/15 text-[#5A5A40] px-2 py-0.5 rounded border border-[#5A5A40]/25 tracking-wider ml-1">
                Elite
              </span>
            </h2>
            <p className="text-xs text-black/55 font-mono mt-1.5">Study Room Member since June 2026</p>
          </div>
        </div>

        {/* Streak indicators */}
        <div className="bg-[#FAF9F6] border border-black/10 p-3 rounded-2xl flex items-center gap-3 w-full sm:w-auto justify-center">
          <div className="w-9 h-9 rounded-xl bg-[#B5838D]/15 flex items-center justify-center">
            <Flame className="w-5 h-5 text-[#B5838D] animate-pulse" />
          </div>
          <div>
            <span className="text-sm font-serif italic font-extrabold text-[#5A5A40] block leading-none">7 Days</span>
            <span className="text-[10px] text-black/55 font-mono mt-1 block">Continuous Streak</span>
          </div>
        </div>
      </div>

      {/* Grid Layouts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Statistics Columns */}
        <div className="lg:col-span-8 space-y-6">
          <h3 className="text-xs font-mono font-bold tracking-wider text-[#5A5A40] uppercase font-semibold">Knowledge metrics</h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {statistics.map((stat, i) => (
              <div key={i} className="bg-[#FAF9F6] p-4 border border-black/10 rounded-2xl shadow-xs">
                <span className="text-xs text-black/60 block font-sans font-semibold">{stat.label}</span>
                <div className="flex items-baseline gap-1 mt-1.5">
                  <span className="text-2xl font-serif italic font-bold text-[#5A5A40]">{stat.val}</span>
                  <span className="text-[10px] font-mono text-black/40 font-bold">{stat.metric}</span>
                </div>
                <span className="text-[10px] font-mono font-bold text-[#5A5A40] mt-2 block">{stat.change}</span>
              </div>
            ))}
          </div>

          {/* Badges and milestones */}
          <div className="border-t border-black/10 pt-6">
            <h3 className="text-xs font-mono font-bold tracking-wider text-[#5A5A40] uppercase mb-4 font-semibold">Earned Study Milestones</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {badges.map((badge, idx) => {
                let badgeColor = "bg-[#FAF9F6] border-black/10 text-[#5A5A40]";
                if (idx === 1) badgeColor = "bg-pink-50 border-pink-100 text-[#B5838D]";
                else if (idx === 2) badgeColor = "bg-amber-50 border-amber-100 text-amber-700";
                else if (idx === 3) badgeColor = "bg-emerald-50 border-emerald-100 text-emerald-700";

                return (
                  <div key={idx} className={`flex items-center gap-3 p-3.5 border rounded-2xl ${badgeColor}`}>
                    <span className="text-xl shrink-0">{badge.icon}</span>
                    <div>
                      <span className="text-xs font-bold block">{badge.title}</span>
                      <span className="text-[10px] opacity-70 mt-0.5 block font-medium">{badge.desc}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Console and preferences sidebar */}
        <div className="lg:col-span-4 bg-[#FAF9F6] border border-black/10 p-5 rounded-[24px] space-y-6 shadow-xs">
          <h3 className="text-xs font-mono font-bold tracking-wider text-[#5A5A40] uppercase flex items-center gap-1.5 font-semibold">
            <Settings className="w-3.5 h-3.5 text-[#5A5A40]" /> Options Panel
          </h3>

          {/* Voice toggle */}
          <div className="space-y-2">
            <label className="text-xs text-black/60 flex items-center justify-between font-semibold">
              <span className="flex items-center gap-1.5 font-sans">
                <Volume2 className="w-4 h-4 text-[#5A5A40]" /> Playback Voices
              </span>
              <span className="font-mono text-[10px] text-black/55">Audio Synth</span>
            </label>
            <div className="flex items-center justify-between bg-white p-2.5 rounded-xl border border-black/10 shadow-xs">
              <span className="text-xs text-black/75 font-sans font-medium">Read-Aloud Response text</span>
              <button
                onClick={() => onSetVoiceEnabled(!voiceVoiceEnabled)}
                className={`w-9 h-5 rounded-full p-0.5 transition cursor-pointer ${
                  voiceVoiceEnabled ? "bg-[#5A5A40]" : "bg-black/15"
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white shadow transition transform ${
                    voiceVoiceEnabled ? "translate-x-4" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Preselected model engines */}
          <div className="space-y-2.5">
            <label className="text-xs text-black/60 block font-sans font-semibold font-semibold">Model Engine Speeds</label>
            <div className="flex flex-col gap-1.5 bg-white p-2.5 border border-black/10 rounded-xl shadow-xs">
              {["Fast", "Pro", "Ultra", "Elite"].map((speed) => (
                <button
                  key={speed}
                  onClick={() => onSetModelSpeed(speed as ModelSpeedMode)}
                  className={`w-full text-left py-2 px-3 rounded-lg text-xs font-sans tracking-wide transition flex items-center justify-between cursor-pointer ${
                    modelSpeed === speed
                      ? "bg-[#5A5A40] text-white font-medium"
                      : "text-black/60 hover:text-black hover:bg-[#FAF9F6]"
                  }`}
                >
                  <span>{speed} Preset</span>
                  {modelSpeed === speed && <span className="text-[9px] font-mono uppercase bg-[#FAF9F6] text-[#5A5A40] px-1.5 rounded font-bold border border-[#5A5A40]/15">Active</span>}
                </button>
              ))}
            </div>
          </div>

          {/* Infrastructure Credit check */}
          <div className="bg-white/90 p-3 rounded-xl border border-black/10 text-[10px] text-black/60 font-mono leading-relaxed space-y-1.5 shadow-xs">
            <span className="flex items-center gap-1 text-[#5A5A40] text-[11px] font-semibold font-sans">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" /> Secure Sandbox Verified
            </span>
            <p>API requests are securely routed server-side, safeguarding API keys from client browser visibility.</p>
          </div>
        </div>

      </div>
    </div>
  );
}
