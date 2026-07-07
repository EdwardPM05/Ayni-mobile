import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface ModeContextType {
  activeMode: 'client' | 'professional';
  setActiveMode: (mode: 'client' | 'professional') => void;
  canSwitchToProfessional: boolean;
  kycStatus: 'pending' | 'verified' | 'rejected' | null;
}

const ModeContext = createContext<ModeContextType | undefined>(undefined);

export function ModeProvider({ children }: { children: React.ReactNode }) {
  const { user, isProfessional, kycStatus } = useAuth();
  const [activeMode, setActiveModeState] = useState<'client' | 'professional'>('client');

  useEffect(() => {
    const loadMode = async () => {
      if (user) {
        const savedMode = await AsyncStorage.getItem('activeMode');
        if (savedMode && (savedMode === 'client' || savedMode === 'professional')) {
          if (savedMode === 'professional' && isProfessional && kycStatus === 'verified') {
            setActiveModeState('professional');
          } else {
            setActiveModeState('client');
          }
        } else {
          setActiveModeState(user.activeMode);
        }
      }
    };
    loadMode();
  }, [user, isProfessional, kycStatus]);

  const setActiveMode = async (mode: 'client' | 'professional') => {
    if (mode === 'professional' && (!isProfessional || kycStatus !== 'verified')) {
      return;
    }
    
    setActiveModeState(mode);
    await AsyncStorage.setItem('activeMode', mode);
  };

  const canSwitchToProfessional = isProfessional && kycStatus === 'verified';

  return (
    <ModeContext.Provider value={{
      activeMode,
      setActiveMode,
      canSwitchToProfessional,
      kycStatus,
    }}>
      {children}
    </ModeContext.Provider>
  );
}

export function useMode() {
  const context = useContext(ModeContext);
  if (context === undefined) {
    throw new Error('useMode must be used within a ModeProvider');
  }
  return context;
}