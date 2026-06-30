import React, { useRef, useEffect } from 'react';
import Message from './Message';

const ChatBox = ({ messages, isLoading }) => {
  const endOfMessagesRef = useRef(null);

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  return (
    <div className="chat-box glass-panel">
      {messages.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center opacity-50 h-full" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', height: '100%', opacity: 0.6 }}>
          <p style={{ marginBottom: '10px' }}>No emergencies reported yet.</p>
          <p style={{ fontSize: '14px' }}>I am bilingual (English/Tamil). Ask me for first aid help.</p>
        </div>
      ) : (
        messages.map((msg, idx) => (
          <Message key={idx} text={msg.text} isUser={msg.isUser} />
        ))
      )}
      
      {isLoading && (
        <div className="msg-container msg-bot-container animate-fade-in">
          <div className="avatar bot-avatar">...</div>
          <div className="msg-bubble msg-bot glass-panel">
            <div className="typing-indicator" style={{ display: 'flex', gap: '4px', alignItems: 'center', height: '24px' }}>
              <div style={{ width: '8px', height: '8px', background: 'white', borderRadius: '50%', animation: 'fadeInUp 0.5s infinite alternate' }}></div>
              <div style={{ width: '8px', height: '8px', background: 'white', borderRadius: '50%', animation: 'fadeInUp 0.5s infinite alternate 0.2s' }}></div>
              <div style={{ width: '8px', height: '8px', background: 'white', borderRadius: '50%', animation: 'fadeInUp 0.5s infinite alternate 0.4s' }}></div>
            </div>
          </div>
        </div>
      )}
      <div ref={endOfMessagesRef} />
    </div>
  );
};

export default ChatBox;
