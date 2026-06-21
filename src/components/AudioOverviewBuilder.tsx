import React, { useState, useEffect, useRef } from "react";
import {
  Volume2,
  Sparkles,
  Play,
  Pause,
  RotateCcw,
  ArrowRight,
  Download,
  Check,
  User,
  Coffee,
  Disc,
} from "lucide-react";

interface TranscriptLine {
  speaker: "Liam" | "Dr. Helen";
  text: string;
  avatar: string;
  timeStart: number;
  timeEnd: number;
}

interface AudioOverviewProps {
  initialTopic?: string;
  onAddedToChat?: (md: string) => void;
}

export default function AudioOverviewBuilder({ initialTopic = "Quantum physics", onAddedToChat }: AudioOverviewProps) {
  const [topic, setTopic] = useState(initialTopic);
  const [loading, setLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1); // 1x, 1.25x, 1.5x, 2x
  const [lines, setLines] = useState<TranscriptLine[] | null>(null);

  const trackerInterval = useRef<NodeJS.Timeout | null>(null);
  const transcriptDuration = 32; // total seconds

  const getFallbackTranscript = (targetTopic: string): TranscriptLine[] => [
    {
      speaker: "Liam",
      text: `Hi everyone and welcome to our Audio Overview study segment! Today, we are unpacking the mysterious nature of ${targetTopic}. Helen, this topic feels historically intimidating for newcomers. Where should we begin?`,
      avatar: "☕",
      timeStart: 0,
      timeEnd: 8,
    },
    {
      speaker: "Dr. Helen",
      text: `Hello Liam! You are spot on. To master ${targetTopic}, we must let go of absolute certainties. We begin at the atomic scale, where physical entities act as waves and particles simultaneously, until an active measurement occurs.`,
      avatar: "🔬",
      timeStart: 8,
      timeEnd: 18,
    },
    {
      speaker: "Liam",
      text: "Oh! So observing actually alters the outcome of reality? That sounds like science fiction! Is that what Schrödinger meant with his cat experiment?",
      avatar: "☕",
      timeStart: 18,
      timeEnd: 25,
    },
    {
      speaker: "Dr. Helen",
      text: "Precisely, Liam! It maps state superposition. It's are vital to study because this wave duality forms the active pathways in high-performance silicon chips inside your mobile devices.",
      avatar: "🔬",
      timeStart: 25,
      timeEnd: 32,
    },
  ];

  const handleGeneratePodcast = async () => {
    if (!topic.trim()) return;
    setLoading(true);
    setIsPlaying(false);
    setCurrentTime(0);

    try {
      const response = await fetch("/api/generate-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, type: "Transcript" }),
      });
      const res = await response.json();
      
      const themeDesc = res.data?.description || `High-capacity review targeting ${topic}`;
      const title = res.data?.title || `${topic} Discussion`;

      const generatedScript: TranscriptLine[] = [
        {
          speaker: "Liam",
          text: `Welcome back to our rapid educational dialogue! Today we are tackling the curriculum overview for ${topic}. Helen, why is this listed as a Priority Grade concept?`,
          avatar: "☕",
          timeStart: 0,
          timeEnd: 8,
        },
        {
          speaker: "Dr. Helen",
          text: `Great first question, Liam! Our analysis reveals that "${themeDesc}" underpins several examination boards. To retain it, students need to connect abstract equations to concrete material reactions.`,
          avatar: "🔬",
          timeStart: 8,
          timeEnd: 18,
        },
        {
          speaker: "Liam",
          text: "Intriguing. So this is not just theoretical math! It really influences silicon semiconductors and electronic labs in the direct market?",
          avatar: "☕",
          timeStart: 18,
          timeEnd: 25,
        },
        {
          speaker: "Dr. Helen",
          text: "Exactly. Memorize the variable metrics and utilize the interactive flashcards in the Studio. Reviewing these structural nodes represents the highest yield study plan.",
          avatar: "🔬",
          timeStart: 25,
          timeEnd: 32,
        },
      ];
      setLines(generatedScript);
    } catch (err) {
      console.error(err);
      setLines(getFallbackTranscript(topic));
    } finally {
      setLoading(false);
    }
  };

  // Sync podcast playing timeframe ticker
  useEffect(() => {
    if (isPlaying) {
      const delay = Math.round(1000 / playbackSpeed);
      trackerInterval.current = setInterval(() => {
        setCurrentTime((prev) => {
          const next = prev + 1;
          if (next >= transcriptDuration) {
            setIsPlaying(false);
            if (trackerInterval.current) clearInterval(trackerInterval.current);
            return transcriptDuration;
          }
          return next;
        });
      }, delay);
    } else {
      if (trackerInterval.current) {
        clearInterval(trackerInterval.current);
        trackerInterval.current = null;
      }
    }

    return () => {
      if (trackerInterval.current) clearInterval(trackerInterval.current);
    };
  }, [isPlaying, playbackSpeed]);

  const handlePlayPause = () => {
    if (currentTime >= transcriptDuration) {
      setCurrentTime(0);
    }
    setIsPlaying(!isPlaying);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentTime(0);
  };

  const handleExportTranscript = () => {
    if (!lines || !onAddedToChat) return;
    let md = `### 🎙️ AI Audio Overview Transcript\n*Topic: **${topic}***\n\n`;
    lines.forEach((line) => {
      md += `* **${line.speaker}** (${line.timeStart}s - ${line.timeEnd}s): "${line.text}"\n`;
    });
    md += `\n*Review this dialogue track with the Audio Overview player inside the interactive panel.*`;
    onAddedToChat(md);
  };

  // Determine which index of script line is currently playing
  const activeLineIndex = lines 
    ? lines.findIndex(l => currentTime >= l.timeStart && currentTime < l.timeEnd)
    : -1;

  return (
    <div className="bg-white border-2 border-[#5A5A40]/15 p-6 rounded-[32px] shadow-sm font-sans" id="audio-overview-module">
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 border-b border-black/10 pb-5">
        <div>
          <span className="text-xs font-mono text-[#5A5A40] font-semibold tracking-wider uppercase flex items-center gap-1.5">
            <Volume2 className="w-3.5 h-3.5 text-[#B5838D]" />
            AI Audio Overview
          </span>
          <h2 className="text-xl font-serif italic text-[#5A5A40] font-bold mt-1">Study Guide Discussion Stream</h2>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="E.g. Quantum tunneling..."
            className="bg-[#FAF9F6] text-sm text-black px-4 py-2 rounded-xl border border-black/10 focus:outline-none focus:border-[#5A5A40] w-full sm:w-48 md:w-60"
            disabled={loading}
          />
          <button
            onClick={handleGeneratePodcast}
            className="px-4 py-2 bg-[#5A5A40] hover:bg-[#4E4E37] text-white font-semibold text-xs rounded-xl flex items-center gap-1.5 shrink-0 transition shadow-sm cursor-pointer"
            disabled={loading}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Synthesize Broadcast
          </button>
        </div>
      </div>

      {lines ? (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
          
          {/* Left Column: Player Hub (Like Spotify Album-Art Node) */}
          <div className="md:col-span-5 flex flex-col justify-between bg-[#FAF9F6] border border-black/10 p-5 rounded-2xl relative shadow-xs">
            <div className="space-y-4">
              <span className="text-[10px] uppercase font-mono font-bold tracking-widest text-black/45 block text-center">
                🎧 Active discussion track
              </span>

              {/* Decorative Audio Spinning Tape */}
              <div className="relative w-36 h-36 mx-auto rounded-3xl bg-gradient-to-tr from-[#5A5A40] to-[#E8E8E0] border-2 border-black/10 flex items-center justify-center p-3 overflow-hidden shadow-inner">
                <Disc className={`w-28 h-28 text-white/50 strokeWidth-1 ${isPlaying ? "animate-spin-slow" : ""}`} />
                <div className="absolute inset-x-0 bottom-3 text-center bg-black/40 px-2 py-1 rounded mx-3">
                  <span className="text-[9px] font-mono font-bold tracking-wider text-white uppercase block truncate">{topic}</span>
                </div>
              </div>

              <div className="text-center space-y-1">
                <h4 className="text-sm font-serif italic text-black font-extrabold truncate">
                  Episode #01: Synthesized {topic} Overview
                </h4>
                <p className="text-[11px] text-black/55 font-mono">
                  Featuring: Liam (Curator) & Dr. Helen (Professor)
                </p>
              </div>

              {/* Simulated Audio Spectrum Waves */}
              <div className="flex items-end justify-center gap-1 h-8 mt-2">
                {[...Array(12)].map((_, wIdx) => {
                  const h = isPlaying 
                    ? Math.floor(Math.sin((currentTime + wIdx) * 1.5) * 16) + 16 
                    : 4;
                  return (
                    <div 
                      key={wIdx}
                      className="w-1.5 bg-[#5A5A40] rounded-t transition-all duration-300"
                      style={{ height: `${h}px` }}
                    />
                  );
                })}
              </div>
            </div>

            <div className="space-y-3 mt-4">
              {/* Pro Slider Player */}
              <div className="flex items-center justify-between text-[10px] font-mono text-black/40">
                <span>0:{currentTime < 10 ? `0${currentTime}` : currentTime}</span>
                <div className="flex-1 h-1.5 bg-black/10 mx-2 rounded-full relative overflow-hidden">
                  <div 
                    className="absolute top-0 bottom-0 left-0 bg-[#5A5A40]"
                    style={{ width: `${(currentTime / transcriptDuration) * 100}%` }}
                  />
                </div>
                <span>0:{transcriptDuration}</span>
              </div>

              <div className="flex items-center justify-around gap-2 pt-2 border-t border-black/5">
                <button
                  onClick={handleReset}
                  className="p-1.5 hover:bg-black/5 text-[#5A5A40]/85 rounded-lg transition"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>

                <button
                  onClick={handlePlayPause}
                  className="w-11 h-11 rounded-full bg-[#5A5A40] hover:bg-[#4E4E37] text-white flex items-center justify-center transition shadow-xs cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-5 h-5 fill-white" /> : <Play className="w-5 h-5 fill-white ml-0.5" />}
                </button>

                {/* Speech Ratio Speed buttons */}
                <button
                  onClick={() => {
                    const speeds = [1, 1.25, 1.5, 2];
                    const nextIdx = (speeds.indexOf(playbackSpeed) + 1) % speeds.length;
                    setPlaybackSpeed(speeds[nextIdx]);
                  }}
                  className="px-2 py-1 text-[10px] font-mono font-bold text-[#5A5A40] border border-black/10 hover:bg-[#5A5A40]/10 rounded-md transition"
                  title="Multiplied ratio audio timeline pacing"
                >
                  {playbackSpeed}x
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Live Transcript (Highlights as audio moves) */}
          <div className="md:col-span-7 flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-black/55 uppercase font-bold tracking-wider">
                Live Broadcast Transcript
              </span>
              <button
                onClick={handleExportTranscript}
                className="text-[11px] font-semibold text-[#5A5A40] hover:text-[#4E4E37] flex items-center gap-1"
              >
                <Download className="w-3.5 h-3.5" />
                Export Transcript
              </button>
            </div>

            {/* Scrollboard lines */}
            <div className="space-y-3.5 max-h-96 overflow-y-auto pr-1">
              {lines.map((line, idx) => {
                const isActive = activeLineIndex === idx;
                return (
                  <div
                    key={idx}
                    onClick={() => setCurrentTime(line.timeStart)}
                    className={`p-3.5 rounded-2xl border-2 transition-all cursor-pointer ${
                      isActive 
                        ? "bg-[#5A5A40]/5 border-[#5A5A40] shadow-sm transform translate-x-1" 
                        : "bg-[#FAF9F6]/40 border-black/5 hover:border-black/10"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-lg shrink-0">{line.avatar}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-black">{line.speaker}</span>
                          <span className="text-[9px] font-mono text-black/35 font-bold">
                            0:{line.timeStart < 10 ? `0${line.timeStart}` : line.timeStart} - 0:{line.timeEnd}
                          </span>
                        </div>
                        <p className={`text-xs leading-relaxed mt-1 ${isActive ? "text-black font-medium" : "text-black/75"}`}>
                          "{line.text}"
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="p-3 bg-[#FAF8F5] rounded-xl border border-black/5 text-[11px] text-black/55 text-center font-serif italic">
              ⭐ Tip: Tap any dialogue dialog segment in transcript to skip the tape directly to that timestamp.
            </div>
          </div>

        </div>
      ) : (
        <div className="py-12 text-center text-black/40 text-sm font-mono leading-relaxed p-4 bg-[#FAF9F6] border border-black/5 rounded-[24px]">
          {loading ? (
            <div className="flex flex-col items-center gap-2">
              <Sparkles className="w-10 h-10 text-[#5A5A40] animate-spin" />
              <span>Synthesizing podcast audio overview discussion tracks in background context...</span>
            </div>
          ) : (
            "Type a topic name above and click 'Synthesize Broadcast' to generate podcast transcripts!"
          )}
        </div>
      )}
    </div>
  );
}
