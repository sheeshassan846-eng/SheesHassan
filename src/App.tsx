import React, { useState, useEffect, useRef } from "react";
import {
  Mic,
  FileText,
  Sparkles,
  Send,
  Paperclip,
  ChevronDown,
  User,
  MessageCircle,
  AlertCircle,
  Play,
  Pause,
  Image,
  Video,
  Presentation,
  Volume2,
  VolumeX,
  ArrowLeft,
  Camera,
  Link2,
  BookOpen,
  Layers,
  Network,
  Trash2,
  PlusCircle,
  FolderOpen,
  X,
  FileIcon,
  Trophy,
  Menu,
  Folder,
  FolderPlus,
  Edit2,
} from "lucide-react";
import { Message, ChatSession, ModelSpeedMode, Folder as FolderType } from "./types";
import AudioWaveform from "./components/AudioWaveform";
import CanvasDrawing from "./components/CanvasDrawing";
import FlashcardsView from "./components/FlashcardsView";
import QuizPlayer from "./components/QuizPlayer";
import NotesSummarizer from "./components/NotesSummarizer";
import ProfileDashboard from "./components/ProfileDashboard";

// Import our newly created high-fidelity components
import Sidebar from "./components/Sidebar";
import VideoGenerator from "./components/VideoGenerator";
import InfographicBuilder from "./components/InfographicBuilder";
import AudioOverviewBuilder from "./components/AudioOverviewBuilder";
import SlidesPresenter from "./components/SlidesPresenter";

export default function App() {
  // Navigation Tabs: "chats" | "studio" | "profile"
  const [activeTab, setActiveTab] = useState<"chats" | "studio" | "profile">("studio");
  
  // Model Settings State
  const [modelSpeed, setModelSpeed] = useState<ModelSpeedMode>("Fast");
  const [showSpeedDropdown, setShowSpeedDropdown] = useState(false);
  const [voiceVoiceEnabled, setVoiceEnabled] = useState(true);

  // Sidebar Folder Navigator Open Anchor
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Recursive folders checklist tree
  const [folders, setFolders] = useState<FolderType[]>([
    {
      id: "physics-core-folder",
      name: "Standard Physics Curriculum",
      parentId: null,
    },
    {
      id: "quantum-sub-folder",
      name: "Quantum Mechanics Depth Study",
      parentId: "physics-core-folder",
    }
  ]);

  // Studio Sub-Workspace Toggle: "voice" | "flashcards" | "quiz" | "notes" | "video" | "infographic" | "audio_overview" | "slides"
  const [studioWorkspace, setStudioWorkspace] = useState<
    "voice" | "flashcards" | "quiz" | "notes" | "video" | "infographic" | "audio_overview" | "slides"
  >("voice");
  const [showStudioDropdown, setShowStudioDropdown] = useState(false);

  // Floating Attach panel states
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [activeFileAttach, setActiveFileAttach] = useState<{ type: string; name: string; dataUrl?: string } | null>(null);

  // Microphone and Listening States
  const [isMicListening, setIsMicListening] = useState(false);
  const [audioWavesPlaying, setAudioWavesPlaying] = useState(false);
  const [ttsCurrentText, setTtsCurrentText] = useState("");

  // Canvas drawing segment toggle
  const [canvasDrawingOpen, setCanvasDrawingOpen] = useState(false);

  // Active Chat input
  const [chatInput, setChatInput] = useState("");
  const [loadingChat, setLoadingChat] = useState(false);

  // Persistent Chat Sessions
  const [sessions, setSessions] = useState<ChatSession[]>([
    {
      id: "physics-notes",
      title: "Physics Companion",
      lastMessage: "I've analyzed your physics notes. Would you like me to create flashcards or a quiz based on them?",
      time: "9:41 AM",
      unread: true,
      folderId: "quantum-sub-folder",
      messages: [
        {
          id: "m1",
          role: "user",
          text: "Here are my physics study formulas on wave dualities and the Heisenberg potential wall limits.",
        },
        {
          id: "m2",
          role: "assistant",
          text: "I've analyzed your physics notes. Would you like me to create flashcards or a quiz based on them?",
          hasVoice: true,
        },
      ],
    },
    {
      id: "general-chat",
      title: "Core Dev Assistant",
      lastMessage: "Shall we explore vector math derivatives today?",
      time: "Yesterday",
      messages: [
        {
          id: "gm1",
          role: "assistant",
          text: "Hi there! I'm your universal study guide partner. Select study options above or trigger a custom quiz!",
        },
      ],
    },
  ]);
  const [activeChatId, setActiveChatId] = useState("physics-notes");

  // Global applet theme state and main organizer dashboard visibility state
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [showDashboard, setShowDashboard] = useState(true);

  // Custom dashboard modal states to avoid browser prompt/confirm in sandboxed iframe previews
  const [dashModalType, setDashModalType] = useState<
    "create_folder" | "rename_folder" | "delete_folder" | "create_chat" | null
  >(null);
  const [dashModalTargetId, setDashModalTargetId] = useState<string>("");
  const [dashModalInput, setDashModalInput] = useState<string>("");
  const [dashModalExtra, setDashModalExtra] = useState<any>(null);

  const handleDashModalSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (dashModalType === "create_folder") {
      const name = dashModalInput.trim();
      if (name) {
        setFolders((prev) => [
          ...prev,
          {
            id: `folder-${Date.now()}`,
            name,
            parentId: null,
          }
        ]);
      }
    } else if (dashModalType === "rename_folder") {
      const name = dashModalInput.trim();
      if (name) {
        setFolders((prev) => prev.map((f) => f.id === dashModalTargetId ? { ...f, name } : f));
      }
    } else if (dashModalType === "delete_folder") {
      setFolders((prev) => prev.filter((f) => f.id !== dashModalTargetId));
      setSessions((prev) => prev.map((s) => s.folderId === dashModalTargetId ? { ...s, folderId: null } : s));
    } else if (dashModalType === "create_chat") {
      const title = dashModalInput.trim();
      const folderId = dashModalExtra?.folderId;
      if (title && folderId) {
        const id = `chat-${Date.now()}`;
        const newRoom: ChatSession = {
          id,
          title,
          lastMessage: "Chat started in directory.",
          time: "Now",
          folderId,
          messages: [
            {
              id: "init",
              role: "assistant",
              text: `Welcome! Let's explore "${title}" organized under your folder directory. Type any query to start!`,
            },
          ],
        };
        setSessions([newRoom, ...sessions]);
        setActiveChatId(id);
        setActiveTab("studio");
        setStudioWorkspace("voice");
        setShowDashboard(false);
      }
    }
    setDashModalType(null);
    setDashModalTargetId("");
    setDashModalInput("");
    setDashModalExtra(null);
  };

  // Keep chat containers scrolled down
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [sessions, activeChatId, studioWorkspace]);

  const activeSession = sessions.find((s) => s.id === activeChatId) || sessions[0];

  // Voice recording simulation triggers
  const handleToggleMic = () => {
    if (audioWavesPlaying) {
      setAudioWavesPlaying(false); // Stop AI voice
      return;
    }

    if (isMicListening) {
      setIsMicListening(false);
      // Simulate speech input transcript after user stops speaking
      setLoadingChat(true);
      setTimeout(() => {
        const simulatedVoicePrompts = [
          "Explain quantum physics simply and create flashcards based on it",
          "Can you build an MCQ test evaluating barrier transmission bounds?",
          "How does wave packets propagation tunnel past solid limits?",
        ];
        const transcript = simulatedVoicePrompts[Math.floor(Math.random() * simulatedVoicePrompts.length)];
        setChatInput(transcript);
        setLoadingChat(false);
        // Automatically send voice query
        handleSendChatQuery(transcript);
      }, 1500);
    } else {
      setIsMicListening(true);
    }
  };

  // Triggering the audio voice synthesizer for specific messages
  const speakTextOutloud = (text: string) => {
    if (!voiceVoiceEnabled) return;
    setTtsCurrentText(text);
    setAudioWavesPlaying(true);
  };

  // Add customized study markdown into general chat
  const handleInsertMdToChat = (text: string) => {
    const updatedSessions = sessions.map((s) => {
      if (s.id === activeChatId) {
        return {
          ...s,
          lastMessage: "Generated study summary logs.",
          messages: [
            ...s.messages,
            {
              id: Date.now().toString(),
              role: "user" as const,
              text,
            },
            {
              id: (Date.now() + 1).toString(),
              role: "assistant" as const,
              text: "Fantastic summary scorecard! I can help you review these terms. Direct me to start another study quiz or flashcards round below!",
              hasVoice: true,
            }
          ],
        };
      }
      return s;
    });
    setSessions(updatedSessions);
    // Auto voice response
    setTimeout(() => {
      speakTextOutloud("Fantastic summary scorecard! I can help you review these terms.");
    }, 1000);
  };

  // Handle Send Chat Query triggers standard API or fallbacks
  const handleSendChatQuery = async (overridePrompt?: string) => {
    const prompt = (overridePrompt || chatInput).trim();
    if (!prompt && !activeFileAttach) return;

    setChatInput("");
    setShowAttachMenu(false);

    // Save user message
    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      text: prompt || `Uploaded document: ${activeFileAttach?.name}`,
      ...(activeFileAttach ? {
        attachment: {
          type: activeFileAttach.type as any,
          name: activeFileAttach.name,
          dataUrl: activeFileAttach.dataUrl,
        }
      } : {}),
    };

    const tempFile = activeFileAttach;
    setActiveFileAttach(null);

    // Update session state
    let updatedMsgs = [...activeSession.messages, userMsg];
    const newSessions = sessions.map((s) => {
      if (s.id === activeChatId) {
        return {
          ...s,
          lastMessage: prompt || `Uploaded ${tempFile?.name}`,
          messages: updatedMsgs,
        };
      }
      return s;
    });
    setSessions(newSessions);
    setLoadingChat(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: prompt,
          history: updatedMsgs,
          modelSpeed,
          attachment: tempFile ? {
            mimeType: tempFile.type === "pdf" ? "application/pdf" : "image/png",
            data: tempFile.dataUrl?.split(",")[1],
          } : undefined,
        }),
      });

      const resData = await res.json();
      if (resData.success) {
        const aiMsg: Message = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          text: resData.text,
          hasVoice: true,
        };

        const finalizedSessions = sessions.map((s) => {
          if (s.id === activeChatId) {
            return {
              ...s,
              lastMessage: resData.text,
              messages: [...updatedMsgs, aiMsg],
            };
          }
          return s;
        });
        setSessions(finalizedSessions);

        if (voiceVoiceEnabled) {
          speakTextOutloud(resData.text);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingChat(false);
    }
  };

  const createNewChat = () => {
    const id = `chat-${Date.now()}`;
    const newSess: ChatSession = {
      id,
      title: `Study session ${sessions.length + 1}`,
      lastMessage: "Chat created. Choose a topic to begin!",
      time: "Now",
      messages: [
        {
          id: "init",
          role: "assistant",
          text: "Hi! I am your AI study mate. Type a prompt, draw a canvas sketch, or generate a quiz above to start our course session!",
        },
      ],
    };
    setSessions([newSess, ...sessions]);
    setActiveChatId(id);
    setActiveTab("studio");
    setStudioWorkspace("voice");
  };

  const handleApplyAttachMock = (type: "pdf" | "camera" | "gallery" | "link") => {
    const mockNames = {
      pdf: "physics_lecture_boundaries.pdf",
      camera: "experimental_wave_plate_snap.png",
      gallery: "superposition_notes_screenshot.png",
      link: "quantum_tunneling_course_url",
    };

    setActiveFileAttach({
      type,
      name: mockNames[type],
      dataUrl: "data:text/plain;base64,TW9jayBmaWxlIGF0dGFjaG1lbnQgY29udGVudHM=", // basic mock
    });
    setShowAttachMenu(false);
  };

  return (
    <div className={`min-h-screen font-sans transition-colors duration-300 overflow-x-hidden flex flex-col justify-between selection:bg-purple-600/30 selection:text-purple-200 ${
      isDarkMode 
        ? "bg-[#070913] text-gray-250 text-slate-100" 
        : "bg-slate-50 text-slate-800"
    }`} id="applet-container">
      {/* BACKGROUND DECORATIVE ACCENTS */}
      {isDarkMode ? (
        <>
          <div className="absolute top-[-10%] left-[-20%] w-[60%] h-[50%] rounded-full bg-purple-900/10 blur-[120px] pointer-events-none" />
          <div className="absolute bottom-[-10%] right-[-20%] w-[60%] h-[50%] rounded-full bg-pink-900/10 blur-[120px] pointer-events-none" />
        </>
      ) : (
        <>
          <div className="absolute top-[-10%] left-[-20%] w-[60%] h-[50%] rounded-full bg-purple-200/20 blur-[120px] pointer-events-none" />
          <div className="absolute bottom-[-10%] right-[-20%] w-[60%] h-[50%] rounded-full bg-pink-200/20 blur-[120px] pointer-events-none" />
        </>
      )}

      {/* CORE WRAPPER CONTROLLER */}
      <div className="max-w-md md:max-w-5xl mx-auto w-full min-h-screen flex flex-col justify-between p-4 md:p-6" id="applet-layout">
        
        {/* HEADER BAR SYSTEM */}
        <header className={`flex items-center justify-between backdrop-blur-md px-4 py-3 rounded-2xl mb-4 shadow-xl z-20 border transition-all ${
          isDarkMode 
            ? "bg-[#0c0d1e]/80 border-slate-900 text-slate-100" 
            : "bg-white/85 border-slate-200/80 text-slate-900 shadow-sm"
        }`}>
          <div className="flex items-center gap-2.5">
            {/* Hamburger menu trigger */}
            <button
              onClick={() => setIsSidebarOpen(true)}
              className={`p-1.5 rounded-lg transition ${
                isDarkMode 
                  ? "hover:bg-slate-900 text-purple-400 hover:text-purple-300"
                  : "hover:bg-slate-100 text-purple-700 hover:text-purple-650"
              }`}
              title="Open Study Explorer (Folders & Chats)"
              id="hamburger-menu-btn"
            >
              <Menu className="w-5.5 h-5.5" />
            </button>

            {/* Dashboard Organizer quick switcher button */}
            <button
              onClick={() => setShowDashboard(!showDashboard)}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-bold tracking-wider uppercase rounded-xl transition cursor-pointer ${
                showDashboard
                  ? "bg-gradient-to-r from-purple-600 to-pink-500 text-white shadow-md"
                  : isDarkMode
                    ? "bg-slate-900 border border-slate-800 text-purple-400 hover:text-purple-300"
                    : "bg-white border border-slate-200 text-purple-700 hover:bg-slate-100 shadow-xs"
              }`}
              title="Toggle Organizer Dashboard"
            >
              <Folder className="w-3.5 h-3.5 shrink-0" />
              <span>Organizer</span>
            </button>

            {studioWorkspace !== "voice" && (
              <button
                onClick={() => setStudioWorkspace("voice")}
                className="p-1.5 hover:bg-slate-900 rounded-lg transition"
                title="Back to voice"
              >
                <ArrowLeft className="w-4 h-4 text-gray-400 hover:text-white" />
              </button>
            )}

            {/* STUDIO DROPDOWN BUTTON (Screen 1 & 2 layout) */}
            <div className="relative">
              <button
                onClick={() => setShowStudioDropdown(!showStudioDropdown)}
                className="flex items-center gap-1 bg-purple-950/30 text-purple-300 font-semibold text-xs px-3 py-1.5 rounded-xl border border-purple-500/15 hover:bg-purple-950/50 hover:border-purple-500/30 transition shadow-inner"
                id="header-studio-toggle-btn"
              >
                <Sparkles className="w-3.5 h-3.5 text-pink-400" />
                <span>Studio</span>
                <ChevronDown className="w-3 h-3 text-purple-400" />
              </button>

              {/* Opened Studio Options Menu (all options displayed on demand) */}
              {showStudioDropdown && (
                <div
                  className="absolute left-0 mt-2.5 w-64 rounded-2xl bg-[#0d1021] border border-purple-500/30 p-2 shadow-2xl z-50 animate-fade-in max-h-96 overflow-y-auto custom-scrollbar"
                  id="studio-actions-dropdown"
                >
                  <span className="text-[10px] font-mono font-bold tracking-wider text-pink-400 uppercase px-3 py-1 block">Tools catalog</span>
                  
                  <button
                    onClick={() => {
                      setStudioWorkspace("flashcards");
                      setActiveTab("studio");
                      setShowStudioDropdown(false);
                    }}
                    className="w-full flex items-center justify-between text-left px-3 py-2 rounded-xl hover:bg-purple-600/15 text-gray-300 hover:text-white transition group border border-transparent hover:border-purple-500/10 mb-0.5"
                  >
                    <div>
                      <span className="text-xs font-semibold block">Flashcards</span>
                      <span className="text-[9px] text-gray-550 group-hover:text-purple-300">Dual-sided review sheets</span>
                    </div>
                    <BookOpen className="w-4 h-4 text-purple-400" />
                  </button>

                  <button
                    onClick={() => {
                      setStudioWorkspace("quiz");
                      setActiveTab("studio");
                      setShowStudioDropdown(false);
                    }}
                    className="w-full flex items-center justify-between text-left px-3 py-2 rounded-xl hover:bg-purple-600/15 text-gray-300 hover:text-white transition group border border-transparent hover:border-purple-500/10 mb-0.5"
                  >
                    <div>
                      <span className="text-xs font-semibold block">Quiz</span>
                      <span className="text-[9px] text-gray-550 group-hover:text-purple-300">Evaluate with diagnostic tests</span>
                    </div>
                    <HelpCircleOutline className="w-4 h-4 text-pink-400" />
                  </button>

                  <button
                    onClick={() => {
                      setStudioWorkspace("notes");
                      setActiveTab("studio");
                      setShowStudioDropdown(false);
                    }}
                    className="w-full flex items-center justify-between text-left px-3 py-2 rounded-xl hover:bg-purple-600/15 text-gray-300 hover:text-white transition group border border-transparent hover:border-purple-500/10 mb-0.5"
                  >
                    <div>
                      <span className="text-xs font-semibold block">Notes</span>
                      <span className="text-[9px] text-gray-550 group-hover:text-purple-300">Detailed summary & map nodes</span>
                    </div>
                    <FileText className="w-4 h-4 text-purple-400" />
                  </button>

                  {/* 4 Brand New Highly Interactive Options requested by user */}
                  <div className="border-t border-purple-500/10 my-1 pt-1" />
                  <span className="text-[10px] font-mono font-bold tracking-wider text-purple-400 uppercase px-3 py-1 block">Media Builders</span>

                  <button
                    onClick={() => {
                      setStudioWorkspace("video");
                      setActiveTab("studio");
                      setShowStudioDropdown(false);
                    }}
                    className="w-full flex items-center justify-between text-left px-3 py-2 rounded-xl hover:bg-purple-600/15 text-gray-300 hover:text-white transition group border border-transparent hover:border-purple-500/10 mb-0.5"
                  >
                    <div>
                      <span className="text-xs font-semibold block">Video Generation</span>
                      <span className="text-[9px] text-gray-550 group-hover:text-purple-300">Cinematic scene storyboarder</span>
                    </div>
                    <Video className="w-4 h-4 text-blue-400" />
                  </button>

                  <button
                    onClick={() => {
                      setStudioWorkspace("infographic");
                      setActiveTab("studio");
                      setShowStudioDropdown(false);
                    }}
                    className="w-full flex items-center justify-between text-left px-3 py-2 rounded-xl hover:bg-purple-600/15 text-gray-300 hover:text-white transition group border border-transparent hover:border-purple-500/10 mb-0.5"
                  >
                    <div>
                      <span className="text-xs font-semibold block">Infographic</span>
                      <span className="text-[9px] text-gray-550 group-hover:text-purple-300">High-yield bento knowledge posters</span>
                    </div>
                    <Image className="w-4 h-4 text-emerald-400" />
                  </button>

                  <button
                    onClick={() => {
                      setStudioWorkspace("audio_overview");
                      setActiveTab("studio");
                      setShowStudioDropdown(false);
                    }}
                    className="w-full flex items-center justify-between text-left px-3 py-2 rounded-xl hover:bg-purple-600/15 text-gray-300 hover:text-white transition group border border-transparent hover:border-purple-500/10 mb-0.5"
                  >
                    <div>
                      <span className="text-xs font-semibold block">Audio Overview</span>
                      <span className="text-[9px] text-gray-550 group-hover:text-purple-300">Two-host discussion broadcast</span>
                    </div>
                    <Volume2 className="w-4 h-4 text-pink-400" />
                  </button>

                  <button
                    onClick={() => {
                      setStudioWorkspace("slides");
                      setActiveTab("studio");
                      setShowStudioDropdown(false);
                    }}
                    className="w-full flex items-center justify-between text-left px-3 py-2 rounded-xl hover:bg-purple-600/15 text-gray-300 hover:text-white transition group border border-transparent hover:border-purple-500/10"
                  >
                    <div>
                      <span className="text-xs font-semibold block">Slides (PowerPoint)</span>
                      <span className="text-[9px] text-gray-550 group-hover:text-purple-300">Exportable Microsoft & Google slides</span>
                    </div>
                    <Presentation className="w-4 h-4 text-[#B5838D]" />
                  </button>

                </div>
              )}
            </div>
          </div>

          {/* CENTRE TITLE BRANDING (Screen 1 & 2 titles) */}
          <div className="absolute left-1/2 -translate-x-1/2 text-center hidden sm:block">
            <h1 className="text-sm font-display font-bold text-white tracking-wide">
              {activeTab === "chats" ? "Active Chats" : activeTab === "profile" ? "Student Dashboard" : "AI Studio & Voice Chat"}
            </h1>
            <span className="text-[10px] text-gray-500 font-mono">Aetheris AI Study Mate</span>
          </div>

          <div className="flex items-center gap-2">
            {/* Quick Canvas Sketchboard Toggle */}
            <button
              onClick={() => setCanvasDrawingOpen(!canvasDrawingOpen)}
              className="flex items-center gap-1.5 text-[11px] font-mono bg-slate-900 border border-slate-800 text-gray-300 hover:text-white px-3 py-1.5 rounded-xl focus:outline-none transition shrink-0"
              title="Open Drawing Sketchpad"
              id="topbar-sketchpad-trigger"
            >
              <Presentation className="w-3.5 h-3.5 text-purple-400" />
              <span>Canvas</span>
            </button>

            {/* Voice toggle */}
            <button
              onClick={() => setVoiceEnabled(!voiceVoiceEnabled)}
              className="p-1.5 bg-slate-900 hover:bg-slate-850 rounded-xl border border-slate-800 text-gray-400 hover:text-purple-400 transition"
              title={voiceVoiceEnabled ? "Mute Read-out" : "Enable Read-out"}
            >
              {voiceVoiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* FLOATING SKETCH CANVAS SCREEN (Draw panel) */}
        {canvasDrawingOpen && (
          <div className="mb-4 z-10 transition duration-300">
            <CanvasDrawing
              onClose={() => setCanvasDrawingOpen(false)}
              onAnalyzeComplete={(feedback) => {
                setCanvasDrawingOpen(false);
                // Save analysis result directly into active chat!
                const updatedSessions = sessions.map((s) => {
                  if (s.id === activeChatId) {
                    return {
                      ...s,
                      lastMessage: "Finished analyzing sketch diagram.",
                      messages: [
                        ...s.messages,
                        {
                          id: Date.now().toString(),
                          role: "user" as const,
                          text: "Here is my conceptual potential graph curve from the drawing canvas.",
                          attachment: {
                            type: "canvas" as const,
                            name: "canvas_sketch_potentials.png",
                          },
                        },
                        {
                          id: (Date.now() + 1).toString(),
                          role: "assistant" as const,
                          text: feedback,
                          hasVoice: true,
                        },
                      ],
                    };
                  }
                  return s;
                });
                setSessions(updatedSessions);
                speakTextOutloud(feedback);
              }}
            />
          </div>
        )}

        {/* WORKSPACE CENTRAL HUB SCREEN AREA */}
        <main className="flex-1 overflow-y-auto mb-4" id="main-scrollable-workspace">
          
          {showDashboard ? (
            <div className="space-y-6 animate-fade-in px-1" id="organizer-dashboard-main">
              {/* Promo header showcasing key action */}
              <div className={`p-6 rounded-3xl border transition-all ${
                isDarkMode 
                  ? "bg-slate-950/60 border-slate-900 shadow-2xl backdrop-blur-md" 
                  : "bg-white border-slate-200 shadow-sm"
              }`}>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h2 className={`text-base md:text-lg font-bold tracking-tight ${
                      isDarkMode ? "text-slate-100" : "text-slate-900"
                    }`}>
                      🎓 Aetheris Organizer Dashboard
                    </h2>
                    <p className={`text-xs ${
                      isDarkMode ? "text-slate-400" : "text-slate-500"
                    }`}>
                      Select subjects, customize directories, or launch active AI courses.
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      setActiveTab("studio");
                      setStudioWorkspace("voice");
                      setShowDashboard(false);
                    }}
                    className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-500 hover:from-purple-500 hover:to-pink-400 text-white font-bold text-xs tracking-wider uppercase transition shadow-lg shadow-purple-600/15 flex items-center justify-center gap-2 cursor-pointer shrink-0"
                    id="start-chatting-btn"
                  >
                    <span>Start Chatting</span>
                    <Sparkles className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Folders Management Grid */}
              <div className="space-y-4">
                <div className="flex items-center justify-between px-1">
                  <h3 className={`text-xs font-mono font-bold uppercase tracking-wider ${
                    isDarkMode ? "text-purple-400" : "text-purple-800"
                  }`}>
                    My Course Directories ({folders.length})
                  </h3>

                  <button
                    onClick={() => {
                      setDashModalType("create_folder");
                      setDashModalInput("");
                    }}
                    className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl border transition cursor-pointer ${
                      isDarkMode
                        ? "bg-slate-900 border-slate-800 text-slate-300 hover:text-white"
                        : "bg-white border-slate-200 text-slate-700 hover:bg-slate-100 shadow-xs"
                    }`}
                  >
                    <FolderPlus className="w-3.5 h-3.5 text-purple-450" />
                    <span>Create Folder</span>
                  </button>
                </div>

                {folders.length === 0 ? (
                  <div className={`p-8 text-center rounded-3xl border-2 border-dashed ${
                    isDarkMode 
                      ? "bg-slate-950/20 border-slate-900" 
                      : "bg-slate-100 border-slate-200"
                  }`}>
                    <Folder className="w-10 h-10 text-purple-400/30 mx-auto mb-3" />
                    <h4 className={`text-sm font-bold ${
                      isDarkMode ? "text-slate-350" : "text-slate-800"
                    }`}>
                      No directories established yet
                    </h4>
                    <p className="text-xs text-slate-400 mt-1 mb-4 max-w-xs mx-auto">
                      Define curriculum subjects (e.g., Quantum Physics, Algebra) to segment your sessions.
                    </p>
                    <button
                      onClick={() => {
                        setDashModalType("create_folder");
                        setDashModalInput("");
                      }}
                      className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-semibold transition inline-flex items-center gap-1.5 shadow"
                    >
                      <FolderPlus className="w-3.5 h-3.5" />
                      <span>Create Folder</span>
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {folders.map((folder) => {
                      const associatedChatsCount = sessions.filter((s) => s.folderId === folder.id).length;

                      return (
                        <div
                          key={folder.id}
                          className={`p-4 rounded-3xl border transition-all ${
                            isDarkMode
                              ? "bg-slate-950/50 border-slate-900/60 hover:border-purple-500/20 shadow-xl"
                              : "bg-white border-slate-200 hover:border-slate-300 shadow-xs"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 min-w-0">
                              <Folder className="w-4 h-4 text-purple-400 fill-purple-400/5 shrink-0" />
                              <span className={`text-xs font-bold truncate ${
                                isDarkMode ? "text-slate-100" : "text-slate-800"
                              }`}>
                                {folder.name}
                              </span>
                            </div>

                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => {
                                  setDashModalType("rename_folder");
                                  setDashModalTargetId(folder.id);
                                  setDashModalInput(folder.name);
                                }}
                                className={`p-1.5 rounded transition ${
                                  isDarkMode ? "hover:bg-slate-900 text-slate-500 hover:text-slate-300" : "hover:bg-slate-100 text-slate-400 hover:text-slate-700"
                                }`}
                                title="Rename directory"
                              >
                               <Edit2 className="w-3 h-3" />
                              </button>
                              <button
                                onClick={() => {
                                  setDashModalType("delete_folder");
                                  setDashModalTargetId(folder.id);
                                  setDashModalInput(folder.name);
                                }}
                                className={`p-1.5 rounded transition hover:bg-red-500/10 ${
                                  isDarkMode ? "text-slate-500 hover:text-red-400" : "text-slate-400 hover:text-red-500"
                                }`}
                                title="Delete directory"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>

                          <div className="mt-4 pt-3 border-t border-slate-900/40 flex items-center justify-between text-[11px] font-mono">
                            <span className={isDarkMode ? "text-slate-500" : "text-slate-450"}>
                              📂 {associatedChatsCount} study room{associatedChatsCount === 1 ? "" : "s"}
                            </span>
                            <button
                              onClick={() => {
                                setDashModalType("create_chat");
                                setDashModalInput("");
                                setDashModalExtra({ folderId: folder.id });
                              }}
                              className={`font-semibold hover:underline flex items-center gap-0.5 lowercase ${
                                isDarkMode ? "text-purple-400" : "text-purple-750"
                              }`}
                            >
                              <span>+ add room</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <>
              {/* TAB 1: CHATS VIEW DASHBOARD */}
              {activeTab === "chats" && (
                <div className="space-y-4 animate-fade-in" id="chats-dashboard-tab">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold tracking-wider text-purple-400 uppercase">Study Rooms</span>
                    <button
                      onClick={createNewChat}
                      className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1 font-semibold cursor-pointer"
                    >
                      <PlusCircle className="w-4 h-4" />
                      New Room
                    </button>
                  </div>

                  <div className="space-y-3.5">
                    {sessions.map((sess) => (
                      <div
                        key={sess.id}
                        onClick={() => {
                          setActiveChatId(sess.id);
                          setActiveTab("studio");
                          setStudioWorkspace("voice");
                        }}
                        className={`p-4 rounded-2xl border cursor-pointer transition flex items-center gap-4 ${
                          activeChatId === sess.id
                            ? "bg-purple-950/15 border-purple-500/35 shadow-lg shadow-purple-900/10"
                            : "bg-slate-950/45 border-slate-900 hover:bg-slate-900 hover:border-slate-800"
                        }`}
                      >
                        <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-purple-400 shrink-0">
                          <MessageCircle className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-semibold text-white block truncate">{sess.title}</span>
                            <span className="text-[10px] font-mono text-gray-500">{sess.time}</span>
                          </div>
                          <p className="text-xs text-gray-400 truncate mt-1 leading-normal">
                            {sess.lastMessage}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 2: IMMERSIVE STUDIO WORKSPACES */}
              {activeTab === "studio" && (
                <div className="h-full flex flex-col justify-between animate-fade-in" id="studio-workspaces-tab">
                  
                  {/* UPPER STUDIO CODES CONTROL CENTER CARD */}
                  <div className={`p-4 mb-4 rounded-3xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all duration-300 ${
                    isDarkMode 
                      ? "bg-[#0b0c16]/90 border-slate-900 shadow-xl" 
                      : "bg-white border-slate-200/80 shadow-sm"
                  }`}>
                    {/* Active Section Label */}
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-purple-500 animate-pulse animate-duration-1000" />
                      <span className={`text-xs font-mono font-bold tracking-wider uppercase ${
                        isDarkMode ? "text-purple-400" : "text-purple-750"
                      }`}>
                        ⚙️ Central Workspace Panel
                      </span>
                    </div>

                    {/* Combined Row of options requested: Studio, Voice, Fast/Ultra/Pro/Elite */}
                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      {/* Studio Pill */}
                      <span className={`px-2.5 py-1.5 rounded-xl font-bold uppercase tracking-wider text-[10px] ${
                        isDarkMode 
                          ? "bg-purple-500/10 text-purple-300 border border-purple-500/20" 
                          : "bg-purple-100 text-purple-800 border border-purple-200"
                      }`}>
                        💎 Studio
                      </span>

                      {/* Voice state representation */}
                      <button
                        onClick={() => setVoiceEnabled(!voiceVoiceEnabled)}
                        className={`px-2.5 py-1.5 rounded-xl font-bold uppercase tracking-wider text-[10px] flex items-center gap-1 transition cursor-pointer ${
                          voiceVoiceEnabled
                            ? isDarkMode
                              ? "bg-pink-500/15 text-pink-300 border border-pink-500/20 animate-pulse"
                              : "bg-pink-100 text-pink-800 border border-pink-200"
                            : "bg-slate-800/10 text-slate-400 border border-transparent"
                        }`}
                      >
                        <span>🎙️ Voice</span>
                        <span className="w-1.5 h-1.5 rounded-full bg-pink-500" />
                      </button>

                      <div className={`h-4 w-[1px] ${isDarkMode ? "bg-slate-800" : "bg-slate-300"} mx-1`} />

                      {/* Fast, Ultra, Pro, Elite direct choices */}
                      {["Fast", "Ultra", "Pro", "Elite"].map((speed) => {
                        const isSelected = modelSpeed === speed;
                        return (
                          <button
                            key={speed}
                            onClick={() => setModelSpeed(speed as any)}
                            className={`px-2.5 py-1.5 rounded-xl font-mono text-[10px] font-bold tracking-tight uppercase transition cursor-pointer ${
                              isSelected
                                ? "bg-gradient-to-r from-purple-600 to-pink-500 text-white shadow-md border-0"
                                : isDarkMode
                                  ? "bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200"
                                  : "bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100"
                            }`}
                          >
                            {speed}
                          </button>
                        );
                      })}
                    </div>
                  </div>
              
              {/* STUDIO: 1. CORE VOICE CHAT FEED (Matched exactly to Screen 1) */}
              {studioWorkspace === "voice" && (
                <div className="flex-1 flex flex-col justify-between h-full" id="studio-voice-screen">
                  
                  {/* Neon selector cards shown in Screen 1 */}
                  <div className="flex flex-col gap-2.5 mb-5 p-4 rounded-3xl bg-[#090b16]/70 border border-purple-500/20 shadow-2xl relative neon-glow-purple" id="studio-visual-catalogue">
                    <span className="text-[10px] font-mono font-bold tracking-wider text-pink-400 uppercase mb-1">Direct Curators & Media Builders</span>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <button
                        onClick={() => setStudioWorkspace("flashcards")}
                        className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-900/60 hover:bg-slate-900 border border-purple-500/10 hover:border-purple-500/35 text-left transition group"
                      >
                        <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-400 group-hover:bg-purple-600 group-hover:text-white transition shrink-0 animate-pulse">
                          <Layers className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <span className="text-xs font-bold text-white block group-hover:text-purple-300 transition truncate">Flashcards</span>
                          <span className="text-[9px] text-gray-400 block mt-0.5 truncate">Memorization reviews</span>
                        </div>
                      </button>

                      <button
                        onClick={() => setStudioWorkspace("quiz")}
                        className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-900/60 hover:bg-slate-900 border border-purple-500/10 hover:border-purple-500/35 text-left transition group"
                      >
                        <div className="w-8 h-8 rounded-lg bg-pink-500/10 flex items-center justify-center text-pink-400 group-hover:bg-pink-600 group-hover:text-white transition shrink-0 animate-pulse">
                          <Trophy className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <span className="text-xs font-bold text-white block group-hover:text-pink-300 transition truncate">Quiz MCQ Test</span>
                          <span className="text-[9px] text-gray-400 block mt-0.5 truncate">Comprehension diagnostic</span>
                        </div>
                      </button>

                      <button
                        onClick={() => setStudioWorkspace("notes")}
                        className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-900/60 hover:bg-slate-900 border border-purple-500/10 hover:border-purple-500/35 text-left transition group"
                      >
                        <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400 group-hover:bg-emerald-600 group-hover:text-white transition shrink-0 animate-pulse">
                          <FileText className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <span className="text-xs font-bold text-white block group-hover:text-emerald-300 transition truncate">Notes Analytical</span>
                          <span className="text-[9px] text-gray-400 block mt-0.5 truncate">Summarize pasted notes</span>
                        </div>
                      </button>

                      <button
                        onClick={() => setStudioWorkspace("video")}
                        className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-900/60 hover:bg-slate-900 border border-purple-500/10 hover:border-purple-500/35 text-left transition group"
                      >
                        <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400 group-hover:bg-blue-600 group-hover:text-white transition shrink-0 animate-pulse">
                          <Video className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <span className="text-xs font-bold text-white block group-hover:text-blue-300 transition truncate">AI Video Storyboard</span>
                          <span className="text-[9px] text-gray-400 block mt-0.5 truncate">Scenario clips renderer</span>
                        </div>
                      </button>

                      <button
                        onClick={() => setStudioWorkspace("infographic")}
                        className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-900/60 hover:bg-slate-900 border border-purple-500/10 hover:border-purple-500/35 text-left transition group"
                      >
                        <div className="w-8 h-8 rounded-lg bg-orange-500/10 flex items-center justify-center text-orange-400 group-hover:bg-orange-600 group-hover:text-white transition shrink-0 animate-pulse">
                          <Image className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <span className="text-xs font-bold text-white block group-hover:text-orange-300 transition truncate">Infographic Map</span>
                          <span className="text-[9px] text-gray-400 block mt-0.5 truncate">Bento poster generator</span>
                        </div>
                      </button>

                      <button
                        onClick={() => setStudioWorkspace("audio_overview")}
                        className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-900/60 hover:bg-slate-900 border border-purple-500/10 hover:border-purple-500/35 text-left transition group"
                      >
                        <div className="w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center text-pink-400 group-hover:bg-pink-600 group-hover:text-white transition shrink-0 animate-pulse">
                          <Volume2 className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <span className="text-xs font-bold text-white block group-hover:text-pink-300 transition truncate">Audio Overview</span>
                          <span className="text-[9px] text-gray-400 block mt-0.5 truncate">Podcast dialogue script</span>
                        </div>
                      </button>

                      <button
                        onClick={() => setStudioWorkspace("slides")}
                        className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-900/60 hover:bg-slate-900 border border-purple-500/10 hover:border-purple-500/35 text-left transition group col-span-1 sm:col-span-2"
                      >
                        <div className="w-8 h-8 rounded-lg bg-[#B5838D]/10 flex items-center justify-center text-[#B5838D] group-hover:bg-[#B5838D] group-hover:text-white transition shrink-0 animate-pulse">
                          <Presentation className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <span className="text-xs font-bold text-white block group-hover:text-purple-350 transition truncate">Presentation Slides (PowerPoint)</span>
                          <span className="text-[9px] text-gray-400 block mt-0.5 truncate">Fully editable .pptx slide creator</span>
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* ACTIVE CONVERSATION BUBBLES */}
                  <div className="space-y-4 mb-6">
                    {activeSession.messages.map((msg, index) => {
                      const isAi = msg.role === "assistant";
                      return (
                        <div
                          key={msg.id || index}
                          className={`flex items-start gap-3 max-w-[85%] ${
                            isAi ? "mr-auto text-left" : "ml-auto flex-row-reverse text-right"
                          }`}
                        >
                          {/* AI symbol or custom profile av */}
                          {isAi ? (
                            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-600 to-pink-600 flex items-center justify-center shrink-0 text-[10px] text-white shadow font-extrabold shadow-purple-900/40">
                              AI
                            </div>
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0 text-gray-400">
                              <User className="w-4 h-4" />
                            </div>
                          )}

                          {/* Message core */}
                          <div className="space-y-1.5 w-full">
                            <div
                              className={`p-4 rounded-3xl text-sm leading-relaxed ${
                                isAi
                                  ? "bg-[#131627]/90 text-gray-200 border border-slate-850/60 shadow-xl"
                                  : "bg-purple-600 text-white font-medium"
                              }`}
                            >
                              {/* Attach icon preview */}
                              {msg.attachment && (
                                <div className={`flex items-center gap-2 p-2 rounded-xl mb-3 border text-xs ${
                                  isAi ? "bg-slate-900/60 border-slate-800 text-purple-300" : "bg-purple-700 border-purple-500 text-purple-100"
                                }`}>
                                  <FileIcon className="w-4 h-4 flex-shrink-0" />
                                  <span className="truncate max-w-[150px] font-mono text-[10px]">{msg.attachment.name}</span>
                                  {msg.attachment.type === "canvas" && <span className="bg-purple-500/20 text-[9px] px-1 rounded">canvas</span>}
                                </div>
                              )}

                              <p className="font-sans whitespace-pre-wrap">{msg.text}</p>

                              {/* Speeches Listen Controller (Matches Screen 1 bottom part of bubble) */}
                              {isAi && msg.hasVoice && (
                                <div className="mt-4 pt-3 border-t border-slate-850/50 flex items-center justify-between gap-2.5">
                                  <button
                                    onClick={() => handleToggleMic()}
                                    className="p-1.5 hover:bg-slate-900 rounded-lg text-gray-400 hover:text-white transition"
                                    title="Play clip"
                                  >
                                    <Play className="w-4 h-4 text-purple-400" />
                                  </button>

                                  <button
                                    onClick={() => speakTextOutloud(msg.text)}
                                    className="flex items-center gap-1.5 px-3 py-1 bg-slate-900/80 border border-slate-800 hover:bg-slate-800 text-[10px] font-mono text-purple-300 hover:text-purple-200 rounded-xl transition"
                                    id={`listen-msg-btn-${msg.id}`}
                                  >
                                    <Volume2 className="w-3.5 h-3.5" />
                                    <span>Listen</span>
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {/* Pending state */}
                    {loadingChat && (
                      <div className="flex items-center gap-2 text-xs font-mono text-purple-400 pl-4">
                        <Sparkles className="w-4 h-4 text-pink-400 animate-spin" />
                        <span>Aetheris AI de-constructing notes...</span>
                      </div>
                    )}

                    <div ref={chatEndRef} />
                  </div>

                  {/* ACTIVE VOICE CHAT BUTTON CONTROLS (Mics and Waveforms in Screen 1) */}
                  <div className="flex flex-col items-center justify-center gap-4 py-6 border-t border-slate-900 bg-slate-950/20 p-5 rounded-3xl" id="voice-listening-center">
                    <div className="flex items-center justify-center gap-6 w-full">
                      
                      {/* Active glowing micro visualizer ring */}
                      <button
                        onClick={handleToggleMic}
                        className={`w-16 h-16 rounded-full flex items-center justify-center transition border ${
                          isMicListening
                            ? "bg-gradient-to-tr from-pink-500 to-purple-600 border-pink-400 animate-voice-pulse shadow-[0_0_30px_rgba(236,72,153,0.5)]"
                            : "bg-slate-900 border-slate-800 hover:bg-slate-800 text-purple-400 hover:text-purple-300 hover:border-purple-500/20"
                        }`}
                        id="mic-pulse-ring"
                      >
                        <Mic className={`w-7 h-7 ${isMicListening ? "text-white" : "text-purple-400"}`} />
                      </button>

                      {/* Moving Equalizer Waves */}
                      <AudioWaveform
                        isPlaying={audioWavesPlaying}
                        textToSpeak={ttsCurrentText}
                        onSetPlaying={(playing) => setAudioWavesPlaying(playing)}
                      />
                    </div>
                    
                    <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest text-center">
                      {isMicListening ? "🔴 Listening... Tap mic to end speaking" : audioWavesPlaying ? "🔊 AI Speeds voice outloud active" : "🎤 Tap mic to speak voice command"}
                    </span>
                  </div>

                </div>
              )}

              {/* STUDIO: 2. FLASHCARDS SCREEN */}
              {studioWorkspace === "flashcards" && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center bg-slate-950/40 p-3 border border-slate-900 rounded-2xl">
                    <span className="text-xs font-mono text-gray-400">Current topic: {topicText(activeSession.lastMessage)}</span>
                    <button
                      onClick={() => setStudioWorkspace("voice")}
                      className="text-xs text-purple-400 hover:text-purple-300 font-semibold"
                    >
                      ← Back to voice chat
                    </button>
                  </div>
                  <FlashcardsView
                    initialTopic={topicText(activeSession.lastMessage)}
                    onAddedToChat={handleInsertMdToChat}
                  />
                </div>
              )}

              {/* STUDIO: 3. QUIZ SCREEN */}
              {studioWorkspace === "quiz" && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center bg-slate-950/40 p-3 border border-slate-900 rounded-2xl">
                    <span className="text-xs font-mono text-gray-400 font-medium">Topic: {topicText(activeSession.lastMessage)}</span>
                    <button
                      onClick={() => setStudioWorkspace("voice")}
                      className="text-xs text-purple-400 hover:text-purple-300 font-semibold"
                    >
                      ← Back to voice chat
                    </button>
                  </div>
                  <QuizPlayer
                    initialTopic={topicText(activeSession.lastMessage)}
                    onAddedToChat={handleInsertMdToChat}
                  />
                </div>
              )}

              {/* STUDIO: 4. NOTES SUMMARIZER SCREEN */}
              {studioWorkspace === "notes" && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center bg-slate-950/40 p-3 border border-slate-900 rounded-2xl">
                    <span className="text-xs font-mono text-gray-400">Curriculum notes room</span>
                    <button
                      onClick={() => setStudioWorkspace("voice")}
                      className="text-xs text-purple-400 hover:text-purple-300 font-semibold"
                    >
                      ← Back to voice chat
                    </button>
                  </div>
                  <NotesSummarizer onAddedToChat={handleInsertMdToChat} />
                </div>
              )}

              {/* STUDIO: 5. VIDEO GENERATION SCREEN */}
              {studioWorkspace === "video" && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center bg-slate-950/40 p-3 border border-slate-900 rounded-2xl">
                    <span className="text-xs font-mono text-gray-400">Cinematic Storyboards</span>
                    <button
                      onClick={() => setStudioWorkspace("voice")}
                      className="text-xs text-purple-400 hover:text-purple-300 font-semibold"
                    >
                      ← Back to voice chat
                    </button>
                  </div>
                  <VideoGenerator
                    initialTopic={topicText(activeSession.lastMessage)}
                    onAddedToChat={handleInsertMdToChat}
                  />
                </div>
              )}

              {/* STUDIO: 6. INFOGRAPHIC GENERATION SCREEN */}
              {studioWorkspace === "infographic" && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center bg-slate-950/40 p-3 border border-slate-900 rounded-2xl">
                    <span className="text-xs font-mono text-gray-400">High-Yield Graphics Map</span>
                    <button
                      onClick={() => setStudioWorkspace("voice")}
                      className="text-xs text-purple-400 hover:text-purple-300 font-semibold"
                    >
                      ← Back to voice chat
                    </button>
                  </div>
                  <InfographicBuilder
                    initialTopic={topicText(activeSession.lastMessage)}
                    onAddedToChat={handleInsertMdToChat}
                  />
                </div>
              )}

              {/* STUDIO: 7. AUDIO OVERVIEW SCREEN */}
              {studioWorkspace === "audio_overview" && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center bg-slate-950/40 p-3 border border-slate-900 rounded-2xl">
                    <span className="text-xs font-mono text-gray-400">Podcast broadcast script</span>
                    <button
                      onClick={() => setStudioWorkspace("voice")}
                      className="text-xs text-purple-400 hover:text-purple-300 font-semibold"
                    >
                      ← Back to voice chat
                    </button>
                  </div>
                  <AudioOverviewBuilder
                    initialTopic={topicText(activeSession.lastMessage)}
                    onAddedToChat={handleInsertMdToChat}
                  />
                </div>
              )}

              {/* STUDIO: 8. PRESENTATION SLIDES SCREEN */}
              {studioWorkspace === "slides" && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center bg-slate-950/40 p-3 border border-slate-900 rounded-2xl">
                    <span className="text-xs font-mono text-gray-400">Interactive PPTX slide editor</span>
                    <button
                      onClick={() => setStudioWorkspace("voice")}
                      className="text-xs text-purple-400 hover:text-purple-350 font-semibold"
                    >
                      ← Back to voice chat
                    </button>
                  </div>
                  <SlidesPresenter
                    initialTopic={topicText(activeSession.lastMessage)}
                    onAddedToChat={handleInsertMdToChat}
                  />
                </div>
              )}

            </div>
          )}

          {/* TAB 3: STUDENT PROFILE VIEW */}
          {activeTab === "profile" && (
            <div className="space-y-4 animate-fade-in" id="profile-workspace-tab">
              <ProfileDashboard
                modelSpeed={modelSpeed}
                onSetModelSpeed={(speed) => setModelSpeed(speed)}
                voiceVoiceEnabled={voiceVoiceEnabled}
                onSetVoiceEnabled={(enabled) => setVoiceEnabled(enabled)}
              />
            </div>
          )}

          {/* DASHBOARD UNIVERSAL CUSTOM MODAL */}
          {dashModalType && (
            <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-53 font-sans animate-fade-in text-slate-100">
              <form
                onSubmit={handleDashModalSubmit}
                className="bg-[#0b0c16] border border-purple-500/20 max-w-sm w-full rounded-2xl p-5 shadow-2xl space-y-4"
              >
                <div>
                  <h3 className="text-sm font-bold text-slate-100">
                    {dashModalType === "create_folder" && "Create Course Folder"}
                    {dashModalType === "rename_folder" && "Rename Folder Directory"}
                    {dashModalType === "delete_folder" && "Confirm Folder Deletion"}
                    {dashModalType === "create_chat" && "Create New Study Chat"}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    {dashModalType === "delete_folder" && `This deletes folder "${dashModalInput}" and leaves its chats as standalone rooms.`}
                    {dashModalType === "create_folder" && "Create a directory curriculum subject to segment your active sessions."}
                    {dashModalType === "create_chat" && "Start a brand new artificial intelligence dialogue curriculum partner."}
                    {dashModalType === "rename_folder" && "Provide a new name for this folder:"}
                  </p>
                </div>

                {/* Content inputs */}
                {dashModalType !== "delete_folder" && (
                  <div>
                    <input
                      type="text"
                      required
                      value={dashModalInput}
                      onChange={(e) => setDashModalInput(e.target.value)}
                      className="w-full bg-slate-900/90 border border-slate-800 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-purple-500 focus:outline-none text-white font-medium"
                      placeholder={
                        dashModalType.includes("folder")
                          ? "e.g. Standard Physics Curriculum"
                          : "e.g. General Relativity Study Partner"
                      }
                      autoFocus
                    />
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setDashModalType(null);
                      setDashModalTargetId("");
                      setDashModalInput("");
                      setDashModalExtra(null);
                    }}
                    className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-350 hover:text-white rounded-xl text-xs font-bold transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className={`px-4 py-1.5 rounded-xl text-xs font-bold text-white transition cursor-pointer ${
                      dashModalType.includes("delete")
                        ? "bg-red-650 hover:bg-red-550 shadow-md shadow-red-950/20"
                        : "bg-purple-650 hover:bg-purple-550 shadow-md shadow-purple-950/20"
                    }`}
                  >
                    {dashModalType.includes("delete") ? "Delete" : "Save"}
                  </button>
                </div>
              </form>
            </div>
          )}

            </>
          )}

        </main>

        {/* BOTTOM USER INPUT & ATTACH PANEL AREA (Matched perfectly to Screen 1 & 2) */}
        {!showDashboard && activeTab === "studio" && studioWorkspace === "voice" && (
          <footer className="space-y-3 z-10" id="bottom-dialogue-bar">
            
            {/* FLOATING QUICK CIRCULAR LINKS ATTACHMENT BOX (Screen 2 circular layout) */}
            {showAttachMenu && (
              <div
                className="bg-[#0b0d1a]/95 border border-purple-500/20 p-4 rounded-3xl shadow-2xl flex flex-wrap items-center justify-around gap-4 animate-fade-in mx-auto max-w-sm neon-border-glow-purple"
                id="floating-attach-box"
              >
                <button
                  onClick={() => handleApplyAttachMock("pdf")}
                  className="flex flex-col items-center gap-1.5 focus:outline-none group"
                >
                  <div className="w-11 h-11 rounded-full bg-slate-900 hover:bg-purple-600/25 border border-purple-500/15 flex items-center justify-center text-red-400 transition transform hover:scale-115">
                    <FileIcon className="w-5.5 h-5.5 text-red-400" />
                  </div>
                  <span className="text-[10px] text-gray-400 group-hover:text-white font-mono">PDF</span>
                </button>

                <button
                  onClick={() => handleApplyAttachMock("camera")}
                  className="flex flex-col items-center gap-1.5 focus:outline-none group"
                >
                  <div className="w-11 h-11 rounded-full bg-slate-900 hover:bg-purple-600/25 border border-purple-500/15 flex items-center justify-center text-blue-400 transition transform hover:scale-115">
                    <Camera className="w-5.5 h-5.5 text-blue-400" />
                  </div>
                  <span className="text-[10px] text-gray-400 group-hover:text-white font-mono">Camera</span>
                </button>

                <button
                  onClick={() => handleApplyAttachMock("gallery")}
                  className="flex flex-col items-center gap-1.5 focus:outline-none group"
                >
                  <div className="w-11 h-11 rounded-full bg-slate-900 hover:bg-purple-600/25 border border-purple-500/15 flex items-center justify-center text-pink-400 transition transform hover:scale-115">
                    <Image className="w-5.5 h-5.5 text-pink-400" />
                  </div>
                  <span className="text-[10px] text-gray-400 group-hover:text-white font-mono">Gallery</span>
                </button>

                <button
                  onClick={() => handleApplyAttachMock("link")}
                  className="flex flex-col items-center gap-1.5 focus:outline-none group"
                >
                  <div className="w-11 h-11 rounded-full bg-slate-900 hover:bg-purple-600/25 border border-purple-500/15 flex items-center justify-center text-yellow-400 transition transform hover:scale-115">
                    <Link2 className="w-5.5 h-5.5 text-yellow-500" />
                  </div>
                  <span className="text-[10px] text-gray-400 group-hover:text-white font-mono">Link</span>
                </button>

                <button
                  onClick={() => {
                    setCanvasDrawingOpen(true);
                    setShowAttachMenu(false);
                  }}
                  className="flex flex-col items-center gap-1.5 focus:outline-none group"
                >
                  <div className="w-11 h-11 rounded-full bg-slate-900 hover:bg-purple-600/25 border border-purple-500/15 flex items-center justify-center text-purple-400 transition transform hover:scale-115">
                    <Presentation className="w-5.5 h-5.5 text-purple-400" />
                  </div>
                  <span className="text-[10px] text-gray-400 group-hover:text-white font-mono">Canvas</span>
                </button>
              </div>
            )}

            {/* Selected attachment bar indicator */}
            {activeFileAttach && (
              <div className="flex items-center justify-between p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs max-w-sm mx-auto">
                <div className="flex items-center gap-1.5 min-w-0">
                  <FileIcon className="w-4 h-4 text-purple-400 shrink-0" />
                  <span className="truncate text-gray-300 font-mono text-[11px]">{activeFileAttach.name}</span>
                </div>
                <button
                  onClick={() => setActiveFileAttach(null)}
                  className="p-1 text-gray-400 hover:text-red-400"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* THE MAIN SECURE INPUT BAR (Combines Screen 1 & 2 bottoms) */}
            <div className="flex items-center gap-2 max-w-3xl mx-auto w-full relative">
              
              {/* Left Speed preset dropdown buttons */}
              <div className="relative shrink-0">
                <button
                  onClick={() => setShowSpeedDropdown(!showSpeedDropdown)}
                  className="flex items-center gap-1 bg-slate-900 hover:bg-slate-850 px-3 py-3 rounded-2xl border border-slate-800 text-xs font-mono font-semibold text-gray-300 hover:text-white transition"
                  id="bottom-speed-dropdown-btn"
                >
                  <span>{modelSpeed}</span>
                  <ChevronDown className="w-3 h-3 text-purple-400" />
                </button>

                {/* Micro speed overlay container */}
                {showSpeedDropdown && (
                  <div
                    className="absolute bottom-full left-0 mb-2 w-28 bg-[#0b0c16] border border-purple-500/25 rounded-xl overflow-hidden p-1 shadow-2xl z-50 animate-fade-in"
                    id="model-speeds-overlay"
                  >
                    {["Fast", "Pro", "Ultra", "Elite"].map((speed) => (
                      <button
                        key={speed}
                        onClick={() => {
                          setModelSpeed(speed as ModelSpeedMode);
                          setShowSpeedDropdown(false);
                        }}
                        className={`w-full text-left font-mono text-[11px] px-2.5 py-2 hover:bg-purple-600/10 rounded-lg transition ${
                          modelSpeed === speed ? "text-purple-400 font-bold" : "text-gray-400 hover:text-white"
                        }`}
                      >
                        {speed}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Attach Clip Button */}
              <button
                onClick={() => setShowAttachMenu(!showAttachMenu)}
                className={`p-3 rounded-2xl border transition shrink-0 ${
                  showAttachMenu
                    ? "bg-purple-600 border-purple-500 text-white"
                    : "bg-slate-900 border-slate-800 text-gray-400 hover:text-purple-400 hover:border-purple-500/10"
                }`}
                title="Attach files or triggers canvas drawing"
                id="footer-attach-btn"
              >
                <Paperclip className="w-5 h-5" />
              </button>

              {/* TextInput Core (Screen 2 input placeholder) */}
              <div className="flex-1 relative">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSendChatQuery()}
                  placeholder="Dive Deep with Aetheris AI..."
                  className="w-full pl-4 pr-11 py-3 bg-slate-900 border border-slate-800 focus:border-purple-600 rounded-2xl text-sm text-gray-200 focus:outline-none placeholder-gray-500 font-sans shadow-inner"
                  disabled={loadingChat}
                />
                
                {/* Visual sparkles indicator inside input field */}
                <span className="absolute right-4 top-1/2 -translate-y-1/2">
                  <Sparkles className="w-4 h-4 text-purple-500" />
                </span>
              </div>

              {/* Send Button Trigger */}
              <button
                onClick={() => handleSendChatQuery()}
                className="p-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white rounded-2xl transition shadow-lg shadow-purple-950/20 shrink-0"
                disabled={loadingChat}
                id="footer-send-btn"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </footer>
        )}

        {/* BOTTOM GLOBAL TAB NAVIGATION (Chats, Studio, Profile in mockups) */}
        {!showDashboard && (
          <nav className="mt-4 bg-slate-950/90 border border-slate-900 py-2.5 px-6 rounded-2xl flex items-center justify-around shadow-2xl relative z-10">
            <button
              onClick={() => {
                setActiveTab("chats");
                setStudioWorkspace("voice");
              }}
              className={`flex flex-col items-center gap-1 text-[11px] font-mono tracking-wider transition ${
                activeTab === "chats" ? "text-purple-400 font-bold" : "text-gray-400 hover:text-white"
              }`}
            >
              <MessageCircle className="w-5.5 h-5.5" />
              <span>Chats</span>
            </button>

            <button
              onClick={() => {
                setActiveTab("studio");
                setStudioWorkspace("voice");
              }}
              className={`flex flex-col items-center gap-1 text-[11px] font-mono tracking-wider transition ${
                activeTab === "studio" ? "text-purple-400 font-bold" : "text-gray-400 hover:text-white"
              }`}
            >
              <div className={`p-1.5 rounded-xl ${activeTab === "studio" ? "bg-gradient-to-tr from-purple-500 to-pink-500 text-white shadow-lg" : "text-gray-400"}`}>
                <Sparkles className="w-5 h-5" />
              </div>
            </button>

            <button
              onClick={() => setActiveTab("profile")}
              className={`flex flex-col items-center gap-1 text-[11px] font-mono tracking-wider transition ${
                activeTab === "profile" ? "text-purple-400 font-bold" : "text-gray-400 hover:text-white"
              }`}
            >
              <User className="w-5.5 h-5.5" />
              <span>Profile</span>
            </button>
          </nav>
        )}

        {/* RECURSIVE FILE MANAGER & HIERARCHICAL SIDEBAR OVERLAY */}
        <Sidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          sessions={sessions}
          activeChatId={activeChatId}
          setActiveChatId={setActiveChatId}
          setActiveTab={setActiveTab}
          setStudioWorkspace={setStudioWorkspace}
          folders={folders}
          setFolders={setFolders}
          setSessions={setSessions}
          isDarkMode={isDarkMode}
          setIsDarkMode={setIsDarkMode}
          showDashboard={showDashboard}
          setShowDashboard={setShowDashboard}
        />

      </div>
    </div>
  );
}

// -----------------------------------------------------------
// LOCAL STYLISH HELPER FUNCTIONS
// -----------------------------------------------------------

function topicText(text: string): string {
  const lowercase = text.toLowerCase();
  if (lowercase.includes("physics") || lowercase.includes("quantum")) {
    return "Quantum physics";
  }
  if (lowercase.includes("medieval") || lowercase.includes("history")) {
    return "Medieval history";
  }
  if (lowercase.includes("calculus") || lowercase.includes("math")) {
    return "Calculus math";
  }
  return "Quantum physics"; // fallback baseline
}

// Custom HelpCircle replacement complying with TS names
function HelpCircleOutline(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
      <path d="M12 17h.01" />
    </svg>
  );
}
