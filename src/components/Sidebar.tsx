import React, { useState } from "react";
import {
  Folder,
  FolderPlus,
  MessageSquare,
  Plus,
  Trash2,
  Edit2,
  Move,
  X,
  Sun,
  Moon,
  ChevronRight,
} from "lucide-react";
import { ChatSession, Folder as FolderType } from "../types";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  sessions: ChatSession[];
  activeChatId: string;
  setActiveChatId: (id: string) => void;
  setActiveTab: (tab: "chats" | "studio" | "profile") => void;
  setStudioWorkspace: (ws: any) => void;
  folders: FolderType[];
  setFolders: React.Dispatch<React.SetStateAction<FolderType[]>>;
  setSessions: React.Dispatch<React.SetStateAction<ChatSession[]>>;
  isDarkMode: boolean;
  setIsDarkMode: (dark: boolean) => void;
  showDashboard: boolean;
  setShowDashboard: (show: boolean) => void;
}

export default function Sidebar({
  isOpen,
  onClose,
  sessions,
  activeChatId,
  setActiveChatId,
  setActiveTab,
  setStudioWorkspace,
  folders,
  setFolders,
  setSessions,
  isDarkMode,
  setIsDarkMode,
  showDashboard,
  setShowDashboard,
}: SidebarProps) {
  const [moveTarget, setMoveTarget] = useState<{ type: "chat" | "folder"; id: string } | null>(null);

  // Custom modal states for absolute iframe-proofing (Avoid window.prompt/confirm)
  const [modalType, setModalType] = useState<
    "create_folder" | "rename_folder" | "delete_folder" | "create_chat" | "rename_chat" | "delete_chat" | null
  >(null);
  const [modalTargetId, setModalTargetId] = useState<string>("");
  const [modalInput, setModalInput] = useState<string>("");
  const [modalExtra, setModalExtra] = useState<any>(null); // holds folderId / parentId

  // Dialog triggers
  const openCreateFolder = (parentId: string | null = null) => {
    setModalType("create_folder");
    setModalInput("");
    setModalExtra({ parentId });
  };

  const openRenameFolder = (folderId: string, currentName: string) => {
    setModalType("rename_folder");
    setModalInput(currentName);
    setModalTargetId(folderId);
  };

  const openDeleteFolder = (folderId: string, currentName: string) => {
    setModalType("delete_folder");
    setModalInput(currentName);
    setModalTargetId(folderId);
  };

  const openCreateChat = (folderId: string | null = null) => {
    setModalType("create_chat");
    setModalInput("");
    setModalExtra({ folderId });
  };

  const openRenameChat = (chatId: string, currentTitle: string) => {
    setModalType("rename_chat");
    setModalInput(currentTitle);
    setModalTargetId(chatId);
  };

  const openDeleteChat = (chatId: string, currentTitle: string) => {
    setModalType("delete_chat");
    setModalInput(currentTitle);
    setModalTargetId(chatId);
  };

  // Process the action from custom dialog
  const handleModalSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (modalType === "create_folder") {
      const name = modalInput.trim();
      if (name) {
        setFolders((prev) => [
          ...prev,
          {
            id: `folder-${Date.now()}`,
            name,
            parentId: modalExtra?.parentId || null,
          },
        ]);
      }
    } else if (modalType === "rename_folder") {
      const name = modalInput.trim();
      if (name) {
        setFolders((prev) => prev.map((f) => (f.id === modalTargetId ? { ...f, name } : f)));
      }
    } else if (modalType === "delete_folder") {
      setFolders((prev) => prev.filter((f) => f.id !== modalTargetId));
      setSessions((prev) =>
        prev.map((s) => (s.folderId === modalTargetId ? { ...s, folderId: null } : s))
      );
    } else if (modalType === "create_chat") {
      const title = modalInput.trim();
      if (title) {
        const newRoom: ChatSession = {
          id: `chat-${Date.now()}`,
          title,
          lastMessage: "Chat created. Choose a topic to begin!",
          time: "Now",
          folderId: modalExtra?.folderId || null,
          messages: [
            {
              id: "init",
              role: "assistant",
              text: `Welcome to ${title}! Enter a topic, trigger a test, or ask questions to get started.`,
            },
          ],
        };
        setSessions((prev) => [newRoom, ...prev]);
        setActiveChatId(newRoom.id);
        setActiveTab("studio");
        setStudioWorkspace("voice");
        setShowDashboard(false);
        onClose();
      }
    } else if (modalType === "rename_chat") {
      const title = modalInput.trim();
      if (title) {
        setSessions((prev) => prev.map((s) => (s.id === modalTargetId ? { ...s, title } : s)));
      }
    } else if (modalType === "delete_chat") {
      setSessions((prev) => prev.filter((s) => s.id !== modalTargetId));
    }

    // Reset modals
    setModalType(null);
    setModalTargetId("");
    setModalInput("");
    setModalExtra(null);
  };

  // Reclassification of folders
  const handleMoveItem = (destinationId: string | null) => {
    if (!moveTarget) return;

    if (moveTarget.type === "chat") {
      setSessions((prev) =>
        prev.map((s) => (s.id === moveTarget.id ? { ...s, folderId: destinationId } : s))
      );
    } else if (moveTarget.type === "folder") {
      setFolders((prev) =>
        prev.map((f) => (f.id === moveTarget.id ? { ...f, parentId: destinationId } : f))
      );
    }

    setMoveTarget(null);
  };

  return (
    <>
      {/* DRAWER CONTAINER OVERLAY - Styled explicitly to protect full dark mode */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-[#000000]/75 backdrop-blur-sm z-50 transition-opacity flex justify-start"
          onClick={onClose}
        >
          <div
            className="w-[325px] max-w-[85vw] text-slate-100 shadow-2xl flex flex-col justify-between font-sans border-r border-[#1e1b4b] relative z-50 h-full"
            style={{ backgroundColor: "#070913", color: "#f1f5f9" }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header section */}
            <div className="p-4 border-b border-purple-500/10 flex items-center justify-between" style={{ backgroundColor: "#0b0c16" }}>
              <div className="flex items-center gap-2">
                <Folder className="w-5 h-5 text-purple-400" />
                <h2 className="text-sm font-bold tracking-wide text-slate-100">
                  Study Explorer
                </h2>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 hover:bg-slate-900 rounded-lg text-slate-400 hover:text-white transition cursor-pointer"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Scrollable File Explorer Layout */}
            <div className="flex-1 overflow-y-auto p-4 space-y-6 progress-scrollbar">
              
              {/* THEME SWITCHER INTEGRATED CARD (Change entire app's theme) */}
              <div className="p-4 bg-slate-900/60 rounded-2xl border border-slate-800/80 mb-2">
                <span className="text-[10px] font-mono font-bold tracking-wider text-purple-400 uppercase mb-2 block">
                  🎨 Application Appearance
                </span>
                <div className="grid grid-cols-2 gap-2 mt-1.5">
                  <button
                    onClick={() => setIsDarkMode(true)}
                    className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold transition cursor-pointer ${
                      isDarkMode
                        ? "bg-slate-800 text-purple-300 border border-purple-500/20 shadow-md"
                        : "bg-slate-950/20 text-slate-400 hover:text-slate-300"
                    }`}
                  >
                    <Moon className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Dark</span>
                  </button>
                  <button
                    onClick={() => setIsDarkMode(false)}
                    className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold transition cursor-pointer ${
                      !isDarkMode
                        ? "bg-slate-200 text-slate-900 shadow-sm border border-slate-3 w-full"
                        : "bg-slate-950/20 text-slate-400 hover:text-slate-300"
                    }`}
                  >
                    <Sun className="w-3.5 h-3.5 text-amber-500" />
                    <span>Light</span>
                  </button>
                </div>
              </div>

              {/* HEADING 1: Folders Section */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[11px] font-mono font-bold uppercase tracking-wider text-purple-400 px-1">
                  <span>Course Folders</span>
                  <button
                    onClick={() => openCreateFolder(null)}
                    className="p-2 hover:bg-purple-950/40 text-purple-400 hover:text-purple-300 rounded-lg transition"
                    title="Add Course Folder"
                  >
                    <FolderPlus className="w-4 h-4" />
                  </button>
                </div>

                {folders.length === 0 ? (
                  <div className="p-4 text-center bg-slate-900/30 border border-slate-900 rounded-2xl">
                    <span className="text-[11px] text-slate-400">No folders. Click plus icon to create folders!</span>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-[220px] overflow-y-auto custom-scrollbar pr-1">
                    {folders.map((folder) => (
                      <div
                        key={folder.id}
                        className="group flex items-center justify-between p-2.5 rounded-xl bg-slate-900/40 hover:bg-slate-900/80 border border-slate-850 transition"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <Folder className="w-3.5 h-3.5 text-purple-400 fill-purple-400/10 shrink-0" />
                          <span className="text-xs font-semibold text-slate-100 truncate block">
                            {folder.name}
                          </span>
                        </div>
                        {/* Actions: Always visible to resolve mobile limitations */}
                        <div className="flex items-center gap-1 shrink-0">
                          {/* Add chat inside folder */}
                          <button
                            onClick={() => openCreateChat(folder.id)}
                            className="p-1 hover:bg-slate-800 text-purple-400 hover:text-purple-300 rounded transition"
                            title="Add Chat Room to Folder"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                          {/* Rename */}
                          <button
                            onClick={() => openRenameFolder(folder.id, folder.name)}
                            className="p-1 hover:bg-slate-800 text-slate-350 hover:text-white rounded transition"
                            title="Rename folder"
                          >
                            <Edit2 className="w-3 h-3" />
                          </button>
                          {/* Delete */}
                          <button
                            onClick={() => openDeleteFolder(folder.id, folder.name)}
                            className="p-1 hover:bg-red-950/60 text-slate-400 hover:text-red-400 rounded transition"
                            title="Delete folder"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* HEADING 2: All Chats Section */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[11px] font-mono font-bold uppercase tracking-wider text-pink-400 px-1">
                  <span>Study Chats List</span>
                  <button
                    onClick={() => openCreateChat(null)}
                    className="p-2 hover:bg-pink-950/40 text-pink-400 hover:text-pink-300 rounded-lg transition"
                    title="Add Study Room"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                {sessions.length === 0 ? (
                  <div className="p-4 text-center bg-slate-900/30 border border-slate-900 rounded-2xl">
                    <span className="text-[11px] text-slate-400">No rooms available. Create a chat room!</span>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-[300px] overflow-y-auto custom-scrollbar pr-1">
                    {sessions.map((chat) => {
                      const associatedFolder = folders.find((f) => f.id === chat.folderId);
                      const isActive = activeChatId === chat.id;

                      return (
                        <div
                          key={chat.id}
                          className={`flex flex-col p-3 rounded-xl border transition cursor-pointer ${
                            isActive
                              ? "bg-purple-950/30 border-purple-500/40 text-white"
                              : "bg-slate-900/30 border-transparent hover:bg-slate-900/70 hover:border-slate-850 text-slate-200"
                          }`}
                          onClick={() => {
                            setActiveChatId(chat.id);
                            setActiveTab("studio");
                            setStudioWorkspace("voice");
                            setShowDashboard(false);
                            onClose();
                          }}
                        >
                          <div className="flex items-center justify-between gap-1.5">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <MessageSquare className="w-3.5 h-3.5 text-pink-400 shrink-0" />
                              <span className="text-xs font-semibold truncate block">
                                {chat.title}
                              </span>
                            </div>

                            {/* Actions bar for chat: Always visible */}
                            <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                              <button
                                onClick={() => openRenameChat(chat.id, chat.title)}
                                className="p-1 hover:bg-slate-800 text-slate-350 hover:text-white rounded transition"
                                title="Rename Study Room"
                              >
                                <Edit2 className="w-3 h-3" />
                              </button>
                              <button
                                onClick={() => setMoveTarget({ type: "chat", id: chat.id })}
                                className="p-1 hover:bg-slate-800 text-slate-350 hover:text-white rounded transition"
                                title="Move to Folder"
                              >
                                <Move className="w-3 h-3" />
                              </button>
                              <button
                                onClick={() => openDeleteChat(chat.id, chat.title)}
                                className="p-1 hover:bg-red-950/60 text-slate-400 hover:text-red-400 rounded transition"
                                title="Delete Room"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>

                          {/* Folder indicator */}
                          {associatedFolder && (
                            <div className="mt-1.5 self-start">
                              <span className="text-[9px] font-mono bg-purple-500/10 text-purple-300 px-1.5 py-0.5 rounded border border-purple-500/10 block">
                                🗂️ {associatedFolder.name}
                              </span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

            </div>

            {/* Layout Footer Details */}
            <div className="p-4 border-t border-purple-500/10 text-[10px] font-mono text-slate-400" style={{ backgroundColor: "#0b0c16" }}>
              <div className="flex justify-between items-center mb-1">
                <span>Active Directories:</span>
                <span className="font-bold text-purple-400">{folders.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Total Chat Rooms:</span>
                <span className="font-bold text-pink-400">{sessions.length}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* RECLASSIFICATION MODAL */}
      {moveTarget && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-51 font-sans">
          <div className="bg-[#0b0c16] border border-purple-500/20 max-w-sm w-full rounded-2xl p-5 shadow-2xl text-slate-100 relative">
            <h3 className="text-sm font-bold text-slate-100 mb-3 flex items-center gap-1.5">
              <Move className="w-4 h-4 text-purple-400" />
              Reclassify Item Destination
            </h3>

            <p className="text-xs text-slate-440 mb-3.5 leading-relaxed">
              Select parent folder below to reorganize this study room:
            </p>

            <div className="max-h-48 overflow-y-auto space-y-1 mb-4 p-2 bg-slate-900/50 border border-slate-800 rounded-xl custom-scrollbar">
              <button
                onClick={() => handleMoveItem(null)}
                className="w-full text-left py-2 px-3 rounded-lg text-xs font-semibold text-purple-300 hover:bg-slate-850 transition flex items-center gap-1.5 border-b border-slate-800/40"
              >
                <Folder className="w-3.5 h-3.5" />
                Root (Unclassified / No Folder)
              </button>

              {folders.map((f) => (
                <button
                  key={f.id}
                  onClick={() => handleMoveItem(f.id)}
                  className="w-full text-left py-2 px-3 rounded-lg text-xs text-slate-300 hover:bg-slate-850 transition flex items-center gap-1.5"
                >
                  <ChevronRight className="w-3 h-3 text-slate-500" />
                  <Folder className="w-3.5 h-3.5 text-purple-400 fill-purple-400/5 shrink-0" />
                  <span className="truncate">{f.name}</span>
                </button>
              ))}
            </div>

            <div className="flex items-center justify-end">
              <button
                onClick={() => setMoveTarget(null)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-bold rounded-xl transition cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* UNIVERSAL CUSTOM MODAL FOR FLAWLESS IFRAME INTERACTIONS */}
      {modalType && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-52 font-sans animate-fade-in text-slate-100">
          <form
            onSubmit={handleModalSubmit}
            className="bg-[#0b0c16] border border-purple-500/20 max-w-sm w-full rounded-2xl p-5 shadow-2xl space-y-4"
          >
            <div>
              <h3 className="text-sm font-bold text-slate-100">
                {modalType === "create_folder" && "Create Course Folder"}
                {modalType === "rename_folder" && "Rename Folder Directory"}
                {modalType === "delete_folder" && "Confirm Folder Deletion"}
                {modalType === "create_chat" && "Create New Study Chat"}
                {modalType === "rename_chat" && "Rename Study Room"}
                {modalType === "delete_chat" && "Delete Confirmation"}
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                {modalType === "delete_folder" && `This deletes folder "${modalInput}" and leaves its chats as standalone rooms.`}
                {modalType === "delete_chat" && `Are you absolutely sure you want to delete room "${modalInput}"?`}
                {modalType === "create_folder" && "Create a directory curriculum subject to segment your active sessions."}
                {modalType === "create_chat" && "Start a brand new artificial intelligence dialogue curriculum partner."}
                {modalType === "rename_folder" && "Provide a new name for this folder:"}
                {modalType === "rename_chat" && "Provide a new title for this chat room:"}
              </p>
            </div>

            {/* Content inputs */}
            {modalType !== "delete_folder" && modalType !== "delete_chat" && (
              <div>
                <input
                  type="text"
                  required
                  value={modalInput}
                  onChange={(e) => setModalInput(e.target.value)}
                  className="w-full bg-slate-900/90 border border-slate-800 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-purple-500 focus:outline-none text-white font-medium"
                  placeholder={
                    modalType.includes("folder")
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
                  setModalType(null);
                  setModalTargetId("");
                  setModalInput("");
                  setModalExtra(null);
                }}
                className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-350 hover:text-white rounded-xl text-xs font-bold transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className={`px-4 py-1.5 rounded-xl text-xs font-bold text-white transition cursor-pointer ${
                  modalType.includes("delete")
                    ? "bg-red-650 hover:bg-red-550 shadow-md shadow-red-950/20"
                    : "bg-purple-650 hover:bg-purple-550 shadow-md shadow-purple-950/20"
                }`}
              >
                {modalType.includes("delete") ? "Delete" : "Save"}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
