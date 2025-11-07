// src/components/VoiceForm.tsx
import React, { useRef, useState } from "react";
import { Toast } from "primereact/toast";
import { Button } from "primereact/button";
import VoiceRecorder from "./VoiceRecorder";

interface FormData {
  fullname: string;
  dob: string; // ISO string for simplicity
  placeOfBirth: string;
  gender: string;
  service: string;
}

const VoiceForm: React.FC = () => {
  const toast = useRef<Toast>(null);
  const [transcript, setTranscript] = useState<string>("");
  const [formData, setFormData] = useState<FormData>({
    fullname: "",
    dob: "",
    placeOfBirth: "",
    gender: "",
    service: "",
  });
  const [statusMessage, setStatusMessage] = useState("🌍 Waiting for audio input...");

  // Safe extraction: returns undefined if not found
  const extractField = (text: string, keyword: string): string | undefined => {
    const regex = new RegExp(`${keyword}\\s+is\\s+([^\\.]+)`, "i"); // up to period
    const match = text.match(regex);
    return match ? match[1].trim() : undefined;
  };

  const parseTranscriptText = (text: string) => {
    console.log("⚙️ Parsing transcript for autofill:", text);

    const newData: Partial<FormData> = {};

    newData.fullname = extractField(text, "full name") || formData.fullname;
    if (newData.fullname) console.log("✅ Mapped fullname:", newData.fullname);

    newData.placeOfBirth = extractField(text, "place of birth") || formData.placeOfBirth;
    if (newData.placeOfBirth) console.log("✅ Mapped placeOfBirth:", newData.placeOfBirth);

    newData.gender = extractField(text, "gender") || formData.gender;
    if (newData.gender) console.log("✅ Mapped gender:", newData.gender);

    newData.service = extractField(text, "service needed") || formData.service;
    if (newData.service) console.log("✅ Mapped service:", newData.service);

    const dobExtract = extractField(text, "date of birth");
    newData.dob = dobExtract || formData.dob;
    if (dobExtract) console.log("✅ Mapped dob:", dobExtract);

    setFormData((prev) => ({
      ...prev,
      fullname: newData.fullname!,
      placeOfBirth: newData.placeOfBirth!,
      gender: newData.gender!,
      service: newData.service!,
      dob: newData.dob!,
    }));
  };

  const handleSubmit = () => {
    console.log("🚀 Submitting form data:", formData);
    toast.current?.show({
      severity: "success",
      summary: "Form Submitted",
      detail: "✅ Form data parsed successfully (not saved)",
    });
  };

  return (
    <div className="voice-form p-4 max-w-md mx-auto border rounded-lg shadow-md">
      <Toast ref={toast} />
      <h2 className="text-xl font-semibold mb-4 text-center">Voice Input Birth Form</h2>

      <VoiceRecorder
        onTranscript={setTranscript}
        onStatusChange={setStatusMessage}
        onStop={() => parseTranscriptText(transcript)}
      />

      <p className="mt-3 text-sm text-gray-600">{statusMessage}</p>

      <p className="mt-3 text-sm text-gray-600">
        Live Transcription: <br /> {transcript}
      </p>

      <div className="space-y-3 mt-3">
        {[
          { label: "Full Name", value: formData.fullname },
          { label: "Date of Birth", value: formData.dob },
          { label: "Place of Birth", value: formData.placeOfBirth },
          { label: "Gender", value: formData.gender },
          { label: "Service Needed", value: formData.service },
        ].map((field) => (
          <div className="flex bg-red-400 items-center gap-2" key={field.label}>
            <label>{field.label}:</label>
            <input
              type={field.label === "Date of Birth" ? "date" : "text"}
              value={field.value}
              readOnly
              className="flex-1 border p-1 rounded"
            />
          </div>
        ))}
      </div>

      <Button
        label="Submit Form"
        icon="pi pi-check"
        className="p-button-success mt-3"
        onClick={handleSubmit}
      />
    </div>
  );
};

export default VoiceForm;
