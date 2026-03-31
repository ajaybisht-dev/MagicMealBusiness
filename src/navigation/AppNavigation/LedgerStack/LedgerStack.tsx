// MeStack.tsx
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Ledger from '../../../screens/AppScreens/Ledger';
import LedgerDetails from '../../../screens/AppScreens/LedgerDetails';

export type LedgerStackList = {
  Ledger: {
    fromTabPress?: boolean;
  };
  LedgerDetails: {
    settlementBatchId: string | null;
    period: string | null;
    totalOrders: number | null;
    totalAmount: number | null;
    paymentStatus: string | null;
    paymentDate: string | null
  };
};

const Stack = createNativeStackNavigator<LedgerStackList>();

const LedgerStack: React.FC = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="Ledger"
        component={Ledger}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="LedgerDetails"
        component={LedgerDetails}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
};

export default LedgerStack;
