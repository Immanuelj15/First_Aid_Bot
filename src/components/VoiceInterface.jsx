import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff } from 'lucide-react';

const VoiceInterface = ({ language, onSpeechResult }) => {
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(() => {
    // Check for browser support
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      
      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        onSpeechResult(transcript);
        setIsListening(false);
      };

      recognition.onerror = (event) => {
        console.error("Speech recognition error", event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, [onSpeechResult]);

  // Update language when toggle changes
  useEffect(() => {
    if (recognitionRef.current) {
      // ta-IN for Tamil, en-US for English
      recognitionRef.current.lang = language === 'ta' ? 'ta-IN' : 'en-US';
    }
  }, [language]);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert("Voice recognition is not supported in this browser. Please use Chrome.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      // Cancel any ongoing speech synthesis before listening
      window.speechSynthesis.cancel();
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  return (
    <div className="voice-container">
      <button 
        className={`mic-btn ${isListening ? 'listening' : ''}`}
        onClick={toggleListening}
        aria-label={isListening ? "Listening..." : "Tap to Speak"}
      >
        {isListening ? <Mic size={60} /> : <MicOff size={60} />}
      </button>
      <div className={`mic-hint ${isListening ? 'listening-hint' : ''}`}>
        {isListening 
          ? (language === 'ta' ? 'கவனிக்கிறேன்...' : 'Listening...') 
          : (language === 'ta' ? 'பேச அழுத்தவும்' : 'TAP TO SPEAK')}
      </div>
    </div>
  );
};

export default VoiceInterface;
