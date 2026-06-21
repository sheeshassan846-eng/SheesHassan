import React, { useState } from "react";
import { Sparkles, Trophy, CheckCircle, XCircle, ArrowRight, BookOpen, AlertCircle } from "lucide-react";
import { QuizData, QuizQuestion } from "../types";

interface QuizPlayerProps {
  initialTopic: string;
  onAddedToChat?: (text: string) => void;
}

export default function QuizPlayer({ initialTopic, onAddedToChat }: QuizPlayerProps) {
  const [topic, setTopic] = useState(initialTopic || "Quantum physics");
  const [quiz, setQuiz] = useState<QuizData | null>({
    title: "Quantum Mechanics Fundamentals",
    description: "Core diagnostic test on quantum superposition, actions, and limits.",
    questions: [
      {
        text: "Which of the following describes the behavior of particles existing in multiple states simultaneously?",
        options: ["Quantum Superposition", "Wave Particle Duality", "Schrödinger Selection", "Thermal Dispersion"],
        correctAnswer: 0,
        explanation: "Superposition allows a quantum system to be in multiple states at the same time until it is measured.",
      },
      {
        text: "What is the core physical constant that defines quantum action scales?",
        options: ["Planck's Constant (h)", "Boltzmann Constant (k)", "Stefan-Boltzmann Constant", "Faraday's Constant"],
        correctAnswer: 0,
        explanation: "Planck's constant relates the energy of physical quantum packets to their corresponding frequencies.",
      },
      {
        text: "True or False: Quantum Entanglement describes instantaneous electromagnetic couplings that decrease rapidly with distance?",
        options: ["True", "False"],
        correctAnswer: 1,
        explanation: "False! Entanglement does not decrease with distance and Einstein termed its immediate coordinate linking 'spooky action at a distance.'",
      },
      {
        text: "Which thought experiment features a cat that is simultaneously alive and dead until inspected?",
        options: ["Schrödinger's Cat", "Maxwell's Demon", "Einstein's Locomotive", "Newton's Apple Engine"],
        correctAnswer: 0,
        explanation: "Schrödinger's Cat is a thought experiment detailing quantum superposition collapsing on observation.",
      }
    ],
  });

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [loading, setLoading] = useState(false);

  const fetchNewQuiz = async () => {
    if (!topic.trim()) return;
    setLoading(true);
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setScore(0);
    setQuizCompleted(false);

    try {
      const res = await fetch("/api/generate-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic }),
      });
      const resData = await res.json();
      if (resData.success && resData.data) {
        setQuiz(resData.data);
      }
    } catch (err) {
      console.error("Gemini Quiz generating failed. Retaining prebuilt fallback.", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectOption = (index: number) => {
    if (isAnswered) return;
    setSelectedOption(index);
  };

  const handleSubmitAnswer = () => {
    if (selectedOption === null || isAnswered || !quiz) return;

    setIsAnswered(true);
    const correct = quiz.questions[currentIndex].correctAnswer;
    if (selectedOption === correct) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (!quiz) return;
    setSelectedOption(null);
    setIsAnswered(false);

    if (currentIndex === quiz.questions.length - 1) {
      setQuizCompleted(true);
    } else {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const restartQuiz = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setScore(0);
    setQuizCompleted(false);
  };

  const handleExportScore = () => {
    if (!quiz || !onAddedToChat) return;
    const finalScorePct = Math.round((score / quiz.questions.length) * 105); // slight bonus formatting
    const rank = finalScorePct >= 90 ? "Quantum Scholar" : finalScorePct >= 70 ? "Competent Challenger" : "Ambitious Padawan";
    
    const md = `### 🏆 Diagnostic Quiz Scorecard: ${quiz.title}\nI've finalized completing the challenging MCQ evaluation on **${topic}**!\n\n* **Final Score**: ${score} / ${quiz.questions.length} (${Math.min(100, finalScorePct)}%)\n* **Earned Badge**: \`${rank}\`\n\nI struggled most with options explaining exact wave collapsed matrices. Shall we summarize materials referencing this?`;
    onAddedToChat(md);
  };

  const currentQ = quiz?.questions[currentIndex];

  return (
    <div className="bg-white border-2 border-[#5A5A40]/15 p-6 rounded-[32px] shadow-sm" id="quiz-suite-module">
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 border-b border-black/10 pb-5">
        <div>
          <span className="text-xs font-mono text-[#5A5A40] font-semibold tracking-wider uppercase flex items-center gap-1.5">
            <Trophy className="w-3.5 h-3.5 text-[#B5838D]" />
            AI Adaptive Quiz Suite
          </span>
          <h2 className="text-xl font-serif italic text-[#5A5A40] font-bold mt-1">Diagnostic Knowledge Test</h2>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Type specialized evaluation topic..."
            className="bg-[#FAF9F6] text-sm text-black px-4 py-2 rounded-xl border border-black/10 focus:outline-none focus:border-[#5A5A40] w-full sm:w-48 md:w-60 font-sans"
            disabled={loading}
          />
          <button
            onClick={fetchNewQuiz}
            className="px-4 py-2 bg-[#5A5A40] hover:bg-[#4E4E37] text-white font-[#FAF9F6] font-semibold text-xs rounded-xl flex items-center gap-1.5 shrink-0 transition shadow-sm"
            disabled={loading}
          >
            <Sparkles className="w-3.5 h-3.5" />
            {loading ? "Creating..." : "Gen Quiz"}
          </button>
        </div>
      </div>

      {quiz ? (
        !quizCompleted ? (
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-mono text-[#5A5A40] bg-[#FAF9F6] px-3 py-1 rounded-full border border-[#5A5A40]/15">
                Question {currentIndex + 1} of {quiz.questions.length}
              </span>
              <span className="text-xs font-mono text-[#B5838D] font-bold">Score Tracker: {score}</span>
            </div>

            {/* Question Text */}
            <h3 className="text-base font-serif italic text-black font-semibold leading-relaxed mb-5 animate-fade-in" id="assessment-question-text">
              {currentQ?.text}
            </h3>

            {/* Options list */}
            <div className="grid grid-cols-1 gap-3 mb-5" id="assessment-options-grid">
              {currentQ?.options.map((option, index) => {
                const isSelected = selectedOption === index;
                const isCorrectIndex = index === currentQ.correctAnswer;
                
                let optionStyle = "bg-white border-2 border-black/10 text-black/85 hover:bg-[#FAF9F6] hover:border-black/25";
                
                if (isAnswered) {
                  if (isCorrectIndex) {
                    optionStyle = "bg-[#5A5A40]/10 border-2 border-[#5A5A40] text-[#5A5A40] font-semibold";
                  } else if (isSelected) {
                    optionStyle = "bg-[#B5838D]/15 border-2 border-[#B5838D] text-[#B5838D] font-semibold";
                  } else {
                    optionStyle = "bg-[#FAF9F6] border border-black/5 text-black/40 opacity-40";
                  }
                } else if (isSelected) {
                  optionStyle = "bg-[#FAF9F6] border-2 border-[#5A5A40] text-[#5A5A40] font-semibold shadow-xs";
                }

                return (
                  <button
                    key={index}
                    onClick={() => handleSelectOption(index)}
                    className={`p-4 rounded-2xl border text-left text-sm font-medium transition duration-200 flex items-center justify-between font-sans ${optionStyle}`}
                    disabled={isAnswered}
                  >
                    <span>{option}</span>
                    <div className="shrink-0 ml-3">
                      {isAnswered && isCorrectIndex && <CheckCircle className="w-5 h-5 text-[#5A5A40]" />}
                      {isAnswered && isSelected && !isCorrectIndex && <XCircle className="w-5 h-5 text-[#B5838D]" />}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Feedback explanations */}
            {isAnswered && currentQ && (
              <div className="p-4 bg-[#FAF9F6] border-l-4 border-[#5A5A40] rounded-r-2xl text-xs mb-5 animate-fade-in flex items-start gap-2.5">
                <BookOpen className="w-4 h-4 text-[#5A5A40] shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-[#5A5A40] font-serif italic block mb-1">Tutor Explanation:</span>
                  <p className="text-black/80 leading-relaxed font-sans">{currentQ.explanation}</p>
                </div>
              </div>
            )}

            {/* Next Controls */}
            <div className="flex items-center justify-end">
              {!isAnswered ? (
                <button
                  onClick={handleSubmitAnswer}
                  className="px-5 py-2.5 bg-[#5A5A40] hover:bg-[#4E4E37] disabled:bg-[#FAF9F6] disabled:border-black/10 disabled:text-black/30 text-white font-semibold text-xs rounded-xl flex items-center gap-1.5 transition border border-transparent cursor-pointer"
                  disabled={selectedOption === null}
                >
                  Confirm Choice
                </button>
              ) : (
                <button
                  onClick={handleNext}
                  className="px-5 py-2.5 bg-[#B5838D] hover:bg-[#A3707A] text-white font-semibold text-xs rounded-xl flex items-center gap-1.5 transition leading-none shadow-sm cursor-pointer"
                >
                  {currentIndex === quiz.questions.length - 1 ? "Check Summary" : "Next Challenge"}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        ) : (
          /* Finished scorecard */
          <div className="py-8 text-center flex flex-col items-center justify-center max-w-md mx-auto h-full" id="quiz-complete-card">
            <Trophy className="w-16 h-16 text-[#5A5A40] mb-4" />
            <span className="text-xs font-mono text-[#5A5A40] uppercase tracking-widest font-bold">Diag complete</span>
            <h3 className="text-2xl font-serif italic text-[#5A5A40] font-bold mt-1">Diagnostic Evaluated!</h3>
            
            {/* Circular Percentage Counter Dashboard */}
            <div className="relative w-36 h-36 flex items-center justify-center my-6">
              <svg className="w-full h-full transform -rotate-95">
                <circle
                  cx="72"
                  cy="72"
                  r="56"
                  className="stroke-[#E8E8E0]/40 stroke-[10] fill-none"
                />
                <circle
                  cx="72"
                  cy="72"
                  r="56"
                  className="stroke-[#5A5A40] stroke-[10] fill-none transition-all duration-1000"
                  strokeDasharray={2 * Math.PI * 56}
                  strokeDashoffset={2 * Math.PI * 56 * (1 - score / quiz.questions.length)}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute flex flex-col items-center justify-center">
                <span className="text-3xl font-serif italic font-extrabold text-[#5A5A40]">
                  {Math.round((score / quiz.questions.length) * 100)}%
                </span>
                <span className="text-[10px] font-mono text-black/50 mt-1">Score: {score}/{quiz.questions.length}</span>
              </div>
            </div>

            {/* Badges and Ranks */}
            <div className="w-full bg-[#FAF9F6] p-4 border border-black/10 rounded-[24px] mb-6 shadow-xs">
              <span className="text-xs text-black/40 font-mono font-semibold">EARNED BADGE RANK</span>
              <div className="flex items-center justify-center gap-1.5 mt-2 bg-[#5A5A40]/10 py-2.5 px-4 rounded-xl border border-[#5A5A40]/15 max-w-xs mx-auto">
                <Sparkles className="w-4 h-4 text-[#B5838D]" />
                <span className="text-xs font-bold text-[#5A5A40]">
                  {score >= 3 ? "Quantum Scholar (Rank I)" : "Study Challenger (Core)"}
                </span>
              </div>
              <p className="text-xs text-black/60 mt-3.5 leading-relaxed font-sans px-2">
                {score >= 3
                  ? "Outstanding! You possess an excellent grip on wave dynamics, superposition, and quantum tunneling bounds."
                  : "Good baseline diagnostic! Keep reviewing difficult flashcard definitions and run secondary summaries."}
              </p>
            </div>

            {/* Footer Buttons */}
            <div className="flex flex-col sm:flex-row items-center gap-3 w-full">
              <button
                onClick={restartQuiz}
                className="w-full sm:flex-1 py-3 bg-white hover:bg-[#FAF9F6] text-black/80 hover:text-black border border-black/10 rounded-xl text-xs font-semibold transition"
              >
                Re-take Quiz
              </button>
              <button
                onClick={handleExportScore}
                className="w-full sm:flex-1 py-3 bg-[#5A5A40] hover:bg-[#4E4E37] text-white font-semibold text-xs rounded-xl transition shadow-sm flex items-center justify-center gap-1.5"
                disabled={!onAddedToChat}
              >
                Send Score to Chat
              </button>
            </div>
          </div>
        )
      ) : (
        <div className="py-12 text-center text-black/40 text-sm font-mono leading-relaxed p-4">
          Provide a study topic and click &apos;Gen Quiz&apos; above to generate diagnostic tests!
        </div>
      )}
    </div>
  );
}
