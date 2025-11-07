// src/components/IdCardDisplay.tsx
import React from "react";
import { FormDataType } from "./ApplicantForm";

const IdCardDisplay: React.FC<{ data: FormDataType }> = ({ data }) => (
  <div className="mt-6 w-full sm:w-4/5 md:w-3/5 bg-white p-4 sm:p-6 rounded-lg shadow-md space-y-2">
    <h3 className="text-lg sm:text-xl font-semibold text-gray-800 text-center">
      Your ID Card
    </h3>
    <div><strong>Name:</strong> {data.fullname}</div>
    <div><strong>Place of Birth:</strong> {data.placeOfBirth}</div>
    <div><strong>Date of Birth:</strong> {data.dob?.toLocaleDateString("en-GB")}</div>
    <div><strong>Gender:</strong> {data.gender}</div>
  </div>
);

export default IdCardDisplay;
