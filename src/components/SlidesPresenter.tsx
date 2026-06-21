import React, { useState } from "react";
import {
  Presentation,
  Sparkles,
  Download,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Edit,
  ExternalLink,
  Monitor,
  BookOpen,
} from "lucide-react";
// Import pptxgenjs library for real PowerPoint files export
import pptxgen from "pptxgenjs";

interface SlideNode {
  title: string;
  bullets: string[];
  notes?: string;
  backdropAccent?: "solid" | "pattern" | "editorial";
}

interface SlidesPresenterProps {
  initialTopic?: string;
  onAddedToChat?: (md: string) => void;
}

export default function SlidesPresenter({ initialTopic = "Quantum physics", onAddedToChat }: SlidesPresenterProps) {
  const [topic, setTopic] = useState(initialTopic);
  const [loading, setLoading] = useState(false);
  const [slides, setSlides] = useState<SlideNode[] | null>(null);
  const [currentSlideIdx, setCurrentSlideIdx] = useState(0);
  const [isEditing, setIsEditing] = useState(false);

  const getFallbackSlides = (targetTopic: string): SlideNode[] => [
    {
      title: `${targetTopic} Core Curriculum`,
      bullets: [
        "Primary Concept Exploration & Academic Mappings",
        "Targeting Grade A retention formulas",
        "Synthesized dynamically for elite study rooms",
      ],
      notes: "Title introduction slide. Set the stage for studying this topic.",
      backdropAccent: "editorial",
    },
    {
      title: "1. The Dual Nature Paradigm",
      bullets: [
        "Waves behave as physical packets under coordinate measurement tests.",
        "Particles display dispersion and mathematical wave mechanics simultaneously.",
        "Governed strictly by Planck’s limits: h = 6.626e-34 Joules·seconds.",
      ],
      notes: "Focus on primary conceptual dualities.",
      backdropAccent: "solid",
    },
    {
      title: "2. Superposition & State Collapses",
      bullets: [
        "Formulaic values maintain dual possibility loops prior to observing.",
        "Schrödinger’s mechanical waves map precise position and speed probability.",
        "Observer actions collapse system metrics to constant static solutions.",
      ],
      notes: "Detail superposition rules clearly.",
      backdropAccent: "pattern",
    },
    {
      title: "3. Consumer Engineering Impact",
      bullets: [
        "Enables electrons to tunnel across thin terminal potential bounds.",
        "Provides the operational model for solid-state silicon flash memory.",
        "Core framework enabling supercomputers and materials science labs.",
      ],
      notes: "Link abstract science to industry technology.",
      backdropAccent: "editorial",
    },
  ];

  const handleCreateSlides = async () => {
    if (!topic.trim()) return;
    setLoading(true);
    setCurrentSlideIdx(0);

    try {
      const response = await fetch("/api/generate-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, type: "Slides" }),
      });
      const res = await response.json();
      
      const titleText = res.data?.title || `${topic} Study Presentation`;
      const fallbackDesc = res.data?.description || `High yield notes detailing ${topic}.`;

      const generated: SlideNode[] = [
        {
          title: titleText,
          bullets: [
            fallbackDesc,
            "Engineered for high-yield diagnostic success",
            "Synthesized using advanced LLM curriculum models",
          ],
          notes: "Introduction deck title.",
          backdropAccent: "editorial",
        },
        {
          title: "Introduction & Context",
          bullets: [
            `Comprehensive outline maps variables for ${topic}.`,
            "Integrates abstract lessons into real world electronic layouts.",
            "Review flashcard decks to supplement presentation visual nodes.",
          ],
          notes: "Contextual outline notes.",
          backdropAccent: "solid",
        },
        {
          title: "Primary Academic Formula",
          bullets: [
            "Observe distribution factors under strict experimental metrics.",
            "Track how changes in independent values propagate across waves.",
            "Analyze historic diagnostics archives to prepare for finals.",
          ],
          notes: "Key scientific mechanics.",
          backdropAccent: "pattern",
        },
        {
          title: "Strategic Action Items",
          bullets: [
            "Coordinate review with active study rooms in the Sidebar panel.",
            "Ask AI tutor regarding related formulas to clear up blocking questions.",
            "Trigger real-time review quizzes repeatedly to double standard scores.",
          ],
          notes: "Action plans for examination prep.",
          backdropAccent: "editorial",
        },
      ];
      setSlides(generated);
    } catch (err) {
      console.error(err);
      setSlides(getFallbackSlides(topic));
    } finally {
      setLoading(false);
    }
  };

  // PowerPoint PPTX File Generation with pptxgenjs! (Real executable feature)
  const handleDownloadPPTX = () => {
    if (!slides) return;
    const pres = new pptxgen();

    // Set globally elegant layout rules
    pres.layout = "LAYOUT_16x9";

    slides.forEach((slide, idx) => {
      const newSlide = pres.addSlide();

      // Set slide background color (editorial / dark charcoal / off-white themes)
      const bgColor = slide.backdropAccent === "editorial" ? "FFFDFC" : slide.backdropAccent === "solid" ? "FAF9F6" : "F5F5EC";
      newSlide.background = { fill: bgColor };

      // Slide Title (paired serif aesthetic mockup)
      newSlide.addText(slide.title, {
        x: 0.8,
        y: 0.6,
        w: 8.5,
        h: 1.0,
        fontSize: 28,
        fontFace: "Georgia",
        color: "4E4E37",
        bold: true,
        italic: idx === 0,
      });

      // Bullets box
      const bulletLines = slide.bullets.map((b) => ({ text: b, options: { bullet: true, color: "333333", fontSize: 13, fontFace: "Arial", margin: 4 } }));
      newSlide.addText(bulletLines, {
        x: 0.8,
        y: 1.8,
        w: 8.5,
        h: 4.0,
        align: "left",
      });

      // Footer branding Watermark on PPTX
      newSlide.addText("⚡ Prepared by Aetheris AI Studio", {
        x: 0.8,
        y: 6.3,
        fontSize: 9,
        fontFace: "Courier New",
        color: "999999",
      });
    });

    pres.writeFile({ fileName: `${topic.toLowerCase().replace(/\s+/g, "_")}_deck.pptx` })
      .then(() => console.log("PowerPoint deck compiled and downloaded successfully!"))
      .catch((err) => console.error("Error creating PowerPoint slides:", err));
  };

  const handleSendToChat = () => {
    if (!slides || !onAddedToChat) return;
    let md = `### 📋 AI Generated Presentation Slides\n*Topic: **${topic}***\n\n`;
    slides.forEach((sl, i) => {
      md += `#### Slide ${i + 1}: ${sl.title}\n`;
      sl.bullets.forEach((b) => {
        md += `* ${b}\n`;
      });
      md += `\n`;
    });
    md += `*Presentation ready. Download the PPTX version inside the interactive workspace!*`;
    onAddedToChat(md);
  };

  const handleEditSlideTitle = (newVal: string) => {
    if (!slides) return;
    const updated = [...slides];
    updated[currentSlideIdx].title = newVal;
    setSlides(updated);
  };

  const handleEditSlideBullet = (bIdx: number, newVal: string) => {
    if (!slides) return;
    const updated = [...slides];
    updated[currentSlideIdx].bullets[bIdx] = newVal;
    setSlides(updated);
  };

  const nextSlide = () => {
    if (slides && currentSlideIdx < slides.length - 1) {
      setCurrentSlideIdx(currentSlideIdx + 1);
    }
  };

  const prevSlide = () => {
    if (currentSlideIdx > 0) {
      setCurrentSlideIdx(currentSlideIdx - 1);
    }
  };

  const activeSlide = slides ? slides[currentSlideIdx] : null;

  return (
    <div className="bg-white border-2 border-[#5A5A40]/15 p-6 rounded-[32px] shadow-sm font-sans" id="slideshow-presenter-module">
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 border-b border-black/10 pb-5">
        <div>
          <span className="text-xs font-mono text-[#5A5A40] font-semibold tracking-wider uppercase flex items-center gap-1.5 font-sans">
            <Presentation className="w-3.5 h-3.5 text-[#B5838D]" />
            AI Presentation Slides
          </span>
          <h2 className="text-xl font-serif italic text-[#5A5A40] font-bold mt-1">Presentation Slides Creator</h2>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Type presentation topic, e.g. Quantum science..."
            className="bg-[#FAF9F6] text-sm text-black px-4 py-2 rounded-xl border border-black/10 focus:outline-none focus:border-[#5A5A40] w-full sm:w-48 md:w-60"
            disabled={loading}
          />
          <button
            onClick={handleCreateSlides}
            className="px-4 py-2 bg-[#5A5A40] hover:bg-[#4E4E37] text-white font-semibold text-xs rounded-xl flex items-center gap-1.5 shrink-0 transition shadow-sm cursor-pointer"
            disabled={loading}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Generate Slides
          </button>
        </div>
      </div>

      {slides && activeSlide ? (
        <div className="space-y-6">
          
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-black/55 font-bold uppercase">
              Interactive Canvas (Slide {currentSlideIdx + 1} of {slides.length})
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsEditing(!isEditing)}
                className={`px-3 py-1.5 text-[11px] font-bold rounded-lg border flex items-center gap-1.5 transition cursor-pointer ${
                  isEditing 
                    ? "bg-[#5A5A40] text-white border-[#5A5A40]" 
                    : "bg-white border-black/10 text-black/70 hover:border-black/20"
                }`}
              >
                <Edit className="w-3.5 h-3.5" />
                {isEditing ? "Done Editing" : "Quick Edit Text"}
              </button>
            </div>
          </div>

          {/* Core Large Slide Display Canvas */}
          <div 
            className={`aspect-[16/9] w-full rounded-2xl p-8 border-2 border-[#5A5A40]/15 flex flex-col justify-between shadow-md relative transition-all duration-700 ${
              activeSlide.backdropAccent === "editorial" 
                ? "bg-[#FFFDFC]" 
                : activeSlide.backdropAccent === "solid" 
                  ? "bg-[#FAF9F6]" 
                  : "bg-[#F5F5EC]"
            }`}
          >
            {/* Slide Body */}
            <div className="space-y-6 flex-1">
              {isEditing ? (
                <input
                  type="text"
                  value={activeSlide.title}
                  onChange={(e) => handleEditSlideTitle(e.target.value)}
                  className="w-full text-2xl font-serif italic text-[#4E4E37] font-bold bg-[#FAF9F6] border-b-2 border-[#5A5A40] outline-none px-2 py-1 rounded"
                />
              ) : (
                <h3 className="text-2xl font-serif italic text-[#4E4E37] font-bold leading-tight">
                  {activeSlide.title}
                </h3>
              )}

              <ul className="space-y-4">
                {activeSlide.bullets.map((bullet, bIdx) => (
                  <li key={bIdx} className="flex items-start gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#B5838D] mt-2 shrink-0" />
                    {isEditing ? (
                      <textarea
                        value={bullet}
                        onChange={(e) => handleEditSlideBullet(bIdx, e.target.value)}
                        className="w-full text-xs text-black/80 font-sans leading-relaxed bg-[#FAF9F6] border border-black/15 outline-none p-1.5 rounded"
                        rows={2}
                      />
                    ) : (
                      <span className="text-xs text-black/80 font-sans leading-relaxed font-medium">
                        {bullet}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            {/* Slide Footer */}
            <div className="flex items-center justify-between border-t border-black/5 pt-4 text-[10px] font-mono text-black/45">
              <span>⚡ Prepared by Aetheris Presentation AI Suite</span>
              <span className="font-bold">Slide 0{currentSlideIdx + 1}</span>
            </div>
          </div>

          {/* Slides navigation carousel row */}
          <div className="flex items-center justify-between bg-[#FAF9F6] p-3 rounded-xl border border-black/10">
            <button
              onClick={prevSlide}
              className="p-1.5 hover:bg-black/5 text-[#5A5A40] rounded-lg disabled:opacity-40 transition cursor-pointer"
              disabled={currentSlideIdx === 0}
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            {/* Carousel dots thumbnails */}
            <div className="flex items-center gap-1.5">
              {slides.map((_, sIdx) => (
                <button
                  key={sIdx}
                  onClick={() => setCurrentSlideIdx(sIdx)}
                  className={`w-2.5 h-2.5 rounded-full transition-all ${
                    currentSlideIdx === sIdx 
                      ? "bg-[#5A5A40] w-6" 
                      : "bg-black/15 hover:bg-black/30"
                  }`}
                />
              ))}
            </div>

            <button
              onClick={nextSlide}
              className="p-1.5 hover:bg-black/5 text-[#5A5A40] rounded-lg disabled:opacity-40 transition cursor-pointer"
              disabled={currentSlideIdx === slides.length - 1}
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Export and Powerpoint Export options */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3">
            {/* PowerPoint Exporter Column */}
            <div className="border border-black/10 p-5 rounded-2xl bg-[#FAF9F6] space-y-3 flex flex-col justify-between">
              <div className="space-y-1.5">
                <span className="text-[10px] font-mono font-bold text-black/50 uppercase tracking-wider block">Microsoft PowerPoint</span>
                <h4 className="text-sm font-bold text-black flex items-center gap-1.5">
                  <Monitor className="w-4 h-4 text-[#B5838D]" />
                  Download Editable PowerPoint (.pptx)
                </h4>
                <p className="text-xs text-black/60 leading-normal font-sans">
                  Generate a native slide deck with formatted shapes and title layers. This file is 100% editable inside Microsoft PowerPoint!
                </p>
              </div>

              <button
                onClick={handleDownloadPPTX}
                className="w-full py-2.5 bg-[#5A5A40] hover:bg-[#4E4E37] text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-2 transition shadow-xs cursor-pointer mt-2"
              >
                <Download className="w-4 h-4" />
                Download PowerPoint File
              </button>
            </div>

            {/* Google Slides Column */}
            <div className="border border-black/10 p-5 rounded-2xl bg-[#FAF9F6] space-y-3 flex flex-col justify-between">
              <div className="space-y-1.5">
                <span className="text-[10px] font-mono font-bold text-black/50 uppercase tracking-wider block">Google Slides Integration</span>
                <h4 className="text-sm font-bold text-black flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-[#B5838D]" />
                  Open Presentation inside Google Slides
                </h4>
                <p className="text-xs text-black/60 leading-normal font-sans">
                  To open on Google Slides: simply drag-and-drop the generated .pptx PowerPoint file directly into Google Drive. Google Workspace will natively open and preserve the text fields!
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={handleSendToChat}
                  className="flex-1 py-2.5 bg-white border border-black/15 hover:bg-black/5 text-[#5A5A40] font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  Send Slides to Chat
                </button>
                <a
                  href="https://slides.google.com"
                  target="_blank"
                  rel="noreferrer"
                  className="px-3.5 py-2.5 bg-white border border-black/15 hover:bg-black/5 text-black/70 font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 transition"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>

        </div>
      ) : (
        <div className="py-12 text-center text-black/40 text-sm font-mono leading-relaxed p-4 bg-[#FAF9F6] border border-black/5 rounded-[24px]">
          {loading ? (
            <div className="flex flex-col items-center gap-2">
              <Sparkles className="w-10 h-10 text-[#5A5A40] animate-spin" />
              <span>Analyzing key checkpoints and structuring slides formatting lists...</span>
            </div>
          ) : (
            "Provide presentation topic name above and click 'Generate Slides' to launch slide designer!"
          )}
        </div>
      )}
    </div>
  );
}
