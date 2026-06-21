export interface Message {
  id: string;
  role: "user" | "assistant";
  text: string;
  hasVoice?: boolean;
  isVoiceInput?: boolean;
  attachment?: {
    type: "pdf" | "camera" | "gallery" | "link" | "canvas";
    name: string;
    dataUrl?: string;
  };
}

export interface ChatSession {
  id: string;
  title: string;
  lastMessage: string;
  time: string;
  unread?: boolean;
  messages: Message[];
  folderId?: string | null; // null or undefined means root level
}

export interface QuizQuestion {
  text: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface QuizData {
  title: string;
  description: string;
  questions: QuizQuestion[];
}

export interface Flashcard {
  front: string;
  back: string;
  hint: string;
  status?: "unlearned" | "easy" | "hard" | "mastered";
}

export interface FlashcardsData {
  title: string;
  cards: Flashcard[];
}

export interface MindMapNode {
  id: string;
  label: string;
  description: string;
}

export interface NotesSummaryData {
  title: string;
  summary: string;
  keyPoints: string[];
  actionItems: string[];
  mindMapNodes: MindMapNode[];
}

export type ModelSpeedMode = "Fast" | "Pro" | "Ultra" | "Elite";

export interface Folder {
  id: string;
  name: string;
  parentId: string | null; // null means root folder level
}
