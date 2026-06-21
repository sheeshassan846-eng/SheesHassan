import React, { useState } from "react";
import { Sparkles, FileText, CheckSquare, Layers, Network, ArrowRight } from "lucide-react";
import { NotesSummaryData } from "../types";

interface NotesSummarizerProps {
  onAddedToChat?: (text: string) => void;
}

export default function NotesSummarizer({ onAddedToChat }: NotesSummarizerProps) {
  const [notesText, setNotesText] = useState("");
  const [length, setLength] = useState<"Short" | "Medium" | "Full">("Medium");
  const [loading, setLoading] = useState(false);
  const [summaryData, setSummaryData] = useState<NotesSummaryData | null>({
    title: "Quantum Potential Barriers Curriculum",
    summary: "### ⚛️ Wave-Packet Propagation Boundaries\n\nQuantum mechanics outlines how matter acts as probability waveforms. When encountering solid barrier zones, classical particles with lower energy bounce away immediately. However, quantum waveforms exhibit potential tunnel penetrations.\n\n### 📉 Core Theoretical Takeaways\n1. Wave amplitude diminishes exponentially but remains non-zero.\n2. Tunnel probabilities scale directly with physical barrier density.",
    keyPoints: [
      "Subatomic matter is represented as probability density distributions rather than discrete classical space particles.",
      "Potential barrier limits represent zones where electrostatic force restricts physical motion limits.",
      "The Planck action scale Constant coordinates spatial vectors with energy frequency."
    ],
    actionItems: [
      "Evaluate wave transmission factors.",
      "Solve potential barrier boundary conditions.",
      "Complete the MCQ quiz evaluation."
    ],
    mindMapNodes: [
      { id: "1", label: "Quantum Well", description: "Borders where probability waves concentrate" },
      { id: "2", label: "Wave Packet", description: "Physical probability frequency grouping" },
      { id: "3", label: "Barrier Phasing", description: "Tunneling across classical physical walls" },
      { id: "4", label: "Planck's Constant", description: "Coordinates coordinates with wavelength frequency" },
    ]
  });

  const [activeNode, setActiveNode] = useState<string | null>("1");

  const handleSummarize = async () => {
    if (!notesText.trim() || notesText.length < 5) return;
    setLoading(true);

    try {
      const res = await fetch("/api/summarize-notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notesText, length }),
      });
      const resData = await res.json();
      if (resData.success && resData.data) {
        setSummaryData(resData.data);
        if (resData.data.mindMapNodes && resData.data.mindMapNodes.length > 0) {
          setActiveNode(resData.data.mindMapNodes[0].id);
        }
      }
    } catch (err) {
      console.error("Gemini summary failed, keeping mock baseline:", err);
    } finally {
      setLoading(false);
    }
  };

  const exportSummary = () => {
    if (!summaryData || !onAddedToChat) return;
    const md = `### 📝 Curated Coursework Summary: ${summaryData.title}\nI've generated a high-yield summary of my pasted coursework:\n\n${summaryData.summary}\n\n**Key Takeaways**:\n${summaryData.keyPoints.map(p => `* ${p}`).join("\n")}\n\nLet's review flashcards matching this curriculum!`;
    onAddedToChat(md);
  };

  return (
    <div className="bg-white border-2 border-[#5A5A40]/15 p-6 rounded-[32px] shadow-sm" id="notes-curation-module font-sans">
      {/* Intro Dashboard */}
      <div className="mb-6 border-b border-black/10 pb-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono text-[#5A5A40] font-semibold tracking-wider uppercase flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-[#5A5A40]" />
            AI High-Yield Notes Summarizer
          </span>
          <h2 className="text-xl font-serif italic text-[#5A5A40] font-bold mt-1">Coursework Analyzer Room</h2>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-[#FAF9F6] border border-black/10 p-0.5 rounded-full flex items-center">
            {["Short", "Medium", "Full"].map((len) => (
              <button
                key={len}
                onClick={() => setLength(len as any)}
                className={`text-[11px] font-mono font-semibold px-4 py-1.5 rounded-full transition ${
                  length === len ? "bg-[#5A5A40] text-white shadow-sm font-semibold" : "text-black/55 hover:text-black"
                }`}
                disabled={loading}
              >
                {len} Length
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Input box */}
        <div className="lg:col-span-5 flex flex-col h-full">
          <label className="text-xs font-mono text-black/50 block mb-2 font-semibold">PASTE NOTES / TEXT / CURRICULUM BELOW:</label>
          <textarea
            value={notesText}
            onChange={(e) => setNotesText(e.target.value)}
            placeholder="Pasted course notes, quantum formulas, class text transcripts, or bibliography list..."
            className="w-full flex-1 min-h-[160px] lg:min-h-[300px] p-4 bg-[#FAF9F6] border border-black/10 focus:border-[#5A5A40] rounded-2xl text-sm text-black focus:outline-none placeholder-black/30 font-sans resize-y scrollbar"
            disabled={loading}
          />
          <button
            onClick={handleSummarize}
            className="w-full py-3.5 mt-4 bg-[#5A5A40] hover:bg-[#4E4E37] text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-2 transition shadow-sm"
            disabled={loading}
          >
            <Sparkles className="w-4 h-4" />
            {loading ? "Processing Document..." : "De-construct Coursework & Build Nodes"}
          </button>
        </div>

        {/* Curation Display */}
        <div className="lg:col-span-7 space-y-6">
          {summaryData ? (
            <div className="space-y-6">
              {/* Markdown summary */}
              <div className="bg-[#FAF9F6] border border-black/10 p-5 rounded-[24px]">
                <h3 className="text-base font-serif italic text-[#5A5A40] font-bold mb-3 border-b border-black/10 pb-2.5">
                  📁 {summaryData.title}
                </h3>
                <div
                  className="markdown-body font-sans text-sm text-[#1A1A1A] leading-relaxed scrollbar max-h-[220px] overflow-y-auto pr-2"
                  dangerouslySetInnerHTML={{
                    __html: summaryData.summary
                      .replace(/### (.*)/g, '<h3 class="text-sm font-semibold font-serif text-[#5A5A40] mt-3 mb-1.5 italic">$1</h3>')
                      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                      .replace(/\n\* (.*)/g, '<li class="text-xs text-black/80 ml-4 py-0.5 font-sans">$1</li>')
                      .replace(/\n\d+\. (.*)/g, '<li class="text-xs text-black/80 ml-4 py-0.5 font-sans">$1</li>')
                      .replace(/\n\n/g, "<p class='mb-2'></p>")
                  }}
                />
              </div>

              {/* Bento panels */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Takeaways */}
                <div className="bg-[#FAF9F6] border border-black/10 p-4 rounded-[20px]">
                  <h4 className="text-xs font-mono font-bold text-[#B5838D] tracking-wider uppercase mb-3.5 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-[#B5838D]" /> Key Insights
                  </h4>
                  <ul className="space-y-2.5">
                    {summaryData.keyPoints.slice(0, 3).map((kp, idx) => (
                      <li key={idx} className="text-xs text-black/80 leading-relaxed pl-3 border-l-2 border-[#B5838D]/40 font-sans">
                        {kp}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Task Checklist */}
                <div className="bg-[#FAF9F6] border border-black/10 p-4 rounded-[20px]">
                  <h4 className="text-xs font-mono font-bold text-[#5A5A40] tracking-wider uppercase mb-3.5 flex items-center gap-1.5">
                    <CheckSquare className="w-3.5 h-3.5 text-[#5A5A40]" /> Review action checklist
                  </h4>
                  <ul className="space-y-2.5">
                    {summaryData.actionItems.slice(0, 3).map((item, idx) => (
                      <li key={idx} className="text-xs text-black/80 flex items-center gap-2 font-sans">
                        <div className="w-4 h-4 rounded border border-[#5A5A40]/30 bg-white flex items-center justify-center text-[10px] text-[#5A5A40] shrink-0 font-bold">
                          ✓
                        </div>
                        <span className="truncate">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Mind map nodes drawing */}
              {summaryData.mindMapNodes && summaryData.mindMapNodes.length > 0 && (
                <div className="bg-[#FAF9F6] border border-[#5A5A40]/15 p-5 rounded-[24px] relative overflow-hidden" id="mindmap-nodes-container">
                  <h4 className="text-xs font-mono font-bold text-[#5A5A40] tracking-wider uppercase mb-3 flex items-center gap-1.5">
                    <Network className="w-4 h-4 text-[#5A5A40]" />
                    Interactive Conceptual Mind-Map
                  </h4>
                  
                  {/* Nodes Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 my-4 relative z-10">
                    {summaryData.mindMapNodes.map((node) => (
                      <button
                        key={node.id}
                        onClick={() => setActiveNode(node.id)}
                        className={`p-3 rounded-xl border text-center transition ${
                          activeNode === node.id
                            ? "bg-[#5A5A40] text-white border-transparent shadow font-semibold"
                            : "bg-white text-black/60 border-black/10 hover:bg-[#FAF9F6]"
                        }`}
                      >
                        <span className="text-xs block truncate">{node.label}</span>
                      </button>
                    ))}
                  </div>

                  {/* Connected Detail panel */}
                  {activeNode && (
                    <div className="p-3 bg-white border border-black/10 rounded-xl text-left animate-fade-in">
                      <span className="text-[10px] font-mono text-[#B5838D] font-bold block mb-1">CONCEPTUAL BLOCK DETAILS</span>
                      <p className="text-xs text-black/80 font-sans leading-relaxed">
                        {summaryData.mindMapNodes.find(n => n.id === activeNode)?.description}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Chat action footer */}
              <div className="flex items-center justify-end">
                <button
                  onClick={exportSummary}
                  className="px-5 py-2.5 bg-[#FAF9F6] hover:bg-[#E8E8E0]/50 border border-black/10 text-black/80 hover:text-black text-xs font-semibold rounded-full flex items-center gap-1.5 transition duration-200 shadow-sm"
                  disabled={!onAddedToChat}
                >
                  Send Curation summary to Chat
                  <ArrowRight className="w-3.5 h-3.5 text-[#5A5A40]" />
                </button>
              </div>
            </div>
          ) : (
            <div className="p-12 text-center text-black/40 text-sm font-mono leading-relaxed border-2 border-dashed border-black/10 rounded-[24px] h-full flex flex-col justify-center">
              Write or paste curriculum coursework into the input on the left to trigger the AI summarize processor.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
