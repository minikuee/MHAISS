// src/components/ApplicantForm.tsx
import React, { useRef } from "react";
import { InputText } from "primereact/inputtext";
import { Calendar } from "primereact/calendar";
import { Dropdown } from "primereact/dropdown";
import { Button } from "primereact/button";
import { Toast } from "primereact/toast";
import axios from "axios";
import { saveBirthRecord } from "../utils/api";

export interface FormDataType {
  fullname: string;
  placeOfBirth: string;
  service: string;
  dob: Date | null;
  gender: string | null;
}

interface ApplicantFormProps {
  formData: FormDataType;
  setFormData: React.Dispatch<React.SetStateAction<FormDataType>>;
  onVerified: (data: FormDataType) => void;
}

const API_BASE_URL = "http://localhost:5000";

const ApplicantForm: React.FC<ApplicantFormProps> = ({
  formData,
  setFormData,
  onVerified,
}) => {
  const toast = useRef<Toast>(null);

  const genderOptions = [
    { label: "Select Gender", value: null },
    { label: "Male", value: "Male" },
    { label: "Female", value: "Female" },
    { label: "Other", value: "Other" },
  ];

  // ✅ Normalize date to YYYY-MM-DD (ignores timezone offset)
  const formatDateForBackend = (date: Date | null) => {
    if (!date) return null;
    const offset = date.getTimezoneOffset();
    const correctedDate = new Date(date.getTime() - offset * 60000);
    return correctedDate.toISOString().split("T")[0];
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.fullname || !formData.dob) {
      toast.current?.show({
        severity: "warn",
        summary: "Missing Data",
        detail: "Please fill in Full Name and Date of Birth",
      });
      return;
    }

    // ✅ Clean input before sending
    const payload = {
      fullname: formData.fullname.trim().toLowerCase(), // normalize case + spaces
      birthDate: formatDateForBackend(formData.dob),
    };

    console.log("🟢 Submitting verification request:", payload);

    try {
      const response = await axios.post(`${API_BASE_URL}/api/verifyApplicant`, payload, {
        headers: { "Content-Type": "application/json" },
        timeout: 10000, // extended timeout
      });

      console.log("🟢 Response from backend:", response.data);

      if (response.data.exists) {
        toast.current?.show({
          severity: "success",
          summary: "Record Found",
          detail: "✅ Birth record verified",
        });
        onVerified(formData);
       // await saveBirthRecord(formData, toast);
      } else {
        toast.current?.show({
          severity: "warn",
          summary: "Record Not Found",
          detail: "❌ No matching record in database",
        });
      }
    } catch (error: any) {
      toast.current?.show({
        severity: "error",
        summary: "Network Error",
        detail:
          error.response?.data?.message ||
          error.message ||
          "Could not connect to the backend.",
      });
      console.error("🔴 Network/Backend Error:", error);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full sm:w-4/5 md:w-4/5 space-y-10 bg-white p-4 sm:p-6 rounded-lg shadow-md"
    >
      <Toast ref={toast} />

      {(["fullname", "placeOfBirth", "service"] as (keyof FormDataType)[]).map((field) => (
        <div key={field}>
          <label className="block text-gray-700 font-medium mb-1">
            {field === "fullname"
              ? "Full Name"
              : field === "placeOfBirth"
              ? "Place of Birth"
              : "Service Needed"}
            :
          </label>
          <InputText
            value={(formData[field] as string) || ""}
            onChange={(e) => setFormData({ ...formData, [field]: e.target.value })}
            className="w-full"
            placeholder={
              field === "fullname"
                ? "Enter your full name"
                : field === "placeOfBirth"
                ? "Enter your place of birth"
                : "Enter the service needed"
            }
          />
        </div>
      ))}

      <div>
        <label className="block text-gray-700 font-medium mb-1">Date of Birth:</label>
        <Calendar
          value={formData.dob}
          onChange={(e) =>
            setFormData({ ...formData, dob: e.value instanceof Date ? e.value : null })
          }
          dateFormat="yy-mm-dd"
          placeholder="YYYY-MM-DD"
          className="w-full"
        />
      </div>

      <div>
        <label className="block text-gray-700 font-medium mb-1">Gender:</label>
        <Dropdown
          value={formData.gender}
          options={genderOptions}
          onChange={(e) => setFormData({ ...formData, gender: e.value as string })}
          className="w-full border border-gray-300 rounded-md"
        />
      </div>

      <Button
        type="submit"
        label="✅ Submit"
        className="w-full bg-green-500 hover:bg-green-600 text-white"
      />
    </form>
  );
};

export default ApplicantForm;
