// VoiceRecorder.tsx - Author: Minikuee Kasaona
import React, { useRef, useState } from "react";
import { Button } from "primereact/button";
import { Toast } from "primereact/toast";
import { FormDataType } from "./ApplicantForm";

interface VoiceRecorderProps {
  onTranscript: (text: string) => void;
  onStatusChange: (status: string) => void;
  onStop?: () => void;
  onFieldsParsed?: (fields: Partial<FormDataType>) => void;
}

const VoiceRecorder: React.FC<VoiceRecorderProps> = ({ onTranscript, onStatusChange, onStop, onFieldsParsed }) => {
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const toast = useRef<Toast>(null);
  const [isRecording, setIsRecording] = useState(false);

  const parseLiveFields = (text: string) => {
    const newData: Partial<FormDataType> = {};
    const fullNameMatch = text.match(/(?:full name is|my name is)\s+([A-Za-z\s]+)/i);
    if (fullNameMatch) newData.fullname = fullNameMatch[1].trim();
    const placeMatch = text.match(/place of birth is\s+([A-Za-z\s]+)/i);
    if (placeMatch) newData.placeOfBirth = placeMatch[1].trim();
    const serviceMatch = text.match(/(?:service needed is|sellers needed is)\s+([A-Za-z\s]+)/i);
    if (serviceMatch) newData.service = serviceMatch[1].trim();
    const genderMatch = text.match(/(?:gender is|agenda is)\s+([A-Za-z]+)/i);
    if (genderMatch) newData.gender = genderMatch[1].trim();
    const dobMatch = text.match(/date of birth is\s+(.+)/i);
    if (dobMatch) {
      const dateStr = dobMatch[1].replace(/(\d+)(st|nd|rd|th)/gi, "$1").trim();
      const parsedDate = new Date(dateStr);
      if (!isNaN(parsedDate.getTime())) newData.dob = new Date(parsedDate.getTime() - parsedDate.getTimezoneOffset() * 60000);
    }
    if (Object.keys(newData).length > 0 && onFieldsParsed) onFieldsParsed(newData);
  };

  const startRecording = () => {
    const SpeechRecognitionClass = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognitionClass) {
      toast.current?.show({ severity: "warn", summary: "Not Supported", detail: "Your browser does not support Speech Recognition" });
      return;
    }

    const recognition = new SpeechRecognitionClass();
    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = true;
    recognitionRef.current = recognition;

    let finalTranscript = "";

    recognition.onstart = () => { setIsRecording(true); onStatusChange("⏳ Recording in progress… Start talking!"); };
    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interimTranscript = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const chunk = event.results[i][0].transcript;
        if (event.results[i].isFinal) finalTranscript += chunk + " ";
        else interimTranscript += chunk;
      }
      const liveTranscript = finalTranscript + interimTranscript;
      onTranscript(liveTranscript);
      parseLiveFields(liveTranscript);
    };

    recognition.onend = () => { setIsRecording(false); onStop?.(); onStatusChange("🛑 Recognition ended."); };
    recognition.start();
    onStatusChange("✅ Recognition started. Listening for input...");
  };

  const stopRecording = () => { recognitionRef.current?.stop(); onStatusChange("🛑 Stop button pressed"); };

  return (
    <div className="flex space-x-2 mb-4">
      <Toast ref={toast} />
      <Button label={isRecording ? "Stop Recording" : "Start Recording"} className={isRecording ? "bg-red-500 hover:bg-red-500/40" : "bg-green-500 hover:bg-green-500/40"} onClick={isRecording ? stopRecording : startRecording} />
    </div>
  );
};

export default VoiceRecorder;
