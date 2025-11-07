// src/components/MultiLanguageVoiceGuide.jsx
import React, { useEffect, useRef } from "react";

const MultiLanguageVoiceGuide = () => {
  const recognitionRef = useRef(null);

  // Map language keywords to their audio file
  const instructionAudios = {
    english: "/audio/english_instructions.mp3",
    afrikaans: "/audio/afrikaans_instructions.mp3",
    otjiherero: "/audio/otjiherero_instructions.mp3",
    oshiwambo: "/audio/oshiwambo_instructions.mp3",
    rukwangali: "/audio/rukwangali_instructions.mp3",
    silozi: "/audio/silozi_instructions.mp3",
    khoekhoegowab: "/audio/khoekhoegowab_instructions.mp3",
    nama: "/audio/khoekhoegowab_instructions.mp3",
    san: "/audio/san_instructions.mp3",
    juhoan: "/audio/san_instructions.mp3",
  };

  const playInstruction = (langKey) => {
    const audioFile = instructionAudios[langKey];
    if (audioFile) {
      const audio = new Audio(audioFile);
      audio.play();
      console.log(`🎵 Playing ${langKey} instructions...`);
    }
  };

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("⚠️ Speech Recognition not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US"; // User speaks the language name in English
    recognition.continuous = true;
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      const transcript = event.results[event.results.length - 1][0].transcript
        .trim()
        .toLowerCase();
      console.log("🗣️ User said:", transcript);

      for (const langKey in instructionAudios) {
        if (transcript.includes(langKey)) {
          playInstruction(langKey);
          return;
        }
      }
    };

    recognition.onend = () => recognition.start(); // Restart recognition automatically
    recognition.start();
    recognitionRef.current = recognition;

    return () => recognition.stop();
  }, []);

  return (
    <div className="flex flex-col items-center justify-center p-4 mb-6 text-center bg-gray-100 rounded-md shadow-sm">
      <h2 className="text-xl font-bold mb-2">🎤 Speak Your Language</h2>
      <p className="text-gray-700">
        Say a language name — e.g., "Otjiherero", "San", or "Afrikaans". The
        instruction will play automatically.
      </p>
    </div>
  );
};

export default MultiLanguageVoiceGuide;
