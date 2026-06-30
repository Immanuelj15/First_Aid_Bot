// Deep, heavily detailed static database for OFFLINE mode
// Used when navigator.onLine is false

export const getOfflineResponse = (query, language) => {
  const lowerQuery = query.toLowerCase();

  // HEARTS / CPR
  if (lowerQuery.includes('heart') || lowerQuery.includes('cpr') || lowerQuery.includes('இதய') || lowerQuery.includes('நெஞ்சு')) {
    if (language === 'ta') {
      return `**[URGENT WARNING]** இது மாரடைப்பாக இருக்கலாம். உடனடியாக அவசர சேவையை அழைக்கவும்.
**[QUICK ACTION]** நபரை தட்டையான தரையில் படுக்க வைக்கவும்.

1. நபர் மூச்சு விடுகிறாரா என்பதை சரிபார்க்கவும்.
2. அவர் சுவாசிக்கவில்லை என்றால், உடனே CPR ஆரம்பிக்கவும்.
3. நெஞ்சின் நடுவில் உங்கள் கைகளை ஒன்றன் மேல் ஒன்றாக வைக்கவும்.
4. வேகமாக மற்றும் ஆழமாக அழுத்தவும்.
5. இந்த பீப் சத்தத்திற்கு ஏற்ப அழுத்தவும்.`;
    }
    return `**[URGENT WARNING]** This may be a cardiac arrest. Call emergency services immediately.
**[QUICK ACTION]** Lay the person flat on their back on a hard surface.

1. Check if the person is breathing or responding.
2. If they are not breathing, begin CPR immediately.
3. Place the heel of one hand in the center of their chest, and your other hand on top.
4. Push hard and fast, at least 2 inches deep.
5. Compress perfectly in time with this metronome beat.`;
  }

  // BLEEDING
  if (lowerQuery.includes('bleed') || lowerQuery.includes('இரத்த')) {
    if (language === 'ta') {
      return `**[URGENT WARNING]** கடுமையான இரத்தப்போக்கு உயிருக்கு ஆபத்தானது.
**[QUICK ACTION]** காயத்தின் மீது நேராக, பலமாக அழுத்தம் கொடுக்கவும்.

1. சுத்தமான துணியை வைத்து காயத்தை அழுத்தவும்.
2. இரத்தப்போக்கு நிற்கவில்லை என்றால், அழுத்துவதை நிறுத்த வேண்டாம்.
3. காயம்பட்ட பகுதியை இதயத்தின் மட்டத்திற்கு மேலே உயர்த்தவும்.`;
    }
    return `**[URGENT WARNING]** Severe bleeding can be life-threatening if not stopped.
**[QUICK ACTION]** Apply direct, hard pressure to the wound instantly.

1. Grab a clean cloth, towel, or shirt and press it firmly into the wound.
2. Do not remove the cloth if it soaks through; just add another on top.
3. Elevate the injured area above the heart if possible.`;
  }

  // CHOKING
  if (lowerQuery.includes('chok') || lowerQuery.includes('மூச்சு') || lowerQuery.includes('புரை')) {
    if (language === 'ta') {
      return `**[URGENT WARNING]** நபரால் மூச்சு விட முடியாவிட்டால் மூச்சுத் திணறல் என்று அர்த்தம்.
**[QUICK ACTION]** உடனடியாக முதுகில் 5 முறை பலமாக தட்டவும்.

1. நபரின் பின்னால் நிற்கவும்.
2. அவரை சற்று முன்னோக்கி வளைத்து, முதுகில் 5 முறை தட்டவும்.
3. தொண்டையில் அடைப்பு நீங்கவில்லை என்றால், வயிற்றில் 5 முறை பலமாக அழுத்தவும் (Heimlich Maneuver).`;
    }
    return `**[URGENT WARNING]** Complete airway blockage is an extreme emergency.
**[QUICK ACTION]** Perform 5 back blows immediately.

1. Stand behind the person and lean them slightly forward.
2. Give 5 firm back blows between their shoulder blades using the heel of your hand.
3. If the blockage doesn't clear, give 5 quick upward abdominal thrusts (Heimlich Maneuver).`;
  }

  // BURNS
  if (lowerQuery.includes('burn') || lowerQuery.includes('தீ') || lowerQuery.includes('சுட்')) {
    if (language === 'ta') {
      return `**[QUICK ACTION]** எரிந்த பகுதியை குளிர்ந்த ஓடும் தண்ணீரில் 20 நிமிடம் வைக்கவும்.

1. ஐஸ், பற்பசை (toothpaste), அல்லது வெண்ணெய் தடவ வேண்டாம்.
2. குளிர்ந்த தண்ணீரில் காயத்தை குளிர்விக்கவும்.
3. குளிர்ந்த பிறகு, சுத்தமான துணியால் காயத்தை மூடி மருத்துவமனைக்கு செல்லவும்.`;
    }
    return `**[QUICK ACTION]** Run cool (not cold) water over the burn for at least 20 minutes.

1. DO NOT apply ice, toothpaste, or butter. This is a dangerous myth and will trap heat.
2. Remove any clothing or jewelry near the burn unless it is stuck to the skin.
3. Cover the burn loosely with sterile gauze or a clean plastic wrap.`;
  }

  // DEFAULT OFFLINE FALLBACK
  if (language === 'ta') {
    return `**[URGENT WARNING]** நீங்கள் ஆஃப்லைனில் உள்ளீர்கள். இது ஒரு தீவிர அவசர நிலை என்றால், உடனடியாக மருத்துவ உதவியை அழைக்கவும் (108).
1. நபரை அமைதியாக வைத்திருக்கவும்.
2. பாதுகாப்பான இடத்தில் அவரை வைக்கவும்.
3. அவசர உதவி வரும் வரை அவருடன் இருக்கவும்.`;
  }
  return `**[URGENT WARNING]** You are currently OFFLINE. If this is a severe emergency, use the SOS button to call for help instantly.
1. Keep the person calm and still.
2. Ensure the environment is safe.
3. Wait for emergency services to arrive.`;
};
