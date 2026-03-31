import React, { useRef } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import CustomBottomTabComponent from '../screens/CustomComponent/CustomBottomTab';
import HomeScreen from '../screens/AppScreens/HomeScreen';
import Orders from '../screens/AppScreens/Orders';
import Account from '../screens/AppScreens/Account';
import LedgerStack, { LedgerStackList } from './AppNavigation/LedgerStack/LedgerStack';
import { NavigatorScreenParams } from '@react-navigation/native';

export type TabParamList = {
  HOME: undefined;
  ORDERS: undefined; 
  LEDGER: NavigatorScreenParams<LedgerStackList>;
  ACCOUNT: undefined;
};

const Tab = createBottomTabNavigator<TabParamList>();

const TabNavigation: React.FC = () => {
  return (
    <Tab.Navigator
      tabBar={props => <CustomBottomTabComponent {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tab.Screen name="HOME" component={HomeScreen} />
      <Tab.Screen name="ORDERS" component={Orders} />
      <Tab.Screen
        name="LEDGER"
        component={LedgerStack}
        listeners={({ navigation }) => ({
          tabPress: e => {
            e.preventDefault();

            navigation.navigate('LEDGER', {
              screen: 'Ledger',
              params: {
                fromTabPress: true,
              },
            });
          },
        })}
      />
      <Tab.Screen name="ACCOUNT" component={Account} />
    </Tab.Navigator>
  );
};

export default TabNavigation;
