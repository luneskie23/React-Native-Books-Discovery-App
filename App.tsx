import React from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { RootNavigator } from './src/app/navigation/RootNavigator';
import { store } from './src/app/store';
import { ThemeProvider, useTheme } from './src/shared/theme/ThemeContext';

const AppShell: React.FC = () => {
  const { theme } = useTheme();

  return (
    <>
      <StatusBar
        barStyle={theme.isDark ? 'light-content' : 'dark-content'}
      />
      <RootNavigator />
    </>
  );
};

export function App(): React.JSX.Element {
  return (
    <SafeAreaProvider>
      <Provider store={store}>
        <ThemeProvider>
          <AppShell />
        </ThemeProvider>
      </Provider>
    </SafeAreaProvider>
  );
}

export default App;
