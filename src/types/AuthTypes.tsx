export type AuthStackParamList = {
  LandingScreen: undefined;
  LoginScreen: undefined;
  ForgotPassword: undefined;
  RegistrationScreen: undefined;
  OtpScreen: { phoneNumber: string; routeId: number; user_id: string };
  LocationScreen: undefined;
  CreatePassword: { email: string; otp: string[] };
  AppNavigation: undefined;
  TabNavigation: undefined;
  SelectBusinessType: {
    businessType: string;
    serviceProviderId: string;
    routeId: number;
  };
  BusinessInfo: {
    businessType: string | null;
    businessName: string | null;
    tradeLicenseNumber: string | null;
    businessContactNo: string | null;
    latitudeData: number | null;
    longitudeData: number | null;
    ratingData: number | null;
    serviceProviderId: string | null;
    serviceProviderAddress: string | null;
    serviceProviderAddress2: string | null;
  };
  PickUpLocation: {
    formattedAddress: string | null;
    serviceProviderEmirates: string | null;
    serviceProviderAddress: string | null;
    serviceProviderAddress2: string | null;
    serviceProviderEmiratesTown: string | null;
    serviceProviderId: string | null;
    startTimeData: string | null;
    endTimeData: string | null;
  };
  BankDetails: {
    bankId: string | null;
    iban: string | null;
    bankName: string | null;
    accountNumber: string | null;
    branchAddress: string | null;
    accountHolderName: string | null;
    serviceProviderId: string | null;
  };
  PersonalUpdate: {
    serviceProviderId: string | null;
    fullNameData: string | null;
    phoneData: string | null;
    emailData: string | null;
    emiratesIDData: string | null;
  };
  AuthNavigation: undefined;
};
