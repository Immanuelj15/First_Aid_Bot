import React, { useEffect, useState, useRef } from 'react';

const Metronome = ({ active }) => {
  const [isOnBeat, setIsOnBeat] = useState(false);
  const audioCtxRef = useRef(null);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (active) {
      audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
      const bpm = 110;
      const intervalMs = 60000 / bpm;

      const playBeep = () => {
        if (!audioCtxRef.current) return;
        
        setIsOnBeat(true);
        setTimeout(() => setIsOnBeat(false), 100);

        const osc = audioCtxRef.current.createOscillator();
        const gainNode = audioCtxRef.current.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, audioCtxRef.current.currentTime);
        
        gainNode.gain.setValueAtTime(1, audioCtxRef.current.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtxRef.current.currentTime + 0.1);
        
        osc.connect(gainNode);
        gainNode.connect(audioCtxRef.current.destination);
        
        osc.start();
        osc.stop(audioCtxRef.current.currentTime + 0.1);
      };

      intervalRef.current = setInterval(playBeep, intervalMs);
      
      // Play first beat immediately
      playBeep();
      
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (audioCtxRef.current) audioCtxRef.current.close();
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (audioCtxRef.current) audioCtxRef.current.close();
    };
  }, [active]);

  if (!active) return null;

  return (
    <div className={`metronome-flash ${isOnBeat ? 'active' : ''}`}>
      <div className="metronome-text">
        <span style={{ fontSize: '48px' }}>🫀</span><br/>
        COMPRESS TO THE BEAT
      </div>
    </div>
  );
};

export default Metronome;
