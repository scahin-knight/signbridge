import React, { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext(null);

const DEFAULT_STATE = {
  user: null,
  points: 0,
  streak: 0,
  completedAlphabets: [],
  completedWords: [],
  completedSentences: [],
  unlockedLevels: ['alphabets'], // words and sentences unlock progressively
  darkMode: true,
};

export function AppProvider({ children }) {
  const [state, setState] = useState(() => {
    const saved = localStorage.getItem('signbridge_state');
    if (saved) {
      try {
        return { ...DEFAULT_STATE, ...JSON.parse(saved) };
      } catch {
        return DEFAULT_STATE;
      }
    }
    return DEFAULT_STATE;
  });

  // Persist state to localStorage
  useEffect(() => {
    localStorage.setItem('signbridge_state', JSON.stringify(state));
  }, [state]);

  const addPoints = (pts) => {
    setState(prev => ({ ...prev, points: prev.points + pts }));
  };

  const incrementStreak = () => {
    setState(prev => ({ ...prev, streak: prev.streak + 1 }));
  };

  const resetStreak = () => {
    setState(prev => ({ ...prev, streak: 0 }));
  };

  const completeAlphabet = (letter) => {
    setState(prev => {
      const completed = prev.completedAlphabets.includes(letter)
        ? prev.completedAlphabets
        : [...prev.completedAlphabets, letter];

      // Unlock words if at least 10 alphabets completed
      const levels = [...prev.unlockedLevels];
      if (completed.length >= 10 && !levels.includes('words')) {
        levels.push('words');
      }

      return { ...prev, completedAlphabets: completed, unlockedLevels: levels };
    });
  };

  const completeWord = (word) => {
    setState(prev => {
      const completed = prev.completedWords.includes(word)
        ? prev.completedWords
        : [...prev.completedWords, word];

      // Unlock sentences if at least 5 words completed
      const levels = [...prev.unlockedLevels];
      if (completed.length >= 5 && !levels.includes('sentences')) {
        levels.push('sentences');
      }

      return { ...prev, completedWords: completed, unlockedLevels: levels };
    });
  };

  const completeSentence = (sentence) => {
    setState(prev => ({
      ...prev,
      completedSentences: prev.completedSentences.includes(sentence)
        ? prev.completedSentences
        : [...prev.completedSentences, sentence],
    }));
  };

  const setUser = (user) => {
    setState(prev => ({ ...prev, user }));
  };

  const logout = () => {
    localStorage.removeItem('signbridge_token');
    setState(prev => ({ ...prev, user: null }));
  };

  const resetProgress = () => {
    setState(DEFAULT_STATE);
    localStorage.removeItem('signbridge_token');
  };

  const value = {
    ...state,
    addPoints,
    incrementStreak,
    resetStreak,
    completeAlphabet,
    completeWord,
    completeSentence,
    setUser,
    logout,
    resetProgress,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}
