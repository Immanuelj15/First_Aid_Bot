import React from 'react';
import ReactMarkdown from 'react-markdown';
import { AlertTriangle, Zap, Bot, User } from 'lucide-react';

const Message = ({ text, isUser }) => {
  // Parse special tags from the AI response
  let processedText = text;
  let urgentWarning = null;
  let quickAction = null;

  if (!isUser) {
    // Note: The regex assumes **[URGENT WARNING]** and **[QUICK ACTION]** are literal text from prompt
    const warningMatch = processedText.match(/\*\*\[URGENT WARNING\]\*\*(.*?)(?=\*\*\[QUICK ACTION\]\*\*|\n\n|$)/s);
    if (warningMatch) {
      urgentWarning = warningMatch[1].trim();
      processedText = processedText.replace(/\*\*\[URGENT WARNING\]\*\*(.*?)(?=\*\*\[QUICK ACTION\]\*\*|\n\n|$)/s, '').trim();
    }

    const actionMatch = processedText.match(/\*\*\[QUICK ACTION\]\*\*(.*?)(?=\n\n|$)/s);
    if (actionMatch) {
      quickAction = actionMatch[1].trim();
      processedText = processedText.replace(/\*\*\[QUICK ACTION\]\*\*(.*?)(?=\n\n|$)/s, '').trim();
    }
  }

  return (
    <div className={`msg-container animate-fade-in ${isUser ? 'msg-user-container' : 'msg-bot-container'}`}>
      {!isUser && (
        <div className="avatar bot-avatar">
          <Bot size={18} />
        </div>
      )}
      
      <div className={`msg-bubble glass-panel ${isUser ? 'msg-user' : 'msg-bot'}`}>
        
        {urgentWarning && (
          <div className="urgent-warning animate-pulse-danger">
            <div className="warning-header">
              <AlertTriangle size={18} />
              <span>URGENT WARNING</span>
            </div>
            <div className="markdown-content warning-text">
              <ReactMarkdown>{urgentWarning}</ReactMarkdown>
            </div>
          </div>
        )}

        {quickAction && (
          <div className="quick-action">
            <div className="action-header">
              <Zap size={18} />
              <span>10-SECOND QUICK ACTION</span>
            </div>
            <div className="markdown-content action-text">
              <ReactMarkdown>{quickAction}</ReactMarkdown>
            </div>
          </div>
        )}

        {processedText && (
          <div className="markdown-content">
            <ReactMarkdown>{processedText}</ReactMarkdown>
          </div>
        )}
      </div>

      {isUser && (
        <div className="avatar user-avatar">
          <User size={18} />
        </div>
      )}
    </div>
  );
};

export default Message;
