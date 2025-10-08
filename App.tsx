import { StripeTerminalProvider } from '@stripe/stripe-terminal-react-native';
import React from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import ShoppingCartScreen from './src/screen/ShoppingCart/ShoppingCartScreen';

// Create stack

// Stripe connection token memory store
let lastConnectionToken: string | null = null;

export const setStripeConnectionToken = (token: string): void => {
  lastConnectionToken = token;
  console.log('[Terminal] Connection token set (len):', token?.length ?? 0);
};

// Stripe token provider
const tokenProvider = async (): Promise<string> => {
  console.log(
    '[Terminal] tokenProvider requested. Have token:',
    Boolean(lastConnectionToken),
    'len:',
    lastConnectionToken?.length ?? 0,
  );

  if (!lastConnectionToken) {
    throw new Error(
      'Stripe Terminal connection token not set. Start a transaction first.',
    );
  }

  return lastConnectionToken;
};

const App = () => {
  return (
    <SafeAreaProvider>
      <SafeAreaView edges={['top', 'bottom']} style={styles.container}>
        <StripeTerminalProvider
          logLevel="verbose"
          tokenProvider={tokenProvider}
        >
          <ShoppingCartScreen />
        </StripeTerminalProvider>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

export default App;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'fff' },
});
