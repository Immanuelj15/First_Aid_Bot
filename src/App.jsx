import React, { useState, useEffect } from 'react';
import { Activity } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import VoiceInterface from './components/VoiceInterface';
import EmergencyGrid from './components/EmergencyGrid';
import Metronome from './components/Metronome';
import { getGroqChat } from './utils/groq';

const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY || "";

function App() {
  const [language, setLanguage] = useState('en');
  const [currentInstruction, setCurrentInstruction] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [chatSession, setChatSession] = useState(null);
  const [isCPR, setIsCPR] = useState(false);
  
  // State for step-by-step navigation
  const [steps, setSteps] = useState([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  useEffect(() => {
    try {
      const session = getGroqChat(GROQ_API_KEY);
      setChatSession(session);
    } catch (error) {
      console.error("Failed to initialize chat:", error);
    }
    
    return () => window.speechSynthesis.cancel();
  }, []);

  const speakText = (text, langCode) => {
    window.speechSynthesis.cancel(); 
    
    const cleanText = text.replace(/[*#_\[\]]/g, '');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = langCode === 'ta' ? 'ta-IN' : 'en-US';
    utterance.rate = 0.9;
    
    const voices = window.speechSynthesis.getVoices();
    if (langCode === 'ta') {
      const tamilVoice = voices.find(v => v.lang.includes('ta'));
      if (tamilVoice) utterance.voice = tamilVoice;
    }
    window.speechSynthesis.speak(utterance);
  };

  const triggerSOS = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        const { latitude, longitude } = position.coords;
        const mapsLink = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
        const msg = encodeURIComponent(`EMERGENCY! I need help immediately at this location: ${mapsLink}`);
        // Default to India 108 if Tamil, 911 otherwise, as an SMS fallback
        const emergencyNumber = language === 'ta' ? '108' : '911';
        window.location.href = `sms:${emergencyNumber}?body=${msg}`;
      }, () => {
        // Fallback if no location
        const emergencyNumber = language === 'ta' ? '108' : '911';
        window.location.href = `tel:${emergencyNumber}`;
      });
    } else {
      const emergencyNumber = language === 'ta' ? '108' : '911';
      window.location.href = `tel:${emergencyNumber}`;
    }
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
    
    // Split remaining text into steps for GPS-style navigation
    // Splitting by numbered list items or periods
    const stepArray = text.split(/(?:\d+\.\s|(?<=[.!?])\s+(?=[A-Z]))/).filter(s => s.trim().length > 0);
    
    return { urgent, quick, mainText: text, steps: stepArray };
  };

  const handleInput = async (text, base64Image = null) => {
    if (!chatSession) return;
    
    // Check if the user is just saying "next" or "done" to advance step
    const lowerText = text.toLowerCase().trim();
    if (steps.length > 0 && (lowerText.includes('next') || lowerText.includes('done') || lowerText.includes('okay') || lowerText.includes('அடுத்து') || lowerText.includes('சரி'))) {
      if (currentStepIndex < steps.length - 1) {
        const nextIdx = currentStepIndex + 1;
        setCurrentStepIndex(nextIdx);
        speakText(steps[nextIdx], language);
      }
      return;
    }
    
    // Metronome trigger logic
    if (lowerText.includes('heart') || lowerText.includes('cpr') || lowerText.includes('இதய') || lowerText.includes('நெஞ்சு')) {
      setIsCPR(true);
    } else {
      setIsCPR(false);
    }
    
    setCurrentInstruction(null);
    setSteps([]);
    setCurrentStepIndex(0);
    setIsLoading(true);

    try {
      let botText = "";
      if (!navigator.onLine) {
        // Use Offline Static Database
        const { getOfflineResponse } = await import('./utils/offlineDatabase');
        botText = getOfflineResponse(text, language);
      } else {
        // Use Groq API
        botText = await chatSession.sendMessage(text, base64Image);
      }
      
      const processed = processResponse(botText);
      
      setCurrentInstruction(processed);
      setSteps(processed.steps);
      
      let speechString = "";
      if (processed.urgent) speechString += "URGENT WARNING: " + processed.urgent + ". ";
      if (processed.quick) speechString += "QUICK ACTION: " + processed.quick + ". ";
      
      // Speak urgent, quick, and FIRST step
      if (processed.steps.length > 0) {
        speechString += "Step 1: " + processed.steps[0] + ". Say NEXT when ready.";
      } else {
        speechString += processed.mainText;
      }
      
      speakText(speechString, language);
      
    } catch (error) {
      console.error("Error:", error);
      setCurrentInstruction({
        mainText: language === 'ta' 
          ? "மன்னிக்கவும், பிழை ஏற்பட்டுள்ளது."
          : "Sorry, I encountered an error."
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
      <Metronome active={isCPR} />
      
      <header className="header" style={{ position: 'relative', zIndex: 10 }}>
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
        <div className="instruction-view" style={{ position: 'relative', zIndex: 10 }}>
          <button className="back-btn" onClick={() => {
            setCurrentInstruction(null);
            setSteps([]);
            setIsCPR(false);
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
          
          {steps.length > 0 ? (
            <div className="instruction-text markdown-content">
              <h3>{language === 'en' ? `Step ${currentStepIndex + 1} of ${steps.length}` : `படி ${currentStepIndex + 1} / ${steps.length}`}</h3>
              <p><ReactMarkdown>{steps[currentStepIndex]}</ReactMarkdown></p>
              
              {currentStepIndex < steps.length - 1 && (
                <div style={{ marginTop: '20px', color: '#ffcc00' }}>
                  🎤 {language === 'en' ? 'Say "NEXT" to continue, or tap the mic.' : '"அடுத்து" என்று சொல்லவும்'}
                  <VoiceInterface language={language} onSpeechResult={handleInput} />
                </div>
              )}
            </div>
          ) : (
            currentInstruction.mainText && (
              <div className="instruction-text markdown-content">
                <ReactMarkdown>{currentInstruction.mainText}</ReactMarkdown>
              </div>
            )
          )}
        </div>
      ) : (
        <div style={{ 
          position: 'relative', 
          zIndex: 10, 
          display: 'flex', 
          flexDirection: 'column', 
          flex: 1, 
          justifyContent: 'space-between',
          paddingBottom: '120px', /* Space for SOS button */
          paddingTop: '32px'
        }}>
          <div>
            <EmergencyGrid language={language} onSelectEmergency={(text) => handleInput(text)} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', paddingBottom: '20px' }}>
            <VoiceInterface language={language} onSpeechResult={handleInput} />
          </div>
        </div>
      )}
      
      {!currentInstruction && (
        <button className="sos-btn" onClick={triggerSOS}>
          🚨 {language === 'ta' ? 'அவசர உதவி அழைப்பு' : 'SOS - CALL AMBULANCE'}
        </button>
      )}
    </div>
  );
}

export default App;
