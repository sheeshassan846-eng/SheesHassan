import React, { useEffect, useState } from "react";

interface AudioWaveformProps {
  isPlaying: boolean;
  onFinishedPlaying?: () => void;
  textToSpeak?: string;
  onSetPlaying?: (playing: boolean) => void;
}

export default function AudioWaveform({
  isPlaying,
  onFinishedPlaying,
  textToSpeak,
  onSetPlaying,
}: AudioWaveformProps) {
  const [synth, setSynth] = useState<SpeechSynthesis | null>(null);
  const [utterance, setUtterance] = useState<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      setSynth(window.speechSynthesis);
    }
  }, []);

  // Set up speech utterance when text or speech context changes
  useEffect(() => {
    if (!synth || !textToSpeak) return;

    // Stop previous speech
    synth.cancel();

    // Clean text by stripping markdown codes and tags
    const cleanText = textToSpeak
      .replace(/[#*`_$~()[\]]/g, "")
      .replace(/Listen/gi, "")
      .trim();

    const newUtterance = new SpeechSynthesisUtterance(cleanText);
    
    // Attempt to pick a premium warm English voice or fallback
    const voices = synth.getVoices();
    const targetVoice = voices.find(
      (v) =>
        (v.name.includes("Google") || v.name.includes("Natural")) &&
        v.lang.startsWith("en")
    ) || voices.find((v) => v.lang.startsWith("en"));
    
    if (targetVoice) {
      newUtterance.voice = targetVoice;
    }
    
    newUtterance.rate = 1.05; // Slightly faster natural pacing
    newUtterance.pitch = 1.02; // Warm friendly tone

    newUtterance.onend = () => {
      if (onSetPlaying) onSetPlaying(false);
      if (onFinishedPlaying) onFinishedPlaying();
    };

    newUtterance.onerror = () => {
      if (onSetPlaying) onSetPlaying(false);
    };

    setUtterance(newUtterance);

    return () => {
      synth.cancel();
    };
  }, [synth, textToSpeak]);

  // Handle playing state changes
  useEffect(() => {
    if (!synth || !utterance) return;

    if (isPlaying) {
      synth.cancel();
      synth.speak(utterance);
    } else {
      synth.cancel();
    }
  }, [isPlaying, utterance, synth]);

  // Waveform Bar count
  const bars = Array.from({ length: 24 });

  return (
    <div className="flex items-center gap-[3px] h-12 bg-white px-4 py-2.5 rounded-2xl border border-black/10 min-w-[140px] md:min-w-[200px] shadow-sm" id="audio-waveform-container">
      {bars.map((_, i) => {
        // Randomize delays and durations for a beautiful organic look
        const duration = 0.5 + Math.random() * 0.8;
        const delay = Math.random() * 0.5;
        
        return (
          <div
            key={i}
            className="w-[3.5px] rounded-full bg-gradient-to-t from-[#5A5A40] via-[#858564] to-[#B5838D]"
            style={{
              height: isPlaying ? "85%" : "20%",
              animation: isPlaying ? `wave-pulse-height ${duration}s infinite ease-in-out` : "none",
              animationDelay: isPlaying ? `${delay}s` : "0s",
              opacity: isPlaying ? 1.0 : 0.4,
              transition: "height 0.3s ease, opacity 0.3s ease",
            }}
          />
        );
      })}
    </div>
  );
}
