import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  ACTIVE_BLUE_VOICE_STORAGE_KEY,
  getActiveBlueVoiceLabel,
  setGlobalActiveBlueVoice,
  subscribeGlobalActiveBlueVoice,
} from '../lib/activeBlueVoiceStore';
import {
  resolveBlueVoiceName,
  type BlueVoiceLabel,
  type GeminiVoiceName,
} from '../types/horizon';

interface BlueVoiceContextValue {
  selectedBlueVoice: BlueVoiceLabel;
  activeGeminiVoice: GeminiVoiceName;
  setSelectedBlueVoice: (next: BlueVoiceLabel | GeminiVoiceName) => Promise<void>;
  registerCloudPersist: (
    handler: ((voiceName: GeminiVoiceName, label: BlueVoiceLabel) => Promise<void> | void) | null
  ) => void;
}

const BlueVoiceContext = createContext<BlueVoiceContextValue | null>(null);

export const BlueVoiceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [selectedBlueVoice, setSelectedBlueVoiceState] = useState<BlueVoiceLabel>(() =>
    getActiveBlueVoiceLabel()
  );
  const cloudPersistRef = useRef<
    ((voiceName: GeminiVoiceName, label: BlueVoiceLabel) => Promise<void> | void) | null
  >(null);

  useEffect(() => {
    const unsub = subscribeGlobalActiveBlueVoice((label) => {
      setSelectedBlueVoiceState(label);
    });
    const onStorage = (e: StorageEvent) => {
      if (e.key === ACTIVE_BLUE_VOICE_STORAGE_KEY && e.newValue) {
        setGlobalActiveBlueVoice(e.newValue, { persistStorage: false });
      }
    };
    window.addEventListener('storage', onStorage);
    return () => {
      unsub();
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const registerCloudPersist = useCallback(
    (
      handler: ((voiceName: GeminiVoiceName, label: BlueVoiceLabel) => Promise<void> | void) | null
    ) => {
      cloudPersistRef.current = handler;
    },
    []
  );

  const setSelectedBlueVoice = useCallback(async (next: BlueVoiceLabel | GeminiVoiceName) => {
    const label = setGlobalActiveBlueVoice(next, { persistStorage: true });
    setSelectedBlueVoiceState(label);
    const geminiVoice = resolveBlueVoiceName(label);
    if (cloudPersistRef.current) {
      await cloudPersistRef.current(geminiVoice, label);
    }
  }, []);

  const activeGeminiVoice = resolveBlueVoiceName(selectedBlueVoice);

  return (
    <BlueVoiceContext.Provider
      value={{
        selectedBlueVoice,
        activeGeminiVoice,
        setSelectedBlueVoice,
        registerCloudPersist,
      }}
    >
      {children}
    </BlueVoiceContext.Provider>
  );
};

export function useBlueVoice(): BlueVoiceContextValue {
  const ctx = useContext(BlueVoiceContext);
  if (!ctx) {
    throw new Error('useBlueVoice must be used inside BlueVoiceProvider');
  }
  return ctx;
}
