import React, { useState } from 'react';
import { Send } from 'lucide-react';

const InputArea = ({ onSendMessage, isLoading }) => {
  const [text, setText] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (text.trim() && !isLoading) {
      onSendMessage(text);
      setText('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="input-area glass-panel">
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Describe the emergency... (e.g. 'My friend is bleeding heavily')"
        disabled={isLoading}
      />
      <button type="submit" disabled={isLoading || !text.trim()}>
        <Send size={18} />
      </button>
    </form>
  );
};

export default InputArea;
