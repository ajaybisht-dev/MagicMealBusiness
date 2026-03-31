import React from 'react'
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import LoginScreen from '../../screens/AuthScreens/LoginScreen';
import RegistrationScreen from '../../screens/AuthScreens/RegistrationScreen';
import OtpScreen from '../../screens/AuthScreens/OtpScreen';
import ForgotPassword from '../../screens/AuthScreens/ForgotPassword';
import CreatePassword from '../../screens/AuthScreens/CreatePassword';
import LandingScreen from '../../screens/AuthScreens/LandingScreen';
import TermsAndCondition from '../../screens/CustomComponent/TermsAndCondition';
import SelectBusinessType from '../../screens/AuthScreens/BusinessTypeStep/SelectBusinessType';
import BusinessInfo from '../../screens/AuthScreens/BusinessTypeStep/BusinessInfo';
import PickUpLocation from '../../screens/AuthScreens/BusinessTypeStep/PickUpLocation';
import BankDetails from '../../screens/AuthScreens/BusinessTypeStep/BankDetails';

export type RootStackParamList = {
  LandingScreen: undefined,
  LoginScreen: undefined,
  RegistrationScreen: undefined,
  OtpScreen: undefined,
  TermsAndCondition: undefined,
  ForgotPassword: undefined,
  CreatePassword: { email: string; otp: string[] },
  SelectBusinessType: undefined,
  BusinessInfo: { businessType: string },
  PickUpLocation: undefined,
  BankDetails: undefined,
}

const Stack = createNativeStackNavigator<RootStackParamList>()

const AuthNavigation: React.FC = () => {
  return (
    <Stack.Navigator initialRouteName="LandingScreen" screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="LandingScreen"
        component={LandingScreen}
      />
      <Stack.Screen
        name="LoginScreen"
        component={LoginScreen}
      />
      <Stack.Screen
        name="ForgotPassword"
        component={ForgotPassword}
      />
      <Stack.Screen
        name="RegistrationScreen"
        component={RegistrationScreen}
      />
      <Stack.Screen
        name="OtpScreen"
        component={OtpScreen}
      />
      <Stack.Screen
        name="CreatePassword"
        component={CreatePassword}
      />
      <Stack.Screen
        name="TermsAndCondition"
        component={TermsAndCondition}
      />
      <Stack.Screen
        name="SelectBusinessType"
        component={SelectBusinessType}
      />
      <Stack.Screen
        name="BusinessInfo"
        component={BusinessInfo}
      />
      <Stack.Screen
        name="PickUpLocation"
        component={PickUpLocation}
      />
      <Stack.Screen
        name="BankDetails"
        component={BankDetails}
      />
    </Stack.Navigator>
  )
}

export default AuthNavigation