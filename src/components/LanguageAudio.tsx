// src/components/LanguageAudio.tsx
import React, { useRef } from "react";
import { Toast } from "primereact/toast";

interface LanguageAudioProps {
  detectedLanguage: string; // e.g., 'otjiherero' or 'san'
}

const LanguageAudio: React.FC<LanguageAudioProps> = ({ detectedLanguage }) => {
  const toast = useRef<Toast>(null);

  // ✅ Map of language keys to audio file paths
  const languageAudios: { [key: string]: string } = {
    otjiherero: "/audio/otjiherero_instructions.mp3",
    san: "/audio/san_instructions.mp3",
  };

  const playLanguageAudio = () => {
    const matchedLang = detectedLanguage.toLowerCase().trim();

    if (matchedLang && languageAudios[matchedLang]) {
      const audio = new Audio(languageAudios[matchedLang]);
      audio.play();

      toast.current?.show({
        severity: "info",
        summary: "Language Detected",
        detail: `Playing ${matchedLang} instructions`,
      });
    } else {
      toast.current?.show({
        severity: "warn",
        summary: "Unknown Language",
        detail: `No audio available for "${detectedLanguage}"`,
      });
    }
  };

  return (
    <div className="language-audio flex flex-col items-center">
      <Toast ref={toast} />
      <button
        onClick={playLanguageAudio}
        className="p-button p-component p-button-primary"
      >
        🎧 Play Instructions
      </button>
    </div>
  );
};

export default LanguageAudio;
