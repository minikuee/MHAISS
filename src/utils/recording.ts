// src/utils/recording.ts
import React from "react";

export const startRecording = (
  recognitionRef: React.MutableRefObject<SpeechRecognition | null>,
  setTranslationStatus: React.Dispatch<React.SetStateAction<string>>
) => {
  const SpeechRecognitionClass = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognitionClass) {
    setTranslationStatus("⚠️ Speech Recognition not supported");
    return;
  }

  const recognition = new SpeechRecognitionClass();
  recognition.lang = "en-US";
  recognition.continuous = true;
  recognition.interimResults = true;

  setTranslationStatus(""); // clear previous text

  recognition.onstart = () => {
    setTranslationStatus("🎙 Recording started...");
  };

  recognition.onresult = (event: SpeechRecognitionEvent) => {
    let transcript = "";
    for (let i = event.resultIndex; i < event.results.length; i++) {
      transcript += event.results[i][0].transcript + " ";
    }
    setTranslationStatus(transcript.trim()); // live speech stored
  };

  recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
    setTranslationStatus(`⚠️ Error: ${event.error}`);
  };

  recognition.onend = () => {
    setTranslationStatus((prev) => prev + "\n🛑 Recording stopped. Ready to process transcription.");
  };

  recognition.start();
  recognitionRef.current = recognition;
};

export const stopRecording = (
  recognitionRef: React.MutableRefObject<SpeechRecognition | null>
) => {
  if (recognitionRef.current) {
    recognitionRef.current.stop();
    recognitionRef.current = null;
  }
};
