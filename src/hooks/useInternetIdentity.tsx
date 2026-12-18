import React, { createContext, useContext, useState } from 'react';
import { PrincipalId } from '../backend';

interface Identity {
  getPrincipal: () => PrincipalId;
}

interface InternetIdentityContextValue {
  identity: Identity | null;
  loginStatus: 'idle' | 'initializing' | 'logging-in';
  login: () => Promise<void>;
  clear: () => Promise<void>;
}

const STORAGE_KEY = 'siddhiworld-session';

const InternetIdentityContext = createContext<InternetIdentityContextValue>({
  identity: null,
  loginStatus: 'idle',
  login: async () => {},
  clear: async () => {},
});

function makeIdentity(principalStr: string): Identity {
  const principal = new PrincipalId(principalStr);
  return { getPrincipal: () => principal };
}

export function InternetIdentityProvider({ children }: { children: React.ReactNode }) {
  const [identity, setIdentity] = useState<Identity | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? makeIdentity(saved) : null;
    } catch {
      return null;
    }
  });
  const [loginStatus, setLoginStatus] = useState<'idle' | 'initializing' | 'logging-in'>('idle');

  const login = async () => {
    setLoginStatus('logging-in');
    const id = 'siddhi7921-user-principal';
    try {
      localStorage.setItem(STORAGE_KEY, id);
    } catch {
      // ignore storage errors
    }
    setIdentity(makeIdentity(id));
    setLoginStatus('idle');
  };

  const clear = async () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setIdentity(null);
  };

  return (
    <InternetIdentityContext.Provider value={{ identity, loginStatus, login, clear }}>
      {children}
    </InternetIdentityContext.Provider>
  );
}

export function useInternetIdentity() {
  return useContext(InternetIdentityContext);
}
