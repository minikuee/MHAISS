// server.js
import express from "express";
import sql from "mssql";
import cors from "cors";
import multer from "multer";
import fs from "fs";

const app = express();
app.use(cors());
app.use(express.json());

// ================================
// 🎤 Multer config for local audio uploads
// ================================
const upload = multer({ dest: "uploads/" });

// ================================
// 🔗 SQL Server connection config
// ================================
const dbConfig = {
  user: "nprsAPITest",
  password: "nprs@2025",
  server: "172.16.5.104", // VPN-accessible IP
  database: "NPRSv4",
  options: {
    encrypt: false,
    trustServerCertificate: true,
  },
};

// ================================
// ✅ Verify applicant endpoint
// ================================
app.post("/api/verifyApplicant", async (req, res) => {
  const { fullname, birthDate } = req.body;

  if (!fullname || !birthDate) {
    return res.status(400).json({ message: "Missing fullname or birthDate" });
  }

  try {
    const pool = await sql.connect(dbConfig);
    const request = pool.request();

    // Clean inputs
    const cleanName = fullname.trim().toLowerCase();

    request.input("fullname", sql.NVarChar, cleanName);
    request.input("birthDate", sql.Date, birthDate);

    const query = `
      SELECT TOP 1 applicantCode, surname, fnames, birthDate
      FROM dbo.Applicant
      WHERE 
        LOWER(LTRIM(RTRIM(surname))) + ' ' + LOWER(LTRIM(RTRIM(fnames))) = @fullname
        AND CAST(birthDate AS DATE) = @birthDate
    `;

    const result = await request.query(query);

    if (result.recordset.length > 0) {
      res.json({
        exists: true,
        message: "✅ Applicant verified in NPRS database",
        record: result.recordset[0],
      });
    } else {
      res.json({
        exists: false,
        message: "❌ No matching applicant found",
      });
    }
  } catch (err) {
    console.error("SQL Error:", err);
    res.status(500).json({ message: "Database query failed" });
  }
});

// ================================
// 📝 Local Transcription (Mock)
// ================================
app.post("/api/transcribe", upload.single("audio"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "No audio file uploaded" });
  }

  try {
    // 🎧 Local processing simulation
    const mockTranscript = "John Doe born on 2000-01-01 in Windhoek";
    const extractedFields = {
      fullname: "John Doe",
      date_of_birth: "2000-01-01",
      place_of_birth: "Windhoek",
      service_needed: "Birth Certificate",
      gender: "Male",
    };

    // Optionally delete uploaded file after mock processing
    fs.unlink(req.file.path, () => {});

    res.json({
      transcript: mockTranscript,
      fields: extractedFields,
      message: "🗣️ Transcription done locally (no external API)",
    });
  } catch (err) {
    console.error("Transcription error:", err);
    res.status(500).json({ message: "Transcription failed" });
  }
});

// ================================
// 🚀 Start server
// ================================
const PORT = 5000;
app.listen(PORT, "0.0.0.0", () =>
  console.log(`✅ Server running locally on port ${PORT}`)
);
