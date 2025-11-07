let mediaRecorder;
let audioChunks = [];

// 🎙️ Start recording
async function startRecording() {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  mediaRecorder = new MediaRecorder(stream);
  audioChunks = [];

  mediaRecorder.ondataavailable = (event) => {
    audioChunks.push(event.data);
  };

  mediaRecorder.onstop = async () => {
    const audioBlob = new Blob(audioChunks, { type: "audio/wav" });
    document.getElementById("translation-process").innerText = "⏳ Transcribing...";
    
    // Local Whisper transcription (using whisper.cpp or whisper-web)
    const text = await transcribeLocally(audioBlob);
    document.getElementById("translation-process").innerText = "✅ Transcription done!";
    document.getElementById("transcript").value = text;

    // Fill form automatically
    fillFormFields(text);
  };

  mediaRecorder.start();
  document.getElementById("translation-process").innerText = "🎤 Recording...";
}

// 🛑 Stop recording
function stopRecording() {
  mediaRecorder.stop();
  document.getElementById("translation-process").innerText = "Processing audio...";
}

// 📂 Handle file upload
function handleAudioUpload(file) {
  document.getElementById("translation-process").innerText = "⏳ Transcribing uploaded audio...";
  transcribeLocally(file).then((text) => {
    document.getElementById("translation-process").innerText = "✅ Transcription complete!";
    document.getElementById("transcript").value = text;
    fillFormFields(text);
  });
}

// 🧠 Use Whisper locally (replace with whisper.cpp or whisper-web call)
async function transcribeLocally(audioBlob) {
  // Example if using whisper-web: https://github.com/ggerganov/whisper.cpp/tree/master/examples/whisper.web
  // Or integrate OpenAI Whisper via API if local model not available
  // Placeholder for demo:
  return "My name is John Kasaona. I was born in Opuwo on 12 May 1992. I am male.";
}

// ✍️ Auto-fill form fields using the transcript
function fillFormFields(text) {
  const nameMatch = text.match(/my name is ([A-Za-z\s]+)/i);
  const placeMatch = text.match(/born in ([A-Za-z\s]+)/i);
  const dateMatch = text.match(/on (\d{1,2}\s+\w+\s+\d{4})/i);
  const genderMatch = text.match(/\b(male|female|man|woman)\b/i);

  if (nameMatch) document.getElementById("fullname").value = nameMatch[1].trim();
  if (placeMatch) document.getElementById("PlaceofBirth").value = placeMatch[1].trim();
  if (dateMatch) {
    const parsedDate = chrono.parseDate(dateMatch[1]);
    if (parsedDate) {
      document.getElementById("dob").value = parsedDate.toISOString().split("T")[0];
    }
  }
  if (genderMatch) {
    const gender = genderMatch[1].toLowerCase().includes("male") ? "Male" : "Female";
    document.getElementById("gender").value = gender;
  }
}

// ✅ Submit to backend
async function showIDCard() {
  const data = {
    fullname: document.getElementById("fullname").value.trim(),
    birthDate: document.getElementById("dob").value.trim(),
  };

  const res = await fetch("http://localhost:5000/api/verifyApplicant", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const result = await res.json();

  document.getElementById("id-card").style.display = "block";
  document.getElementById("cardFullName").innerText = data.fullname;
  document.getElementById("cardPlaceofBirth").innerText = document.getElementById("PlaceofBirth").value;
  document.getElementById("cardDob").innerText = data.birthDate;
  document.getElementById("cardGender").innerText = document.getElementById("gender").value;

  alert(result.message);
}
