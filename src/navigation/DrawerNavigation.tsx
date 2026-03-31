import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import CustomDrawer from '../screens/CustomComponent/CustomDrawer';
import TabNavigation from './TabNavigation';
import TodaysOrder from '../screens/AppScreens/InvertoryScreen/TodaysOrder';

export type DrawerParamList = {
  HOME: undefined;
};

const Drawer = createDrawerNavigator<DrawerParamList>();

const DrawerNavigation: React.FC = () => {
  return (
    <Drawer.Navigator
      screenOptions={{
        headerShown: false,
        swipeEnabled: false,
        drawerPosition: 'left',
        drawerStyle: {
          width: '75%',
          borderTopRightRadius: 30,
          borderTopLeftRadius: 0,
          overflow: 'hidden',
        },
      }}
      drawerContent={props => <CustomDrawer {...props} />}
    >
      <Drawer.Screen name="HOME" component={TabNavigation} />
    </Drawer.Navigator>
  );
};

export default DrawerNavigation;
