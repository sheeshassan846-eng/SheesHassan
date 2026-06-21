import React, { useState } from "react";
import { ArrowLeft, ArrowRight, Sparkles, RefreshCw, Eye, EyeOff, CheckCircle2, Bookmark, Flame } from "lucide-react";
import { Flashcard, FlashcardsData } from "../types";

interface FlashcardsViewProps {
  initialTopic: string;
  onAddedToChat?: (text: string) => void;
}

export default function FlashcardsView({ initialTopic, onAddedToChat }: FlashcardsViewProps) {
  const [topic, setTopic] = useState(initialTopic || "Quantum physics");
  const [deck, setDeck] = useState<FlashcardsData | null>({
    title: "Quantum Physics Baseline",
    cards: [
      {
        front: "What is Superposition?",
        back: "The quantum principle that a particle exists in all theoretical configurations simultaneously until an observer measures the system, collapsing it into a physical state.",
        hint: "Imagine a coin spinning until caught.",
        status: "unlearned"
      },
      {
        front: "Explain Quantum Entanglement.",
        back: "A state configuration where multiple particles link their quantum values instantaneously, meaning updates to one particle resolve state properties of another immediately across any lightyear distance.",
        hint: "Einstein called it: Spooky Action at a Distance.",
        status: "unlearned"
      },
      {
        front: "What is the Uncertainty Principle?",
        back: "Formulated by Werner Heisenberg, stating it is physically impossible to measure both the position and momentum of a subatomic particle with absolute accuracy simultaneously.",
        hint: "The tighter you grab it, the faster it flies.",
        status: "unlearned"
      },
      {
        front: "What is Tunneling?",
        back: "A quantum process where particles penetrate classically impassable potential barriers due to their wave packet probability characteristics.",
        hint: "Phasing through solid walls.",
        status: "unlearned"
      }
    ]
  });

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [loading, setLoading] = useState(false);

  const fetchNewDeck = async () => {
    if (!topic.trim()) return;
    setLoading(true);
    setCurrentIndex(0);
    setIsFlipped(false);
    setShowHint(false);

    try {
      const res = await fetch("/api/generate-flashcards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic }),
      });
      const resData = await res.json();
      if (resData.success && resData.data) {
        // Map cards to add initial status
        const cardWithStatus = resData.data.cards.map((c: any) => ({
          ...c,
          status: "unlearned"
        }));
        setDeck({
          title: resData.data.title || `${topic} Study Set`,
          cards: cardWithStatus
        });
      }
    } catch (err) {
      console.error("Gemini Flashcard fetching failed. Keeping prebuilt cards.", err);
    } finally {
      setLoading(false);
    }
  };

  const setCardStatus = (status: "easy" | "hard" | "mastered") => {
    if (!deck) return;
    const updatedCards = [...deck.cards];
    updatedCards[currentIndex].status = status;
    setDeck({
      ...deck,
      cards: updatedCards
    });
    
    // Automatically advance on rating to make it highly gamified and sleek!
    setTimeout(() => {
      handleNext();
    }, 300);
  };

  const handleNext = () => {
    if (!deck) return;
    setIsFlipped(false);
    setShowHint(false);
    setCurrentIndex((prev) => (prev === deck.cards.length - 1 ? 0 : prev + 1));
  };

  const handlePrev = () => {
    if (!deck) return;
    setIsFlipped(false);
    setShowHint(false);
    setCurrentIndex((prev) => (prev === 0 ? deck.cards.length - 1 : prev - 1));
  };

  // Stats calculation
  const totalCount = deck?.cards.length || 0;
  const masteredCount = deck?.cards.filter(c => c.status === "mastered").length || 0;
  const hardCount = deck?.cards.filter(c => c.status === "hard").length || 0;
  const easyCount = deck?.cards.filter(c => c.status === "easy").length || 0;

  const currentCard = deck?.cards[currentIndex];

  const exportSummaryToChat = () => {
    if (!deck || !onAddedToChat) return;
    const md = `### 📚 Study Deck: ${deck.title}\nI've finalized reviewing the curated deck on: **${topic}**.\n\n* Total Concepts: ${totalCount}\n* Mastery Rate: ${Math.round((masteredCount / totalCount) * 100)}%\n* Marked as Difficult: ${hardCount}\n\nLet's generate an interactive quiz matching these concepts!`;
    onAddedToChat(md);
  };

  return (
    <div className="bg-white border-2 border-[#5A5A40]/15 p-6 rounded-[32px] shadow-sm" id="flashcards-deck-module">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 border-b border-black/10 pb-5">
        <div>
          <span className="text-xs font-mono text-[#5A5A40] font-semibold tracking-wider uppercase flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-[#B5838D] animate-pulse" />
            AI Dynamic Flashcard Creator
          </span>
          <h2 className="text-xl font-serif italic text-[#5A5A40] font-bold mt-1">Study Deck Workspace</h2>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Type customized study topic..."
            className="bg-[#FAF9F6] text-sm text-black px-4 py-2 rounded-xl border border-black/10 focus:outline-none focus:border-[#5A5A40] w-full sm:w-48 md:w-60"
            disabled={loading}
          />
          <button
            onClick={fetchNewDeck}
            className="px-4 py-2 bg-[#5A5A40] hover:bg-[#4E4E37] text-white font-medium text-xs rounded-xl flex items-center gap-1.5 shrink-0 transition shadow-sm font-semibold"
            disabled={loading}
          >
            <Sparkles className="w-3.5 h-3.5" />
            {loading ? "Generating..." : "Gen Set"}
          </button>
        </div>
      </div>

      {deck ? (
        <div className="flex flex-col lg:flex-row gap-6 items-stretch">
          {/* Deck Player */}
          <div className="flex-1 flex flex-col justify-center">
            {/* Card Progress */}
            <div className="flex items-center justify-between text-xs font-mono text-black/55 mb-2 px-1">
              <span>Card {currentIndex + 1} of {totalCount}</span>
              {currentCard?.status !== "unlearned" && (
                <span className={`px-3 py-0.5 rounded-full uppercase text-[10px] font-bold ${
                  currentCard?.status === "mastered" ? "bg-[#5A5A40]/10 text-[#5A5A40] border border-[#5A5A40]/25" :
                  currentCard?.status === "hard" ? "bg-[#B5838D]/10 text-[#B5838D] border border-[#B5838D]/25" :
                  "bg-blue-50 text-blue-700 border border-blue-200"
                }`}>
                  Status: {currentCard?.status}
                </span>
              )}
            </div>

            {/* Interactive 3D Card structure */}
            <div
              className="perspective-1000 h-64 w-full cursor-pointer relative"
              onClick={() => setIsFlipped(!isFlipped)}
            >
              <div className={`w-full h-full duration-500 transform-style-3d relative ${
                isFlipped ? "rotate-y-180" : ""
              }`}>
                {/* Front Side Card */}
                <div className="absolute inset-0 bg-[#FAF9F6] border-2 border-[#5A5A40]/15 p-6 rounded-[24px] flex flex-col items-center justify-center text-center backface-hidden shadow-sm hover:border-[#5A5A40]/30 transition">
                  <span className="text-[10px] font-mono tracking-wider text-[#5A5A40] uppercase mb-4 font-semibold">Prompt Concept</span>
                  <p className="text-lg md:text-xl font-serif text-[#1A1A1A] leading-snug px-3 font-semibold">
                    {currentCard?.front}
                  </p>
                  <div className="mt-8 flex items-center gap-1.5 text-xs text-black/40 font-mono">
                    <RefreshCw className="w-3.5 h-3.5 text-[#B5838D]" /> Click to flip & reveal
                  </div>
                </div>

                {/* Back Side Card */}
                <div className="absolute inset-0 bg-white border-2 border-[#B5838D]/25 p-6 rounded-[24px] flex flex-col items-center justify-center text-center backface-hidden rotate-y-180 shadow-md hover:border-[#B5838D]/55 transition">
                  <span className="text-[10px] font-mono tracking-wider text-[#B5838D] uppercase mb-4 font-semibold">Core Definition</span>
                  <p className="text-sm md:text-base text-black/85 leading-relaxed px-3 font-sans">
                    {currentCard?.back}
                  </p>
                  <div className="mt-6 flex items-center gap-1.5 text-xs text-black/40 font-mono">
                    <RefreshCw className="w-3.5 h-3.5 text-[#5A5A40]" /> Click to hide
                  </div>
                </div>
              </div>
            </div>

            {/* Deck Nav & Hints */}
            <div className="flex items-center justify-between mt-4">
              <button
                onClick={() => setShowHint(!showHint)}
                className="text-xs text-black/60 hover:text-black font-semibold flex items-center gap-1 px-3 py-1.5 bg-[#FAF9F6] border border-black/10 rounded-full transition-all"
              >
                {showHint ? <EyeOff className="w-3.5 h-3.5 text-[#5A5A40]" /> : <Eye className="w-3.5 h-3.5 text-[#5A5A40]" />}
                {showHint ? "Hide hint" : "Show memory hint"}
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={handlePrev}
                  className="p-2 bg-[#FAF9F6] hover:bg-[#E8E8E0]/70 border border-black/10 rounded-full text-black/70 transition-all"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={handleNext}
                  className="p-2 bg-[#FAF9F6] hover:bg-[#E8E8E0]/70 border border-black/10 rounded-full text-black/70 transition-all"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Hint Box */}
            {showHint && currentCard?.hint && (
              <div className="mt-3 p-3 bg-[#FAF9F6] border-l-4 border-[#B5838D] text-xs text-black/85 rounded-r-xl">
                <span className="font-semibold text-[#5A5A40] block mb-0.5">Hint:</span> {currentCard.hint}
              </div>
            )}

            {/* Mastery Evaluation Grid */}
            <div className="mt-5 border-t border-black/10 pt-5">
              <span className="text-xs text-black/40 font-mono block mb-2.5 text-center">HOW WELL DO YOU RETONE THIS CONCEPT?</span>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => setCardStatus("hard")}
                  className="py-2.5 px-3 bg-[#B5838D]/10 hover:bg-[#B5838D]/20 border border-[#B5838D]/25 rounded-xl text-[#B5838D] font-semibold text-xs text-center transition"
                >
                  🔴 Stressed (Hard)
                </button>
                <button
                  onClick={() => setCardStatus("easy")}
                  className="py-2.5 px-3 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-xl text-blue-700 font-semibold text-xs text-center transition"
                >
                  🔵 Comfortable
                </button>
                <button
                  onClick={() => setCardStatus("mastered")}
                  className="py-2.5 px-3 bg-[#5A5A40]/10 hover:bg-[#5A5A40]/20 border border-[#5A5A40]/25 rounded-xl text-[#5A5A40] font-semibold text-xs text-center transition"
                >
                  🟢 Solved (Master)
                </button>
              </div>
            </div>
          </div>

          {/* Stats & Summarizer Sidebar */}
          <div className="w-full lg:w-60 bg-[#FAF9F6] rounded-[24px] p-4 border border-black/10 flex flex-col justify-between">
            <div>
              <h4 className="text-xs font-mono font-bold tracking-wider text-[#5A5A40] uppercase mb-4">Deck performance</h4>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-black/55 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#5A5A40]" /> Mastering
                    </span>
                    <span className="font-semibold text-black">{masteredCount} card(s)</span>
                  </div>
                  <div className="w-full bg-[#E8E8E0] h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-[#5A5A40] h-full transition-all duration-300"
                      style={{ width: `${totalCount ? (masteredCount / totalCount) * 100 : 0}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-black/55 flex items-center gap-1">
                      <Bookmark className="w-3.5 h-3.5 text-blue-600" /> Easy & Normal
                    </span>
                    <span className="font-semibold text-black">{easyCount} card(s)</span>
                  </div>
                  <div className="w-full bg-[#E8E8E0] h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-blue-500 h-full transition-all duration-300"
                      style={{ width: `${totalCount ? (easyCount / totalCount) * 100 : 0}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-black/55 flex items-center gap-1">
                      <Bookmark className="w-3.5 h-3.5 text-[#B5838D]" /> Flagged Hard
                    </span>
                    <span className="font-semibold text-black">{hardCount} card(s)</span>
                  </div>
                  <div className="w-full bg-[#E8E8E0] h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-[#B5838D] h-full transition-all duration-300"
                      style={{ width: `${totalCount ? (hardCount / totalCount) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-black/10">
              <button
                onClick={exportSummaryToChat}
                className="w-full py-2.5 bg-white hover:bg-[#FAF9F6] text-black/80 hover:text-black border border-black/10 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition shadow-sm"
                disabled={!onAddedToChat}
                title="Send status log to study chat partner"
              >
                Send Deck Log to Chat
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="py-12 text-center text-black/40 text-sm font-mono">
          Enter a topic and tap &apos;Gen Set&apos; above to generate cards with Gemini!
        </div>
      )}
    </div>
  );
}
