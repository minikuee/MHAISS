// src/utils/api.js
import axios from "axios";

// Helper to safely format the date string (handles DD/MM/YYYY or JS Date)
const formatDate = (dob) => {
  if (!dob) return "";
  try {
    if (typeof dob === "string") {
      const [day, month, year] = dob.split("/");
      return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
    }
    return `${dob.getFullYear()}-${String(dob.getMonth() + 1).padStart(2, "0")}-${String(dob.getDate()).padStart(2, "0")}`;
  } catch {
    return "";
  }
};

export const validateBirthInfo = async (data, toast) => {
  try {
    const payload = {
      fullName: data.fullname,
      dateOfBirth: formatDate(data.dob),
      placeOfBirth: data.PlaceofBirth, // Match your form field ID
      gender: data.gender,
      serviceNeeded: data.service,
    };

    const response = await axios.post("http://localhost:5000/api/verify-birth", payload, {
      headers: { "Content-Type": "application/json" },
    });

    if (!response.data.isValid) {
      toast?.current?.show({
        severity: "error",
        summary: "Validation Failed",
        detail: response.data.message || "Invalid birth information",
      });
      return false;
    }

    return true;
  } catch (error) {
    toast?.current?.show({
      severity: "error",
      summary: "Error",
      detail: "Birth validation failed: " + error.message,
    });
    return false;
  }
};

export const saveBirthRecord = async (data, toast) => {
  try {
    const payload = {
      fullName: data.fullname,
      dateOfBirth: formatDate(data.dob),
      placeOfBirth: data.PlaceofBirth,
      gender: data.gender,
      serviceNeeded: data.service,
    };

    const response = await axios.post("http://localhost:5000/api/save-birth-record", payload, {
      headers: { "Content-Type": "application/json" },
    });

    if (!response.data.success) {
      toast?.current?.show({
        severity: "error",
        summary: "Database Error",
        detail: response.data.message,
      });
      return false;
    }

    return true;
  } catch (error) {
    toast?.current?.show({
      severity: "error",
      summary: "Error",
      detail: "Failed to save birth record: " + error.message,
    });
    return false;
  }
};
