import React, { useState, useEffect, useRef } from "react";
import {
  Video,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  ArrowRight,
  ChevronRight,
  Download,
  Volume2,
  Film,
  Maximize2,
} from "lucide-react";

interface StoryboardScene {
  timeStart: number;
  timeEnd: number;
  title: string;
  visualDescription: string;
  narrationText: string;
  bgGradient: string;
}

interface VideoGeneratorProps {
  initialTopic?: string;
  onAddedToChat?: (md: string) => void;
}

export default function VideoGenerator({ initialTopic = "Quantum physics", onAddedToChat }: VideoGeneratorProps) {
  const [topic, setTopic] = useState(initialTopic);
  const [loading, setLoading] = useState(false);
  const [currentSceneIndex, setCurrentSceneIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0); // in seconds
  const [videoDuration, setVideoDuration] = useState(25); // total seconds
  const [storyboard, setStoryboard] = useState<StoryboardScene[] | null>(null);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Default Storyboard Generation fallback
  const getFallbackStoryboard = (targetTopic: string): StoryboardScene[] => [
    {
      timeStart: 0,
      timeEnd: 6,
      title: "Introduction to " + targetTopic,
      visualDescription: "A glorious panning vector particles constellation displaying critical core formulas.",
      narrationText: `Welcome to this accelerated course overview. Today we de-construct the primary tenets of ${targetTopic}, breaking down atomic boundaries and explaining standard mechanical foundations.`,
      bgGradient: "from-[#5A5A40] to-[#B5838D]",
    },
    {
      timeStart: 6,
      timeEnd: 15,
      title: "Core Mechanics and Paradigms",
      visualDescription: "A gorgeous multi-dimensional grid showing wave superposition patterns overlaying coordinates.",
      narrationText: "Focusing heavily on wave dualities and the Heisenberg potential limits, we map out how energy waves propagate and tunnel past classically impossible bounds. Notice the state correlations across distances.",
      bgGradient: "from-[#B5838D] to-[#E8E8E0]",
    },
    {
      timeStart: 15,
      timeEnd: 25,
      title: "Practical Modern Applications",
      visualDescription: "High-contrast bento graph indicating silicon semiconductor limit channels as vectors surge.",
      narrationText: "In modern technology, these specific quantum phenomena enable the high-speed silicon transistor channels in your microprocessors. Mastering these principles opens gates to supercomputing.",
      bgGradient: "from-[#4E4E37] to-[#8C6D73]",
    },
  ];

  const handleGenerateVideo = async () => {
    if (!topic.trim()) return;
    setLoading(true);
    setIsPlaying(false);
    setCurrentTime(0);
    setCurrentSceneIndex(0);

    try {
      const response = await fetch("/api/generate-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, type: "Storyboard" }),
      });
      const res = await response.json();
      
      // We parse the generated notes to make a custom 3-scene storyboard
      const desc = res.data?.description || `An amazing educational guide covering ${topic}.`;
      const title = res.data?.title || `${topic} Explained`;
      
      const scenes: StoryboardScene[] = [
        {
          timeStart: 0,
          timeEnd: 8,
          title: "Scene 1: " + title,
          visualDescription: `Cinematic vector flow mapping. Subtitle displays: Overview of the core structures of ${topic}.`,
          narrationText: `Let us launch into the study of ${topic}. ${desc}. We will dismantle these complex terms piece-by-piece to empower your academic scorecards.`,
          bgGradient: "from-[#5A5A40] to-[#B5838D]",
        },
        {
          timeStart: 8,
          timeEnd: 17,
          title: "Scene 2: Core Insights",
          visualDescription: "A stunning animated radial diagram highlighting the primary concepts and formulas.",
          narrationText: "Analyzing standard educational datasets, we observe significant interactions and structural rules. Note how these terms influence our current practical models and labs.",
          bgGradient: "from-[#B5838D] to-[#FAF9F6]",
        },
        {
          timeStart: 17,
          timeEnd: 25,
          title: "Scene 3: Future Bounds",
          visualDescription: "High-contrast clean summary slide with interactive bullet logs fading on screen.",
          narrationText: "To finalize, review these core formulas prior to testing. Re-tracking historical notes remains the premium method to achieve study mastery under elite presets.",
          bgGradient: "from-[#4E4E37] to-[#5A5A40]",
        },
      ];
      setStoryboard(scenes);
    } catch (err) {
      console.error(err);
      setStoryboard(getFallbackStoryboard(topic));
    } finally {
      setLoading(false);
    }
  };

  // Video Playing simulator ticker hook
  useEffect(() => {
    if (isPlaying && storyboard) {
      timerRef.current = setInterval(() => {
        setCurrentTime((prev) => {
          const next = prev + 1;
          if (next >= videoDuration) {
            setIsPlaying(false);
            if (timerRef.current) clearInterval(timerRef.current);
            return videoDuration;
          }
          
          // Re-sync correct scene index
          const sIndex = storyboard.findIndex(s => next >= s.timeStart && next < s.timeEnd);
          if (sIndex !== -1) {
            setCurrentSceneIndex(sIndex);
          }
          return next;
        });
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, storyboard, videoDuration]);

  const handlePlayPause = () => {
    if (currentTime >= videoDuration) {
      setCurrentTime(0);
      setCurrentSceneIndex(0);
    }
    setIsPlaying(!isPlaying);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentTime(0);
    setCurrentSceneIndex(0);
  };

  const currentScene = storyboard ? storyboard[currentSceneIndex] : null;

  const handleExportStoryboard = () => {
    if (!storyboard || !onAddedToChat) return;
    let md = `### 🎬 AI Generated Video Storyboard\n*Topic: **${topic}***\n\n`;
    storyboard.forEach((scene, i) => {
      md += `#### Scene ${i+1}: ${scene.title} (${scene.timeStart}s - ${scene.timeEnd}s)\n`;
      md += `* **Visual Backdrop:** ${scene.visualDescription}\n`;
      md += `* **Voice narration script:** "${scene.narrationText}"\n\n`;
    });
    md += `*Use this generated script for recording presentation assets!*`;
    onAddedToChat(md);
  };

  return (
    <div className="bg-white border-2 border-[#5A5A40]/15 p-6 rounded-[32px] shadow-sm font-sans" id="video-creation-module">
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 border-b border-black/10 pb-5">
        <div>
          <span className="text-xs font-mono text-[#5A5A40] font-semibold tracking-wider uppercase flex items-center gap-1.5">
            <Film className="w-3.5 h-3.5 text-[#B5838D]" />
            AI Video Generation Suite
          </span>
          <h2 className="text-xl font-serif italic text-[#5A5A40] font-bold mt-1">Video Storyboard Creator</h2>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Describe your video topic..."
            className="bg-[#FAF9F6] text-sm text-black px-4 py-2 rounded-xl border border-black/10 focus:outline-none focus:border-[#5A5A40] w-full sm:w-48 md:w-60"
            disabled={loading}
          />
          <button
            onClick={handleGenerateVideo}
            className="px-4 py-2 bg-[#5A5A40] hover:bg-[#4E4E37] text-white font-semibold text-xs rounded-xl flex items-center gap-1.5 shrink-0 transition shadow-sm cursor-pointer"
            disabled={loading}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Create Storyboard
          </button>
        </div>
      </div>

      {storyboard && currentScene ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Simulated Video Player Viewport (Left column) */}
          <div className="lg:col-span-7 flex flex-col space-y-3">
            <span className="text-xs font-mono text-black/50 uppercase font-bold tracking-wider">Simulated Video Player</span>
            <div 
              className={`relative aspect-video w-full rounded-2xl bg-gradient-to-br ${currentScene.bgGradient} flex flex-col justify-between p-5 border-2 border-[#5A5A40]/25 shadow-md overflow-hidden transition-all duration-1000`}
            >
              {/* Top Watermark Grid */}
              <div className="flex items-center justify-between z-10">
                <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-white bg-black/30 px-2 py-0.5 rounded backdrop-blur-xs">
                  🎬 AI Render Preview
                </span>
                <span className="text-[10px] font-mono text-white/80 bg-[#5A5A40]/40 px-2 rounded-md">
                  {currentTime}s / {videoDuration}s
                </span>
              </div>

              {/* Central Visual Art Overlay Description */}
              <div className="flex flex-col items-center justify-center text-center px-4 space-y-2 z-10 flex-1 my-auto">
                <h4 className="text-lg font-serif italic text-white font-bold leading-tight drop-shadow-md animate-pulse">
                  {currentScene.title}
                </h4>
                <p className="text-[11px] text-[#FAF9F6]/90 bg-black/20 p-2.5 rounded-xl border border-white/10 font-sans max-w-sm drop-shadow-sm">
                  💡 [Scene Visuals: {currentScene.visualDescription}]
                </p>
              </div>

              {/* Subtitles Overlay Panel */}
              <div className="bg-black/60 rounded-xl p-3 border border-white/10 backdrop-blur-xs text-center z-10">
                <p className="text-white text-xs leading-relaxed font-sans font-medium">
                  "{currentScene.narrationText}"
                </p>
              </div>

              {/* Ambient scanlines */}
              <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90.1deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] pointer-events-none" />
            </div>

            {/* Video Controls bar */}
            <div className="flex items-center justify-between bg-[#FAF9F6] p-3 rounded-xl border border-black/10 gap-4">
              <div className="flex items-center gap-2">
                <button
                  onClick={handlePlayPause}
                  className="w-9 h-9 rounded-full bg-[#5A5A40] hover:bg-[#4E4E37] text-white flex items-center justify-center transition shadow-xs cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white ml-0.5" />}
                </button>
                <button
                  onClick={handleReset}
                  className="p-1.5 hover:bg-black/5 text-black/60 rounded-lg transition"
                  title="Reset video"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>

              {/* Timeline seek progress bar */}
              <div className="flex-1 flex items-center gap-2">
                <span className="text-[10px] font-mono text-black/50">0:00</span>
                <div className="flex-1 h-2.5 bg-black/10 rounded-full relative overflow-hidden">
                  <div 
                    className="absolute top-0 bottom-0 left-0 bg-[#5A5A40] transition-all duration-1000"
                    style={{ width: `${(currentTime / videoDuration) * 100}%` }}
                  />
                </div>
                <span className="text-[10px] font-mono text-black/50">0:25</span>
              </div>

              <div className="flex items-center gap-1">
                <button className="p-1.5 hover:bg-black/5 rounded-lg text-black/60">
                  <Volume2 className="w-4 h-4" />
                </button>
                <button className="p-1.5 hover:bg-black/5 rounded-lg text-black/60">
                  <Maximize2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Storyboard script outline list (Right column) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-black/50 uppercase font-bold tracking-wider">Storyboard Timeline</span>
              <button
                onClick={handleExportStoryboard}
                className="text-[11px] font-semibold text-[#5A5A40] hover:text-[#4E4E37] flex items-center gap-1"
              >
                <Download className="w-3.5 h-3.5" />
                Export Script
              </button>
            </div>

            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {storyboard.map((scene, i) => (
                <div
                  key={i}
                  onClick={() => {
                    setCurrentSceneIndex(i);
                    setCurrentTime(scene.timeStart);
                  }}
                  className={`p-4 rounded-2xl border-2 cursor-pointer transition flex gap-3.5 ${
                    currentSceneIndex === i
                      ? "bg-[#5A5A40]/5 border-[#5A5A40]"
                      : "bg-[#FAF9F6]/50 border-black/5 hover:border-black/15"
                  }`}
                >
                  <div className="w-8 h-8 rounded-lg bg-[#5A5A40] text-white flex items-center justify-center text-xs font-bold leading-none shrink-0 shadow-xs">
                    S{i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h5 className="text-xs font-bold text-black truncate">{scene.title}</h5>
                      <span className="text-[10px] font-mono text-black/40">
                        {scene.timeStart}s - {scene.timeEnd}s
                      </span>
                    </div>
                    <p className="text-[11px] text-black/65 font-medium mt-1 uppercase tracking-wide">
                      🎬 {scene.visualDescription}
                    </p>
                    <p className="text-xs text-black/80 font-sans mt-1.5 line-clamp-2">
                      🎙️ "{scene.narrationText}"
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 bg-[#FAF9F6] border border-black/10 rounded-2xl text-xs text-black/60 leading-relaxed font-sans mt-2 shadow-xs">
              🎖️ <strong>Expert Instructor Tip:</strong> Click different scene blocks to jump directly to that scene timeline. Export script files to generate professional PowerPoint narrations.
            </div>
          </div>
        </div>
      ) : (
        <div className="py-12 text-center text-black/40 text-sm font-mono leading-relaxed p-4 bg-[#FAF9F6] border border-black/5 rounded-[24px]">
          {loading ? (
            <div className="flex flex-col items-center gap-2">
              <Sparkles className="w-10 h-10 text-[#5A5A40] animate-spin" />
              <span>Analyzing curriculum & generating customized video storyboard blocks...</span>
            </div>
          ) : (
            "Provide video topic values and click 'Create Storyboard' to model cinematic learning files!"
          )}
        </div>
      )}
    </div>
  );
}
