import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useColorScheme } from 'react-native';
import { getStoredJson, setStoredJson } from '../storage/asyncStorage';
import { AppTheme, createTheme } from './tokens';

const THEME_PREFERENCE_KEY = '@readlist/theme_mode';

export type ThemeMode = 'light' | 'dark';

interface ThemeContextValue {
  theme: AppTheme;
  mode: ThemeMode;
  toggleTheme: () => void;
  setThemeMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const systemScheme = useColorScheme();
  const [mode, setMode] = useState<ThemeMode>(
    systemScheme === 'dark' ? 'dark' : 'light',
  );

  useEffect(() => {
    let mounted = true;
    getStoredJson<ThemeMode>(THEME_PREFERENCE_KEY).then(savedMode => {
      if (mounted && (savedMode === 'light' || savedMode === 'dark')) {
        setMode(savedMode);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const setThemeMode = useCallback((nextMode: ThemeMode) => {
    setMode(nextMode);
    setStoredJson(THEME_PREFERENCE_KEY, nextMode).catch(() => {});
  }, []);

  const toggleTheme = useCallback(() => {
    setMode(prev => {
      const next: ThemeMode = prev === 'dark' ? 'light' : 'dark';
      setStoredJson(THEME_PREFERENCE_KEY, next).catch(() => {});
      return next;
    });
  }, []);

  const theme = useMemo(() => createTheme(mode === 'dark'), [mode]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      mode,
      toggleTheme,
      setThemeMode,
    }),
    [theme, mode, toggleTheme, setThemeMode],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
};

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}
