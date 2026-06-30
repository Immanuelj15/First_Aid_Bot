import React from 'react';

const emergencies = [
  { id: 'bleeding', icon: '🩸', labelEn: 'Bleeding', labelTa: 'இரத்தக்கசிவு', promptEn: 'I am bleeding heavily', promptTa: 'இரத்தம் அதிகமாக கசிகிறது' },
  { id: 'heart', icon: '🫀', labelEn: 'Heart', labelTa: 'இதய வலி', promptEn: 'Someone might be having a heart attack', promptTa: 'நெஞ்சு வலி, மாரடைப்பு போல உள்ளது' },
  { id: 'choking', icon: '🗣️', labelEn: 'Choking', labelTa: 'புரைக்கேறல்', promptEn: 'Someone is choking and cannot breathe', promptTa: 'தொண்டையில் ஏதோ சிக்கிக்கொண்டது, மூச்சு விட முடியவில்லை' },
  { id: 'burns', icon: '🔥', labelEn: 'Burns', labelTa: 'தீக்காயம்', promptEn: 'I have a severe burn', promptTa: 'கடுமையான தீக்காயம் ஏற்பட்டுள்ளது' }
];

const EmergencyGrid = ({ language, onSelectEmergency }) => {
  return (
    <div className="emergency-grid">
      {emergencies.map((em) => (
        <button 
          key={em.id} 
          className="grid-btn"
          onClick={() => onSelectEmergency(language === 'ta' ? em.promptTa : em.promptEn)}
        >
          <span style={{ fontSize: '64px' }}>{em.icon}</span>
          <span>{language === 'ta' ? em.labelTa : em.labelEn}</span>
        </button>
      ))}
    </div>
  );
};

export default EmergencyGrid;
