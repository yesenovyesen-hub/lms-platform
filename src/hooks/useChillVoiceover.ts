import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export interface VoiceOption {
  voiceURI: string;
  name: string;
  lang: string;
  label: string;
}

export interface UseChillVoiceoverOptions {
  activeText: string | null;
  cueKey: string | null;
  isPlaying: boolean;
  speed: number;
}

export interface UseChillVoiceoverResult {
  isSupported: boolean;
  isMuted: boolean;
  toggleMute: () => void;
  volume: number;
  setVolume: (next: number) => void;
  voiceName: string;
  availableRuVoices: VoiceOption[];
  selectedVoiceUri: string;
  setSelectedVoiceUri: (uri: string) => void;
  isSpeaking: boolean;
  ambientOn: boolean;
  toggleAmbient: () => void;
}

interface AmbientGraph {
  ctx: AudioContext;
  masterGain: GainNode;
  oscillators: OscillatorNode[];
}

function isRussianVoice(voice: SpeechSynthesisVoice): boolean {
  const lang = (voice.lang || '').toLowerCase();
  const name = (voice.name || '').toLowerCase();
  return lang.startsWith('ru') || name.includes('русск') || name.includes('russian');
}

function rankRuVoice(voice: SpeechSynthesisVoice): number {
  const name = voice.name || '';
  let score = 0;

  if (/natural/i.test(name)) score += 120;
  if (/google\s*русск/i.test(name)) score += 95;
  else if (/google/i.test(name)) score += 60;
  if (/online/i.test(name)) score += 65;

  if (/svetlana|светлана|dmitry|дмитрий|dariya|дарья/i.test(name)) score += 45;
  if (/milena|милена|yuri|юрий|katya|катя|maxim|tatyana/i.test(name)) score += 35;

  if (!voice.localService) score += 20;
  if (/irina|ирина|pavel|павел|espeak|festival/i.test(name)) score -= 35;

  return score;
}

function formatVoiceLabel(name: string): string {
  const cleaned = name
    .replace(/^Microsoft\s+/i, '')
    .replace(/\s*-\s*Russian\s*\(Russia\)$/i, '')
    .replace(/\s*Desktop$/i, '')
    .replace(/\s*Online\s*\(Natural\)/i, ' Natural')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned || name;
}

function normalizeForSpeech(text: string): string {
  return text.replace(/->/g, ' в ').replace(/\s+/g, ' ').trim();
}

function getAudioContextCtor(): typeof AudioContext | null {
  if (typeof window === 'undefined') return null;
  const win = window as Window & { webkitAudioContext?: typeof AudioContext };
  return window.AudioContext ?? win.webkitAudioContext ?? null;
}

export function useChillVoiceover({
  activeText,
  cueKey,
  isPlaying,
  speed,
}: UseChillVoiceoverOptions): UseChillVoiceoverResult {
  const isSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined';

  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolumeState] = useState(0.95);
  const [availableRuVoices, setAvailableRuVoices] = useState<VoiceOption[]>([]);
  const [selectedVoiceUri, setSelectedVoiceUri] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [ambientOn, setAmbientOn] = useState(false);

  const ruVoicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const speakTokenRef = useRef(0);
  const debounceTimerRef = useRef<number | null>(null);
  const activeUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const ambientRef = useRef<AmbientGraph | null>(null);

  const setVolume = useCallback((next: number) => {
    setVolumeState(Math.max(0, Math.min(1, next)));
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  const toggleAmbient = useCallback(() => {
    setAmbientOn((prev) => !prev);
  }, []);

  // Load and rank Russian voices (async voiceschanged supported)
  useEffect(() => {
    if (!isSupported) return;

    const loadVoices = () => {
      try {
        const allVoices = window.speechSynthesis.getVoices();
        const ruSorted = allVoices
          .filter(isRussianVoice)
          .sort((a, b) => {
            const diff = rankRuVoice(b) - rankRuVoice(a);
            if (diff !== 0) return diff;
            return a.name.localeCompare(b.name);
          });

        ruVoicesRef.current = ruSorted;
        const options: VoiceOption[] = ruSorted.map((v) => ({
          voiceURI: v.voiceURI,
          name: v.name,
          lang: v.lang,
          label: formatVoiceLabel(v.name),
        }));

        setAvailableRuVoices(options);
        setSelectedVoiceUri((prev) => {
          if (prev && options.some((opt) => opt.voiceURI === prev)) return prev;
          return options[0]?.voiceURI ?? '';
        });
      } catch {
        // speechSynthesis voice query failed gracefully
      }
    };

    loadVoices();
    const synth = window.speechSynthesis;
    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', loadVoices);
      return () => synth.removeEventListener('voiceschanged', loadVoices);
    }
    const prevHandler = synth.onvoiceschanged;
    synth.onvoiceschanged = loadVoices;
    return () => {
      synth.onvoiceschanged = prevHandler ?? null;
    };
  }, [isSupported]);

  // Synchronized speech synthesis playback
  useEffect(() => {
    speakTokenRef.current += 1;
    const token = speakTokenRef.current;

    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }

    if (!isSupported) {
      setIsSpeaking(false);
      return;
    }

    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore cancel errors
    }
    activeUtteranceRef.current = null;
    setIsSpeaking(false);

    if (!isPlaying || isMuted || !activeText || !activeText.trim()) {
      return;
    }

    const spokenText = normalizeForSpeech(activeText);

    // Small buffer avoids Chrome swallowing speak() right after cancel()
    // and smoothly coalesces rapid scrubber dragging.
    debounceTimerRef.current = window.setTimeout(() => {
      if (token !== speakTokenRef.current) return;
      try {
        const utterance = new SpeechSynthesisUtterance(spokenText);
        const chosenVoice =
          ruVoicesRef.current.find((v) => v.voiceURI === selectedVoiceUri) ??
          ruVoicesRef.current[0];

        if (chosenVoice) {
          utterance.voice = chosenVoice;
          utterance.lang = chosenVoice.lang || 'ru-RU';
        } else {
          utterance.lang = 'ru-RU';
        }

        // Slightly relaxed rate and warm pitch so narration stays chill & natural
        utterance.rate = Math.max(0.75, Math.min(1.6, Number((speed * 0.96).toFixed(2))));
        utterance.pitch = 0.98;
        utterance.volume = Math.max(0, Math.min(1, volume));

        utterance.onstart = () => {
          if (token === speakTokenRef.current) {
            setIsSpeaking(true);
          }
        };
        utterance.onend = () => {
          if (token === speakTokenRef.current) {
            setIsSpeaking(false);
            activeUtteranceRef.current = null;
          }
        };
        utterance.onerror = () => {
          if (token === speakTokenRef.current) {
            setIsSpeaking(false);
            activeUtteranceRef.current = null;
          }
        };

        activeUtteranceRef.current = utterance;
        window.speechSynthesis.speak(utterance);
      } catch {
        if (token === speakTokenRef.current) {
          setIsSpeaking(false);
        }
      }
    }, 45);

    return () => {
      speakTokenRef.current += 1;
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore cancel errors
      }
      activeUtteranceRef.current = null;
    };
  }, [activeText, cueKey, isPlaying, isMuted, speed, volume, selectedVoiceUri, isSupported]);

  // Teardown helper for Web Audio Lo-Fi chill ambient pad
  const stopAmbient = useCallback(() => {
    const graph = ambientRef.current;
    if (!graph) return;
    ambientRef.current = null;

    try {
      const now = graph.ctx.currentTime;
      graph.masterGain.gain.cancelScheduledValues(now);
      graph.masterGain.gain.setValueAtTime(Math.max(0.0001, graph.masterGain.gain.value), now);
      graph.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

      window.setTimeout(() => {
        for (const osc of graph.oscillators) {
          try {
            osc.stop();
            osc.disconnect();
          } catch {
            // already stopped
          }
        }
        try {
          void graph.ctx.close();
        } catch {
          // ignore close errors
        }
      }, 260);
    } catch {
      try {
        void graph.ctx.close();
      } catch {
        // ignore
      }
    }
  }, []);

  // Start/stop subtle Web Audio Lo-Fi warm pad (default OFF, zero external files)
  useEffect(() => {
    const shouldPlayAmbient = ambientOn && isPlaying && !isMuted;

    if (!shouldPlayAmbient) {
      stopAmbient();
      return;
    }

    if (ambientRef.current) return;

    const AudioCtx = getAudioContextCtor();
    if (!AudioCtx) return;

    try {
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(420, ctx.currentTime);
      filter.Q.setValueAtTime(0.7, ctx.currentTime);

      const masterGain = ctx.createGain();
      const targetGain = Math.max(0.004, Math.min(0.032, 0.024 * volume));
      masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
      masterGain.gain.linearRampToValueAtTime(targetGain, ctx.currentTime + 0.85);

      filter.connect(masterGain);
      masterGain.connect(ctx.destination);

      // Warm Cmaj7 chill pad chord (C3, G3, B3, E4)
      const chordVoices: Array<{ freq: number; type: OscillatorType; detune: number; gain: number }> = [
        { freq: 130.81, type: 'sine', detune: -3, gain: 0.36 },
        { freq: 196.0, type: 'triangle', detune: 2, gain: 0.2 },
        { freq: 246.94, type: 'sine', detune: -2, gain: 0.19 },
        { freq: 329.63, type: 'triangle', detune: 4, gain: 0.14 },
      ];

      const oscillators: OscillatorNode[] = [];

      for (const spec of chordVoices) {
        const osc = ctx.createOscillator();
        const voiceGain = ctx.createGain();
        osc.type = spec.type;
        osc.frequency.setValueAtTime(spec.freq, ctx.currentTime);
        osc.detune.setValueAtTime(spec.detune, ctx.currentTime);
        voiceGain.gain.setValueAtTime(spec.gain, ctx.currentTime);

        osc.connect(voiceGain);
        voiceGain.connect(filter);
        osc.start();
        oscillators.push(osc);
      }

      // Ultra-slow breathing LFO on filter cutoff
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.08, ctx.currentTime);
      lfoGain.gain.setValueAtTime(90, ctx.currentTime);
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();
      oscillators.push(lfo);

      ambientRef.current = { ctx, masterGain, oscillators };
    } catch {
      // Web Audio blocked or unavailable — fail silently
    }
  }, [ambientOn, isPlaying, isMuted, stopAmbient, volume]);

  // Adjust running ambient gain smoothly if volume changes
  useEffect(() => {
    const graph = ambientRef.current;
    if (!graph) return;
    try {
      const targetGain = Math.max(0.004, Math.min(0.032, 0.024 * volume));
      graph.masterGain.gain.setTargetAtTime(targetGain, graph.ctx.currentTime, 0.12);
    } catch {
      // ignore
    }
  }, [volume]);

  // Guaranteed cleanup on unmount
  useEffect(() => {
    return () => {
      stopAmbient();
      if (isSupported) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      }
    };
  }, [isSupported, stopAmbient]);

  const voiceName = useMemo(() => {
    if (!isSupported) return 'Только субтитры';
    const selected = availableRuVoices.find((v) => v.voiceURI === selectedVoiceUri);
    return selected?.label ?? 'Системный голос RU';
  }, [availableRuVoices, isSupported, selectedVoiceUri]);

  return {
    isSupported,
    isMuted,
    toggleMute,
    volume,
    setVolume,
    voiceName,
    availableRuVoices,
    selectedVoiceUri,
    setSelectedVoiceUri,
    isSpeaking,
    ambientOn,
    toggleAmbient,
  };
}
