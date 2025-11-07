// src/components/VoiceForm.js
import React, { useRef, useState } from 'react';
import { validateBirthInfo } from '../utils/api';
import { Toast } from 'primereact/toast';
import { Button } from 'primereact/button';

const VoiceForm = () => {
  const recognitionRef = useRef(null);
  const toast = useRef(null);

  const [isRecording, setIsRecording] = useState(false);
  const [translationStatus, setTranslationStatus] = useState('');
  const [formData, setFormData] = useState({
    fullname: '',
    dob: null,
    placeOfBirth: '',
    gender: '',
    service: '',
  });

  // Map of languages to audio file paths
  const languageAudios = {
    otjiherero: '/audio/otjiherero_instructions.mp3',
    san: '/audio/san_instructions.mp3',
  };

  const playLanguageAudio = (language) => {
    const audioPath = languageAudios[language.toLowerCase()];
    if (audioPath) {
      const audio = new Audio(audioPath);
      audio.play();
    }
  };

  const startRecording = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setTranslationStatus('⚠️ Speech Recognition not supported');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onstart = () => {
      setTranslationStatus('🎙 Listening...');
      setIsRecording(true);
      recognitionRef.current = recognition;
    };

    recognition.onresult = (event) => {
      let transcript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript + ' ';
      }
      transcript = transcript.trim();
      setTranslationStatus(`📝 ${transcript}`);

      // Detect if user said a language name
      Object.keys(languageAudios).forEach((lang) => {
        if (transcript.toLowerCase().includes(lang)) {
          playLanguageAudio(lang);
        }
      });

      // Simple parsing example to auto-fill form fields
      // This can be replaced with your more advanced NLP logic
      if (!formData.fullname && transcript.match(/\b\w+ \w+\b/)) {
        setFormData((prev) => ({ ...prev, fullname: transcript }));
      } else if (!formData.placeOfBirth && transcript.match(/\b[A-Za-z]+\b/)) {
        setFormData((prev) => ({ ...prev, placeOfBirth: transcript }));
      }
    };

    recognition.onerror = (event) => {
      setTranslationStatus(`⚠️ Error: ${event.error}`);
      setIsRecording(false);
      toast.current?.show({
        severity: 'error',
        summary: 'Transcription Error',
        detail: event.error,
      });
    };

    recognition.onend = () => {
      if (isRecording) {
        recognition.start(); // auto-restart
      } else {
        setTranslationStatus('🛑 Recording stopped');
      }
    };

    recognition.start();
  };

  const stopRecording = () => {
    setIsRecording(false);
    recognitionRef.current?.stop();
  };

  const handleSubmit = async () => {
    if (!formData.fullname || !formData.dob) {
      toast.current?.show({
        severity: 'warn',
        summary: 'Incomplete Data',
        detail: 'Please capture all required information',
      });
      return;
    }

    const isValid = await validateBirthInfo(formData, toast);
    if (!isValid) return;

    toast.current?.show({
      severity: 'success',
      summary: 'Verified',
      detail: 'Birth information verified (no save)',
    });

    setFormData({
      fullname: '',
      dob: null,
      placeOfBirth: '',
      gender: '',
      service: '',
    });
    setTranslationStatus('');
  };

  return (
    <div className="voice-form">
      <Toast ref={toast} />
      <h2>Voice Input Birth Form</h2>

      <div>
        <label>Full Name:</label>
        <input type="text" value={formData.fullname} readOnly />
      </div>
      <div>
        <label>Date of Birth:</label>
        <input
          type="date"
          value={formData.dob ? formData.dob.toISOString().split('T')[0] : ''}
          readOnly
        />
      </div>
      <div>
        <label>Place of Birth:</label>
        <input type="text" value={formData.placeOfBirth} readOnly />
      </div>
      <div>
        <label>Gender:</label>
        <input type="text" value={formData.gender} readOnly />
      </div>
      <div>
        <label>Service Needed:</label>
        <input type="text" value={formData.service} readOnly />
      </div>

      <p>Status: {translationStatus}</p>

      <div className="buttons">
        <Button
          label={isRecording ? '🛑 Stop Recording' : '🎤 Start Recording'}
          icon={isRecording ? 'pi pi-stop-circle' : 'pi pi-microphone'}
          onClick={isRecording ? stopRecording : startRecording}
          className={`w-full sm:w-auto mb-3 ${
            isRecording ? 'p-button-danger bg-red-500' : 'p-button-primary bg-blue-500'
          } text-white`}
        />
        <Button label="Submit Form" icon="pi pi-check" onClick={handleSubmit} />
      </div>
    </div>
  );
};

export default VoiceForm;
