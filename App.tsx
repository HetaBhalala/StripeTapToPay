import React, { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { Provider } from 'react-redux';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StripeTerminalProvider } from '@stripe/stripe-terminal-react-native';

import { store } from './src/redux/store';
import navigationRef from './src/hooks/navigationRef';
import { STACK_NAVIGATOR } from './src/constants/route';
import { AppStackParamList } from './src/types/navigation';


import ShoppingCartScreen from './src/screen/ShoppingCart/ShoppingCartScreen';
import PaymentCompletedScreen from './src/screen/PaymentCompleted/PaymentCompletedScreen';

// Create stack
const Stack = createNativeStackNavigator<AppStackParamList>();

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
    throw new Error('Stripe Terminal connection token not set. Start a transaction first.');
  }

  return lastConnectionToken;
};

const App = () => {
  const [initialRoute, setInitialRoute] = useState<keyof AppStackParamList | null>(null);

  // Check login token to set initial route
  useEffect(() => {
    setInitialRoute(STACK_NAVIGATOR.SHOPPING_CART_SCREEN);
  }, []);

  // Wait until we know the initial route
  if (!initialRoute) return null;

  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <SafeAreaView edges={['top', 'bottom']} style={styles.container}>
          <StripeTerminalProvider logLevel="verbose" tokenProvider={tokenProvider}>
            <NavigationContainer ref={navigationRef}>
              <Stack.Navigator
                initialRouteName={initialRoute}
              >
                <Stack.Screen
                  name={STACK_NAVIGATOR.SHOPPING_CART_SCREEN}
                  component={ShoppingCartScreen}
                />
                <Stack.Screen
                  name={STACK_NAVIGATOR.PAYMENT_COMPLETED_SCREEN}
                  component={PaymentCompletedScreen}
                />
              </Stack.Navigator>
            </NavigationContainer>
          </StripeTerminalProvider>
        </SafeAreaView>
      </SafeAreaProvider>
    </Provider>
  );
};

export default App;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "fff" },
});