// App.tsx - Author: Minikuee Kasaona
import React, { useState } from "react";
import VoiceRecorder from "./components/VoiceRecorder";
import ApplicantForm, { FormDataType } from "./components/ApplicantForm";
import { InputText } from "primereact/inputtext";
import namibiaCoatOfArms from "./static/Coat_of_Arms_of_Namibia.png";
import TopPart from "./components/TopPart";

const App: React.FC = () => {
  const [formData, setFormData] = useState<FormDataType>({ fullname: "", placeOfBirth: "", service: "", dob: null, gender: null });
  const [transcript, setTranscript] = useState("");
  const [statusMessage, setStatusMessage] = useState("🌍 Waiting for audio input...");
  const [verifiedData, setVerifiedData] = useState<FormDataType | null>(null);

  const parseDate = (text: string): Date | null => {
    if (!text) return null;
    const cleaned = text.replace(/(\d+)(st|nd|rd|th)/gi, "$1").trim();
    const date = new Date(cleaned);
    if (isNaN(date.getTime())) return null;
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  };

  const parseTranscriptOnStop = () => {
    if (!transcript) return;
    const newData: Partial<FormDataType> = {};
    transcript.split(/\n|\.|,/).map(l => l.trim()).forEach(line => {
      const lower = line.toLowerCase();
      if (lower.startsWith("full name is") || lower.startsWith("my name is")) newData.fullname = line.replace(/^(full name is|my name is)/i, "").trim();
      else if (lower.startsWith("place of birth is")) newData.placeOfBirth = line.replace(/^place of birth is/i, "").trim();
      else if (lower.startsWith("service needed is") || lower.startsWith("sellers needed is")) newData.service = line.replace(/^(service needed is|sellers needed is)/i, "").trim();
      else if (lower.startsWith("gender is") || lower.startsWith("agenda is")) newData.gender = line.replace(/^(gender is|agenda is)/i, "").trim();
      else if (lower.startsWith("date of birth is")) newData.dob = parseDate(line.replace(/^date of birth is/i, "").trim());
    });
    setFormData(prev => ({ ...prev, ...newData }));
    setStatusMessage("✅ Recording stopped – form autofilled");
  };

  return (
    <div className="w-full min-h-screen flex justify-center items-center py-10">
    <div className="min-h-screen w-full md:w-1/2 bg-gray-100 px-6 md:px-0 flex flex-col items-center">
      <TopPart />
      <div className="flex flex-col items-center mb-6 mt-20">
        <img src={namibiaCoatOfArms} alt="Namibia Coat of Arms" className="w-24 mb-3" />
        <h1 className="text-3xl font-bold text-gray-800 text-center">MHAISS Voice-to-Form</h1>
      </div>

      <VoiceRecorder
        onTranscript={setTranscript}
        onStatusChange={setStatusMessage}
        onStop={parseTranscriptOnStop}
        onFieldsParsed={fields => setFormData(prev => ({ ...prev, ...fields }))}
      />

      <div className="w-full sm:w-4/5 md:w-4/5 mb-4">
        <label className="block text-gray-700 font-medium mb-1">📝 Transcript:</label>
        <InputText value={transcript} readOnly className="w-full" />
        <p className="mt-2 text-gray-700 text-center">{statusMessage}</p>
      </div>

      <ApplicantForm formData={formData} setFormData={setFormData} onVerified={setVerifiedData} />

      {verifiedData && (
        <div className="mt-4 p-4 border rounded shadow-md w-full sm:w-4/5 md:w-3/5 bg-white">
          <h2 className="text-lg font-bold mb-2">Verified ID Card</h2>
          <p>Full Name: {verifiedData.fullname}</p>
          <p>Date of Birth: {verifiedData.dob?.toDateString()}</p>
          <p>Place of Birth: {verifiedData.placeOfBirth}</p>
          <p>Gender: {verifiedData.gender}</p>
          <p>Service Needed: {verifiedData.service}</p>
        </div>
      )}
    </div>
    </div>
  );
};

export default App;
