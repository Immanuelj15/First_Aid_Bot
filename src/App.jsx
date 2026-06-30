import React, { useState, useEffect } from 'react';
import { Activity } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import VoiceInterface from './components/VoiceInterface';
import EmergencyGrid from './components/EmergencyGrid';
import { getGroqChat } from './utils/groq';

const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY || "";

function App() {
  const [language, setLanguage] = useState('en');
  const [currentInstruction, setCurrentInstruction] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [chatSession, setChatSession] = useState(null);

  useEffect(() => {
    try {
      const session = getGroqChat(GROQ_API_KEY);
      setChatSession(session);
    } catch (error) {
      console.error("Failed to initialize chat:", error);
    }
    
    // Cleanup TTS on unmount
    return () => window.speechSynthesis.cancel();
  }, []);

  const speakText = (text, langCode) => {
    window.speechSynthesis.cancel(); // Stop any current speech
    
    // Strip markdown characters before speaking
    const cleanText = text.replace(/[*#_\[\]]/g, '');
    
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = langCode === 'ta' ? 'ta-IN' : 'en-US';
    utterance.rate = 0.9; // Slightly slower for clarity
    
    // Try to find a native voice if possible
    const voices = window.speechSynthesis.getVoices();
    if (langCode === 'ta') {
      const tamilVoice = voices.find(v => v.lang.includes('ta'));
      if (tamilVoice) utterance.voice = tamilVoice;
    }

    window.speechSynthesis.speak(utterance);
  };

  const processResponse = (rawText) => {
    let text = rawText;
    let urgent = null;
    let quick = null;

    const warningMatch = text.match(/\*\*\[URGENT WARNING\]\*\*(.*?)(?=\*\*\[QUICK ACTION\]\*\*|\n\n|$)/s);
    if (warningMatch) {
      urgent = warningMatch[1].trim();
      text = text.replace(/\*\*\[URGENT WARNING\]\*\*(.*?)(?=\*\*\[QUICK ACTION\]\*\*|\n\n|$)/s, '').trim();
    }

    const actionMatch = text.match(/\*\*\[QUICK ACTION\]\*\*(.*?)(?=\n\n|$)/s);
    if (actionMatch) {
      quick = actionMatch[1].trim();
      text = text.replace(/\*\*\[QUICK ACTION\]\*\*(.*?)(?=\n\n|$)/s, '').trim();
    }
    
    return { urgent, quick, mainText: text };
  };

  const handleInput = async (text) => {
    if (!chatSession) return;
    
    setCurrentInstruction(null); // Clear previous
    setIsLoading(true);

    try {
      const botText = await chatSession.sendMessage(text);
      const processed = processResponse(botText);
      
      setCurrentInstruction(processed);
      
      // Construct speech string (urgent first, then quick action, then details)
      let speechString = "";
      if (processed.urgent) speechString += "URGENT WARNING: " + processed.urgent + ". ";
      if (processed.quick) speechString += "QUICK ACTION: " + processed.quick + ". ";
      speechString += processed.mainText;
      
      speakText(speechString, language);
      
    } catch (error) {
      console.error("Error:", error);
      setCurrentInstruction({
        mainText: language === 'ta' 
          ? "மன்னிக்கவும், பிழை ஏற்பட்டுள்ளது. உங்கள் இணைய இணைப்பை சரிபார்க்கவும்."
          : "Sorry, I encountered an error. Please check your internet connection."
      });
    } finally {
      setIsLoading(false);
    }
  };

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'en' ? 'ta' : 'en');
    window.speechSynthesis.cancel();
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1>
          <Activity size={40} />
          FirstAid-AI
        </h1>
        <button className="lang-toggle" onClick={toggleLanguage}>
          {language === 'en' ? 'தமிழ்' : 'English'}
        </button>
      </header>
      
      {isLoading ? (
        <div className="loader">
          {language === 'en' ? 'ANALYZING EMERGENCY...' : 'பகுப்பாய்வு செய்கிறது...'}
        </div>
      ) : currentInstruction ? (
        <div className="instruction-view">
          <button className="back-btn" onClick={() => {
            setCurrentInstruction(null);
            window.speechSynthesis.cancel();
          }}>
            ← {language === 'en' ? 'BACK / STOP AUDIO' : 'பின்திரும்பு / ஒலியை நிறுத்து'}
          </button>
          
          {currentInstruction.urgent && (
            <div className="urgent-alert">
              ⚠️ URGENT / அவசரம் <br/><br/>
              <ReactMarkdown>{currentInstruction.urgent}</ReactMarkdown>
            </div>
          )}
          
          {currentInstruction.quick && (
            <div className="quick-action-alert">
              ⚡ QUICK ACTION / துரித செயல் <br/><br/>
              <ReactMarkdown>{currentInstruction.quick}</ReactMarkdown>
            </div>
          )}
          
          {currentInstruction.mainText && (
            <div className="instruction-text markdown-content">
              <ReactMarkdown>{currentInstruction.mainText}</ReactMarkdown>
            </div>
          )}
        </div>
      ) : (
        <>
          <EmergencyGrid language={language} onSelectEmergency={handleInput} />
          <VoiceInterface language={language} onSpeechResult={handleInput} />
        </>
      )}
    </div>
  );
}

export default App;
