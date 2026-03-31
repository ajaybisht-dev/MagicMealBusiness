import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import DrawerNavigation from "../DrawerNavigation";
import { useSelector } from "react-redux";
import { RootState } from "../../store/rootReducer";
import Inventory from "../../screens/AppScreens/InvertoryScreen/Inventory";
import BusinessInfo from "../../screens/AuthScreens/BusinessTypeStep/BusinessInfo";
import PickUpLocation from "../../screens/AuthScreens/BusinessTypeStep/PickUpLocation";
import BankDetails from "../../screens/AuthScreens/BusinessTypeStep/BankDetails";
import PersonalUpdate from "../../screens/AppScreens/InvertoryScreen/PersonalUpdate";
import TodaysOrder from "../../screens/AppScreens/InvertoryScreen/TodaysOrder";
import OrderDetails from "../../screens/AppScreens/Orders/OrderDetails";
import SelectBusinessType from "../../screens/AuthScreens/BusinessTypeStep/SelectBusinessType";

export type RootStackParamList = {
  DrawerNavigation: undefined;
  Inventory: undefined,
  BusinessInfo: {businessType : string | null, businessName : string | null, tradeLicenseNumber: string | null, businessContactNo : string | null},
  PickUpLocation: undefined,
  BankDetails: undefined,
  PersonalUpdate: undefined,
  TodaysOrder: {tabName : string},
  OrderDetails: {orderDetailsData : any},
  SelectBusinessType: undefined
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const AppNavigation: React.FC = () => {
  return (
    <Stack.Navigator
      initialRouteName="DrawerNavigation"
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
      }}
    >
      <Stack.Screen name="DrawerNavigation" component={DrawerNavigation} />
      <Stack.Screen name="Inventory" component={Inventory} />
      <Stack.Screen name="BusinessInfo" component={BusinessInfo} />
      <Stack.Screen name="PickUpLocation" component={PickUpLocation} />
      <Stack.Screen name="BankDetails" component={BankDetails} />
      <Stack.Screen name="PersonalUpdate" component={PersonalUpdate} />
      <Stack.Screen name="TodaysOrder" component={TodaysOrder} />
      <Stack.Screen name="OrderDetails" component={OrderDetails} />
      <Stack.Screen name="SelectBusinessType" component={SelectBusinessType} />
    </Stack.Navigator>
  );
};

export default AppNavigation;
