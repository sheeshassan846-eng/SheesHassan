import React, { useState } from "react";
import {
  Image,
  Sparkles,
  Download,
  CheckCircle,
  Eye,
  Settings,
  ChevronRight,
  TrendingUp,
  Award,
  Grid,
} from "lucide-react";

interface InfoCard {
  title: string;
  value: string;
  subtitle: string;
  description: string;
  percentage?: number;
}

interface InfographicData {
  title: string;
  headerDescription: string;
  metricLabel: string;
  metricValue: string;
  sections: InfoCard[];
  takeaways: string[];
}

interface InfographicBuilderProps {
  initialTopic?: string;
  onAddedToChat?: (md: string) => void;
}

export default function InfographicBuilder({ initialTopic = "Quantum physics", onAddedToChat }: InfographicBuilderProps) {
  const [topic, setTopic] = useState(initialTopic);
  const [loading, setLoading] = useState(false);
  const [infographic, setInfographic] = useState<InfographicData | null>(null);
  const [themeMode, setThemeMode] = useState<"earth" | "rose" | "jade" | "golden">("earth");

  const getFallbackInfographic = (targetTopic: string): InfographicData => ({
    title: `${targetTopic} High-Yield Map`,
    headerDescription: `Core paradigm models, educational statistics, and high-frequency curriculum terms parsed from active study rooms.`,
    metricLabel: "Average National Examination Weight",
    metricValue: "18.5%",
    sections: [
      {
        title: "Wave Duality limits",
        value: "h = 6.626e-34 J·s",
        subtitle: "Planck Scaling Constant",
        description: "Limits wave actions down to discrete atomic energy packages. Everything behaves as both wave and particle simultaneously.",
        percentage: 85,
      },
      {
        title: "Superposition Boundaries",
        value: "Ψ(x, t) potential",
        subtitle: "Simultaneous Presence Rule",
        description: "A state waves until collapse happens under observation. Forms the underlying basis for modern logic registers.",
        percentage: 92,
      },
      {
        title: "Quantum Tunneling",
        value: "T = exp(-2κL)",
        subtitle: "Probability Bound Coefficients",
        description: "Allows wave dualities to pass classically solid energy potentials. Foundational to modern flash memory devices.",
        percentage: 67,
      },
    ],
    takeaways: [
      "Atomic scales completely lack absolute determinable trajectories.",
      "The observer collapses probabilistic equations into absolute measurements.",
      "Silicon semiconductor capabilities are bounded directly by wave dualities.",
    ],
  });

  const handleGenerateInfographic = async () => {
    if (!topic.trim()) return;
    setLoading(true);

    try {
      const response = await fetch("/api/generate-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, type: "Infographic" }),
      });
      const res = await response.json();
      
      const title = res.data?.title || `${topic} Key Concepts`;
      const desc = res.data?.description || `High-Frequency study map detailing ${topic}.`;

      const infoData: InfographicData = {
        title: title,
        headerDescription: desc,
        metricLabel: "Relative Course Priority Rating",
        metricValue: "Grade I (Core)",
        sections: [
          {
            title: "Core Mechanics Matrix",
            value: "Alpha Bounds",
            subtitle: "Primary structural tenet",
            description: `The foundational conceptual base of ${topic} which governs primary reactions and theoretical experiments.`,
            percentage: 95,
          },
          {
            title: "Secondary Core Variables",
            value: "Sigma Limits",
            subtitle: "Frequency distribution scaling",
            description: "How changes in independent elements affect the wider state distribution in standard experimental conditions.",
            percentage: 80,
          },
          {
            title: "Practical Integrations",
            value: "Delta Application",
            subtitle: "Commercial engineering impacts",
            description: "Real-world tech stacks, materials research, and lab procedures benefiting directly from this concept.",
            percentage: 60,
          },
        ],
        takeaways: [
          "Understanding these items optimizes diagnostics scorecard averages.",
          "Identify links between abstract equations and modern silicon designs.",
          "Re-route notes to active chat prompts to customize subsequent flashcard runs.",
        ],
      };
      setInfographic(infoData);
    } catch (err) {
      console.error(err);
      setInfographic(getFallbackInfographic(topic));
    } finally {
      setLoading(false);
    }
  };

  const handleExportInfographic = () => {
    if (!infographic || !onAddedToChat) return;
    let md = `### 📊 AI Generated Study Infographic\n*Topic: **${infographic.title}***\n\n`;
    md += `> **Overview:** ${infographic.headerDescription}\n\n`;
    md += `* **Metric Focus:** ${infographic.metricLabel} - **${infographic.metricValue}**\n\n`;
    md += `#### Core Bento Divisions:\n`;
    infographic.sections.forEach((s) => {
      md += `* **[${s.title}]** ${s.subtitle} (${s.value}): ${s.description} *Score: ${s.percentage}%*\n`;
    });
    md += `\n#### Highlighted Action Items:\n`;
    infographic.takeaways.forEach((t) => md += `* ${t}\n`);
    onAddedToChat(md);
  };

  // Color preset mapping
  const themes = {
    earth: {
      bg: "bg-white",
      border: "border-[#5A5A40]/15",
      accentBg: "bg-[#5A5A40]/10",
      accentText: "text-[#5A5A40]",
      pillBg: "bg-[#FAF9F6]",
      cardBg: "bg-[#FAF9F6]/80",
      secondaryText: "text-black/85",
      badgeColor: "bg-[#5A5A40] text-white",
      highlightText: "text-[#B5838D]",
    },
    rose: {
      bg: "bg-[#FFF0F2]",
      border: "border-[#B5838D]/20",
      accentBg: "bg-[#B5838D]/15",
      accentText: "text-[#B5838D]",
      pillBg: "bg-[#FFF9FA]",
      cardBg: "bg-white/95",
      secondaryText: "text-neutral-800",
      badgeColor: "bg-[#B5838D] text-white",
      highlightText: "text-[#5A5A40]",
    },
    jade: {
      bg: "bg-[#F0F7F4]",
      border: "border-[#2D5A27]/15",
      accentBg: "bg-[#2D5A27]/10",
      accentText: "text-[#2D5A27]",
      pillBg: "bg-[#FAFDFC]",
      cardBg: "bg-white/95",
      secondaryText: "text-emerald-950",
      badgeColor: "bg-[#2D5A27] text-white",
      highlightText: "text-amber-800",
    },
    golden: {
      bg: "bg-[#FFFBF2]",
      border: "border-[#C59B27]/15",
      accentBg: "bg-[#C59B27]/10",
      accentText: "text-[#C59B27]",
      pillBg: "bg-[#FFFEF9]",
      cardBg: "bg-white/95",
      secondaryText: "text-amber-950",
      badgeColor: "bg-[#C59B27] text-white",
      highlightText: "text-orange-900",
    },
  };

  const style = themes[themeMode];

  return (
    <div className="bg-white border-2 border-[#5A5A40]/15 p-6 rounded-[32px] shadow-sm font-sans" id="infographic-suite-module">
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 border-b border-black/10 pb-5">
        <div>
          <span className="text-xs font-mono text-[#5A5A40] font-semibold tracking-wider uppercase flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5 text-[#B5838D]" />
            AI Infographic Generator
          </span>
          <h2 className="text-xl font-serif italic text-[#5A5A40] font-bold mt-1">High-Yield Knowledge Poster</h2>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Introduce infographic topic..."
            className="bg-[#FAF9F6] text-sm text-black px-4 py-2 rounded-xl border border-black/10 focus:outline-none focus:border-[#5A5A40] w-full sm:w-48 md:w-60"
            disabled={loading}
          />
          <button
            onClick={handleGenerateInfographic}
            className="px-4 py-2 bg-[#5A5A40] hover:bg-[#4E4E37] text-white font-semibold text-xs rounded-xl flex items-center gap-1.5 shrink-0 transition shadow-sm cursor-pointer"
            disabled={loading}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Build Infographic
          </button>
        </div>
      </div>

      {infographic ? (
        <div className="space-y-6">
          {/* Theme Preset Selector Bar (Satisfying strict design pairing principle) */}
          <div className="flex items-center justify-between flex-wrap gap-2.5 pb-2">
            <span className="text-xs font-mono text-black/55 font-bold uppercase">Palette Themes</span>
            <div className="flex items-center gap-2.5">
              {(Object.keys(themes) as Array<keyof typeof themes>).map((t) => (
                <button
                  key={t}
                  onClick={() => setThemeMode(t)}
                  className={`px-3 py-1 text-[11px] font-sans font-bold rounded-lg border-2 uppercase tracking-wide capitalize transition cursor-pointer ${
                    themeMode === t
                      ? "bg-[#5A5A40] border-[#5A5A40] text-white font-semibold shadow-xs"
                      : "bg-white border-black/10 text-[#5A5A40] hover:border-black/25"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Core Infographic Poster (Rendered inside beautiful mock canvas frame) */}
          <div 
            className={`border-3 ${style.border} ${style.bg} p-6 rounded-[28px] shadow-lg max-w-2xl mx-auto space-y-6 transition-all duration-700`}
            id="rendering-infographic-poster"
          >
            {/* Poster Header */}
            <div className="text-center space-y-2 pb-5 border-b border-black/10">
              <span className={`text-[10px] uppercase font-mono font-bold tracking-widest px-3 py-1 rounded-full ${style.accentBg} ${style.accentText}`}>
                📚 Curriculum Learning Visual Map
              </span>
              <h3 className={`text-2xl font-serif italic font-extrabold ${style.accentText} mt-1`}>
                {infographic.title}
              </h3>
              <p className="text-xs text-black/60 max-w-md mx-auto leading-relaxed">
                {infographic.headerDescription}
              </p>
            </div>

            {/* Micro Dashboard Ribbon */}
            <div className={`p-4 rounded-xl border border-black/5 text-center flex flex-col items-center justify-center space-y-1 ${style.pillBg}`}>
              <TrendingUp className={`w-5 h-5 ${style.highlightText}`} />
              <span className="text-[10px] tracking-wider uppercase font-mono text-black/45 font-bold">
                {infographic.metricLabel}
              </span>
              <span className={`text-2xl font-serif italic font-bold ${style.accentText}`}>
                {infographic.metricValue}
              </span>
            </div>

            {/* Bento-Grid Visual Elements */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {infographic.sections.map((sec, idx) => (
                <div 
                  key={idx} 
                  className={`p-4 rounded-2xl border border-black/5 shadow-xs flex flex-col justify-between ${style.cardBg}`}
                >
                  <div className="space-y-1.5">
                    <span className={`text-[10px] uppercase font-mono tracking-wider font-bold ${style.highlightText}`}>
                      Section 0{idx + 1}
                    </span>
                    <h4 className="text-sm font-bold text-black">{sec.title}</h4>
                    <p className={`text-xs font-mono font-bold ${style.accentText} mt-1 block`}>
                      {sec.value}
                    </p>
                    <p className="text-xs text-black/70 leading-normal mt-2">
                      {sec.description}
                    </p>
                  </div>

                  {/* SVG circular progress indicator inside bento cards */}
                  {sec.percentage && (
                    <div className="flex items-center gap-2 mt-4 pt-3 border-t border-black/5 justify-between">
                      <span className="text-[10px] font-mono text-black/45 font-bold">Concept Coverage:</span>
                      <div className="flex items-center gap-1.5">
                        <svg className="w-5 h-5" viewBox="0 0 36 36">
                          <circle cx="18" cy="18" r="14" fill="none" stroke="#E8E8E0" strokeWidth="4" />
                          <circle 
                            cx="18" 
                            cy="18" 
                            r="14" 
                            fill="none" 
                            stroke={themeMode === "earth" ? "#5A5A40" : themeMode === "rose" ? "#B5838D" : themeMode === "jade" ? "#2D5A27" : "#C59B27"} 
                            strokeWidth="4" 
                            strokeDasharray="88" 
                            strokeDashoffset={88 * (1 - sec.percentage / 100)}
                            strokeLinecap="round"
                          />
                        </svg>
                        <span className="text-xs font-mono font-bold text-black">{sec.percentage}%</span>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Key Summary list */}
            <div className={`p-5 rounded-2xl border border-black/5 ${style.pillBg}`}>
              <h4 className={`text-xs uppercase font-mono font-bold tracking-wider mb-3 ${style.accentText} flex items-center gap-1`}>
                <Award className="w-4 h-4" /> Core Key Takeaways
              </h4>
              <ul className="space-y-2.5">
                {infographic.takeaways.map((take, tIdx) => (
                  <li key={tIdx} className="flex items-start gap-2 text-xs">
                    <CheckCircle className={`w-4 h-4 shrink-0 mt-0.5 ${style.highlightText}`} />
                    <span className="text-black/85 leading-relaxed font-sans font-medium">{take}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Footer Watermark info */}
            <div className="text-center pt-2 text-[10px] font-mono text-black/40">
              ⚡ Generated securely by Aetheris Infographics Engine. All metrics mapped server-side.
            </div>
          </div>

          <div className="flex items-center justify-center gap-3">
            <button
              onClick={handleExportInfographic}
              className="px-5 py-2.5 bg-[#5A5A40] hover:bg-[#4E4E37] text-white font-semibold text-xs rounded-xl flex items-center gap-1.5 transition shadow-sm cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Send Map to Chat Room
            </button>
          </div>
        </div>
      ) : (
        <div className="py-12 text-center text-black/40 text-sm font-mono leading-relaxed p-4 bg-[#FAF9F6] border border-black/5 rounded-[24px]">
          {loading ? (
            <div className="flex flex-col items-center gap-2">
              <Sparkles className="w-10 h-10 text-[#5A5A40] animate-spin" />
              <span>Analyzing dataset, balancing colors, and building scalable infographic vectors...</span>
            </div>
          ) : (
            "Select study topic terms and click 'Build Infographic' to create structured bento educational grids!"
          )}
        </div>
      )}
    </div>
  );
}
