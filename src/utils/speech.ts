import { soundFX } from './soundEffects';

/**
 * Utility for Text-to-Speech pronunciation using Web Speech API
 */
export const speakWord = (
  text: string, 
  slowRate: boolean = false, 
  options?: { playEffectOnEnd?: boolean; onEnd?: () => void }
) => {
  if (!('speechSynthesis' in window)) {
    console.warn("Trình duyệt không hỗ trợ đọc âm thanh (Speech Synthesis).");
    return;
  }

  // Cancel any ongoing speech
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-US';
  utterance.rate = slowRate ? 0.6 : 0.9; // Slow rate for kids, or standard rate
  utterance.pitch = 1.0;

  // Play subtle completion chime when word finishes speaking
  utterance.onend = () => {
    if (options?.playEffectOnEnd !== false) {
      soundFX.playSpeechCompletionChime();
    }
    if (options?.onEnd) {
      options.onEnd();
    }
  };

  // Try to pick a natural US English voice if available
  const voices = window.speechSynthesis.getVoices();
  const enVoice = voices.find(v => v.lang.startsWith('en') && (v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Samantha') || v.name.includes('US')));
  if (enVoice) {
    utterance.voice = enVoice;
  }

  window.speechSynthesis.speak(utterance);
};

