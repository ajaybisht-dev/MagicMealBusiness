import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Image,
  ImageBackground,
  Dimensions,
  Keyboard,
  TextInput,
  Animated,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import TextInputComponent from '../CustomComponent/TextInput';
import { Icons, Images } from '../../theme/AssetsUrl';
import { AuthStackParamList } from '../../types/AuthTypes';
import { saveData } from '../../utils/storage';
import {
  validateEmail,
  validateEmiratesId,
  validateName,
  validatePassword,
  validatePhone,
} from '../../utils/validation';
import { spRegistrationStep1 } from '../../../helpers/Services/userAuth';
import CustomToast from '../CustomComponent/CustomToast';
import LinearGradient from 'react-native-linear-gradient';
import { DefaultStyle } from '../../theme/styles/DefaultStyle';
import { FONTS } from '../../theme/FontsLink';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { fontPixel, heightPixel, widthPixel } from '../../utils/responsive';

const { height: windowHeight } = Dimensions.get('window');

type RegistrationScreenNavigationProp = NativeStackNavigationProp<
  AuthStackParamList,
  'RegistrationScreen'
>;

interface ValidationErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  password?: string;
  confirmPassword?: string;
  emiratesIDError?: string;
  terms?: string;
}

const RegistrationScreen: React.FC = () => {
  const navigation = useNavigation<RegistrationScreenNavigationProp>();
  const slideAnim = useRef(new Animated.Value(windowHeight)).current;

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [emiratesID, setEmiratesID] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [agreePromotions, setAgreePromotions] = useState(false);
  const [validationError, setValidationError] = useState<ValidationErrors>({});
  const [toastMessage, setToastMessage] = useState('');
  const [showToast, setShowToast] = useState(false);
  const [emailExistsError, setEmailExistsError] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [progressBar, setProgressBar] = useState(false);

  useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 400,
      useNativeDriver: true,
    }).start();
  }, []);

  const handleCreateAccount = async () => {
    Keyboard.dismiss();
    const errors: Record<string, string> = {};

    const nameError = validateName(fullName);
    if (nameError) errors.fullName = nameError;

    const emiratesIDError = validateEmiratesId(emiratesID);
    if (emiratesIDError) errors.emiratesIDError = emiratesIDError;

    const emailError = validateEmail(email);
    if (emailError) errors.email = emailError;

    const phoneError = validatePhone(phone);
    if (phoneError) errors.phone = phoneError;

    const passwordError = validatePassword(password);
    if (passwordError) errors.password = passwordError;

    if (!agreeTerms) errors.terms = 'Please accept Terms & Conditions';

    if (Object.keys(errors).length > 0) {
      setValidationError(errors);
      return;
    }

    setValidationError({});

    try {
      const payload = {
        fullName: fullName,
        emirateIdNumber: emiratesID,
        serviceProviderEmail: email.toLowerCase(),
        serviceProviderPhone: phone,
        serviceProviderPwd: password,
        isAggredTnC: agreeTerms,
        isAggredPromotion: agreePromotions,
      };
      setProgressBar(true);
      const response = await spRegistrationStep1(payload);
      if (response?.succeeded) {
        saveData('user_id', JSON.stringify(response));
        setShowToast(true);
        setIsSuccess(true);
        setToastMessage(response?.messages[0]);
        setTimeout(() => {
          setShowToast(false);
          navigation.navigate('OtpScreen', {
            phoneNumber: email.toLowerCase(),
            routeId: 1,
            user_id: response?.data,
          });
          setProgressBar(false);
        }, 1000);
      } else {
        setEmailExistsError(response?.messages[0]);
        setIsSuccess(false);
        setShowToast(true);
        setToastMessage(response?.messages[0] || 'Failed to create account');
        setTimeout(() => {
          setShowToast(false);
          setProgressBar(false);
        }, 1000);
      }
    } catch (error) {
      setIsSuccess(false);
      console.log('Error creating account:', error);
      setShowToast(true);
      setToastMessage('Something went wrong. Please try again.');
      setTimeout(() => {
        setShowToast(false);
        setProgressBar(false);
      }, 1000);
    }
  };

  const handleLogin = () => navigation.navigate("LoginScreen");

  const openLinkFunction = () => {
    navigation.navigate('TermsAndCondition' as never);
  };

  return (
    <View style={{ flex: 1 }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        {showToast && (
          <CustomToast message={toastMessage} isSuccess={isSuccess} />
        )}
        <LinearGradient
          colors={['#264941', '#264941']}
          style={styles.container}
        >
          <ImageBackground
            source={Images.LogoBg}
            style={{
              height: heightPixel(350),
              width: widthPixel(350),
              justifyContent: 'center',
              alignItems: 'center',
              alignSelf: 'center',
            }}
            resizeMode="contain"
            tintColor={'#23302A'}
          >
            <Pressable
              onPress={() => navigation.goBack()}
              style={({ pressed }) => [
                styles.backButton,
                pressed && { opacity: 0.5 },
              ]}
            >
              <Image
                source={Icons.ArrowIcon}
                style={styles.backIcon}
                resizeMode="contain"
              />
              <Text style={styles.backText}>Back</Text>
            </Pressable>
            <View style={styles.logoContainer}>
              <Image
                source={Images.AppLogo}
                style={DefaultStyle.imageSize}
                resizeMode="contain"
              />
            </View>
          </ImageBackground>
          <Animated.View
            style={{
              width: '100%',
              backgroundColor: '#fff',
              position: 'absolute',
              bottom: 0,
              borderTopLeftRadius: 50,
              borderTopRightRadius: 50,
              height: '88%',
              transform: [{ translateY: slideAnim }],
            }}
          >
            <View style={{ paddingTop: 20, paddingLeft: 40, paddingRight: 40 }}>
              <Text style={styles.title}>Create Account</Text>
            </View>
            <KeyboardAwareScrollView
              contentContainerStyle={styles.scrollContainer}
              keyboardShouldPersistTaps={'handled'}
              showsVerticalScrollIndicator={false}
            >
              <View style={{ paddingLeft: 40, paddingRight: 40 }}>
                <View style={styles.inputGroup}>
                  {/* Full Name */}
                  <View style={{ marginBottom: 20 }}>
                    <Text style={styles.label}>Full Name</Text>
                    <TextInputComponent
                      placeholder="Full Name"
                      placeholderTextColor="#888"
                      keyboardType="email-address"
                      value={fullName}
                      onChangeText={text => {
                        setFullName(text);
                      }}
                      onBlur={() => {
                        if (!fullName.trim()) {
                          setValidationError(prev => ({
                            ...prev,
                            fullName: 'Full name is required',
                          }));
                        } else {
                          setValidationError(prev => ({
                            ...prev,
                            fullName: '',
                          }));
                        }
                      }}
                    />
                    {validationError.fullName && (
                      <Text style={styles.errorText}>
                        {validationError.fullName}
                      </Text>
                    )}
                  </View>

                  <View style={{ marginBottom: 20 }}>
                    <Text style={styles.label}>Emirates ID Number</Text>
                    <TextInput
                      placeholder="784-YYYY-NNNNNNN-N"
                      placeholderTextColor="#888"
                      keyboardType="number-pad"
                      value={emiratesID}
                      autoCapitalize="none"
                      style={{
                        borderWidth: 1,
                        borderColor: '#D6D6D6',
                        borderRadius: 10,
                        paddingVertical: 12,
                        paddingLeft: 14,
                        fontFamily: FONTS.tenonRegularFont,
                      }}
                      onChangeText={text => {
                        setEmiratesID(text);
                        setEmailExistsError('');
                      }}
                      onBlur={() => {
                        const emiratesIDError = validateEmiratesId(emiratesID);
                        if (emiratesIDError) {
                          setValidationError(prev => ({
                            ...prev,
                            emiratesIDError: emiratesIDError,
                          }));
                        } else {
                          setValidationError(prev => ({
                            ...prev,
                            emiratesIDError: '',
                          }));
                        }
                      }}
                    />
                    {validationError.emiratesIDError && (
                      <Text style={styles.errorText}>
                        {validationError.emiratesIDError}
                      </Text>
                    )}
                  </View>

                  {/* Email */}
                  <View style={{ marginBottom: 20 }}>
                    <Text style={styles.label}>Email Address</Text>
                    <TextInput
                      placeholder="Email Address"
                      placeholderTextColor="#888"
                      keyboardType="email-address"
                      value={email}
                      autoCapitalize="none"
                      style={{
                        borderWidth: 1,
                        // borderColor: emailExistsError ? '#D34D40' : '#D6D6D6',
                        borderColor: '#D6D6D6',
                        borderRadius: 10,
                        paddingVertical: 12,
                        paddingLeft: 14,
                        fontFamily: FONTS.tenonRegularFont,
                      }}
                      onChangeText={text => {
                        setEmail(text);
                        setEmailExistsError('');
                      }}
                      onBlur={() => {
                        const emailError = validateEmail(email);
                        if (emailError) {
                          setValidationError(prev => ({
                            ...prev,
                            email: emailError,
                          }));
                        } else {
                          setValidationError(prev => ({ ...prev, email: '' }));
                        }
                      }}
                    />
                    {validationError.email && (
                      <Text style={styles.errorText}>
                        {validationError.email}
                      </Text>
                    )}
                    {/* {emailExistsError && (
                      <Text style={styles.errorText}>{emailExistsError}</Text>
                    )} */}
                  </View>

                  {/* Phone */}
                  <View style={{ marginBottom: 20 }}>
                    <Text style={styles.label}>Phone Number</Text>
                    <TextInputComponent
                      placeholder="Phone Number"
                      placeholderTextColor="#888"
                      keyboardType="phone-pad"
                      value={phone}
                      maxLength={9}
                      isPhone
                      onChangeText={text => {
                        setPhone(text);
                      }}
                      onBlur={() => {
                        const phoneError = validatePhone(phone);
                        if (phoneError) {
                          setValidationError(prev => ({
                            ...prev,
                            phone: phoneError,
                          }));
                        } else {
                          setValidationError(prev => ({ ...prev, phone: '' }));
                        }
                      }}
                    />
                    {validationError.phone && (
                      <Text style={styles.errorText}>
                        {validationError.phone}
                      </Text>
                    )}
                  </View>

                  {/* Password */}
                  <Text style={styles.label}>Password</Text>
                  <TextInputComponent
                    placeholder="Password"
                    placeholderTextColor="#888"
                    keyboardType="email-address"
                    isPassword={true}
                    secureTextEntry
                    value={password}
                    autoCapitalize="none"
                    onChangeText={text => {
                      setPassword(text);
                    }}
                    onBlur={() => {
                      const passwordError = validatePassword(password);
                      if (passwordError) {
                        setValidationError(prev => ({
                          ...prev,
                          password: passwordError,
                        }));
                      } else {
                        setValidationError(prev => ({ ...prev, password: '' }));
                      }
                    }}
                  />
                  {validationError.password && (
                    <Text style={styles.errorText}>
                      {validationError.password}
                    </Text>
                  )}
                </View>

                {/* Terms Checkbox */}
                <View style={styles.termsContainer}>
                  <Pressable
                    onPress={() => setAgreeTerms(!agreeTerms)}
                    style={styles.checkboxWrapper}
                  >
                    {agreeTerms ? (
                      <View style={styles.checkbox}>
                        <Image
                          source={Icons.CheckIcon}
                          style={{ height: '100%', width: '100%' }}
                          resizeMode="contain"
                        />
                      </View>
                    ) : (
                      <View
                        style={[
                          styles.checkbox,
                          {
                            borderWidth: 1,
                            borderRadius: 40,
                            borderColor: '#666666',
                          },
                        ]}
                      />
                    )}
                    <View
                      style={{
                        display: 'flex',
                        flexDirection: 'row',
                        alignItems: 'center',
                      }}
                    >
                      <Text style={styles.termsText}>I agree to </Text>
                      <Pressable onPress={() => openLinkFunction()}>
                        <Text
                          style={[
                            styles.termsText,
                            {
                              color: '#264941',
                              fontFamily: FONTS.tenonRegularFont,
                            },
                          ]}
                        >
                          Terms & Conditions
                        </Text>
                      </Pressable>
                    </View>
                  </Pressable>
                  {!agreeTerms && (
                    <Text style={styles.errorText}>
                      Please accept Terms & Conditions
                    </Text>
                  )}
                  <Pressable
                    onPress={() => setAgreePromotions(!agreePromotions)}
                    style={[
                      styles.checkboxWrapper,
                      { alignItems: 'flex-start', marginTop: 10 },
                    ]}
                  >
                    {agreePromotions ? (
                      <View style={styles.checkbox}>
                        <Image
                          source={Icons.CheckIcon}
                          style={{ height: '100%', width: '100%' }}
                          resizeMode="contain"
                        />
                      </View>
                    ) : (
                      <View
                        style={[
                          styles.checkbox,
                          {
                            borderWidth: 1,
                            borderRadius: 40,
                            borderColor: '#666666',
                          },
                        ]}
                      />
                    )}
                    <View>
                      <Text style={[styles.termsText]}>
                        I agree to{' '}
                        <Text style={[styles.termsText, { color: '#264941' }]}>
                          data privacy policy
                        </Text>
                      </Text>
                    </View>
                  </Pressable>
                </View>

                {/* Create Account Button */}
                <Pressable
                  onPress={
                    !fullName || !email || !phone || !password
                      ? undefined
                      : handleCreateAccount
                  }
                  disabled={
                    !fullName || !email || !phone || !password || progressBar
                  }
                  style={({ pressed }) => [
                    styles.createButton,
                    pressed && {
                      transform: [{ scale: 0.97 }],
                      opacity: 0.9,
                    },
                    (!fullName ||
                      !email ||
                      !phone ||
                      !password ||
                      !agreeTerms) && {
                      opacity: 0.8,
                      backgroundColor: '#666666',
                    },
                  ]}
                >
                  {progressBar ? (
                    <ActivityIndicator size={'small'} />
                  ) : (
                    <Text style={styles.createText}>Create Account</Text>
                  )}
                </Pressable>

                {/* Login Redirect */}
                <View style={styles.loginContainer}>
                  <Text style={styles.loginText}>
                    Already have an account?{' '}
                  </Text>
                  <Pressable onPress={handleLogin}>
                    <Text style={styles.loginLink}>Login</Text>
                  </Pressable>
                </View>
                <View
                  style={{
                    height: 185,
                    width: 185,
                    position: 'absolute',
                    bottom: -80,
                    right: -55,
                  }}
                >
                  <Image
                    source={Images.BottomCircle}
                    style={DefaultStyle.imageSize}
                    resizeMode="contain"
                    tintColor={'#F4F4F4'}
                  />
                </View>
              </View>
            </KeyboardAwareScrollView>
          </Animated.View>
        </LinearGradient>
      </KeyboardAvoidingView>
    </View>
  );
};

export default RegistrationScreen;

/* ---------------------- STYLES ---------------------- */
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  scrollContainer: { flexGrow: 1, paddingBottom: '5%' },
  logoContainer: {
    width: widthPixel(250),
    height: heightPixel(250),
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    position: 'absolute',
    top: 20,
    left: 10,
  },
  backIcon: { width: widthPixel(15), height: heightPixel(15), marginRight: 8 },
  backText: {
    fontSize: fontPixel(16),
    color: '#fff',
    fontFamily: FONTS.tenonMediumFont,
    top: -1,
  },
  title: {
    fontSize: 22,
    fontFamily: FONTS.tenonMediumFont,
    color: '#264941',
    marginBottom: 20,
  },
  inputGroup: { width: '100%' },
  errorText: {
    color: 'red',
    fontSize: fontPixel(14),
    marginTop: 4,
    fontFamily: FONTS.tenonMediumFont,
  },
  termsContainer: { width: '100%', marginVertical: 15, marginBottom: 23 },
  checkboxWrapper: { flexDirection: 'row', alignItems: 'center' },
  checkbox: {
    width: 20,
    height: 20,
    marginRight: 8,
    borderRadius: 3,
  },
  termsText: {
    fontSize: fontPixel(16),
    fontFamily: FONTS.tenonRegularFont,
    top: 1,
  },
  createButton: {
    width: '100%',
    backgroundColor: '#264941',
    borderRadius: 30,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    alignSelf: 'center',
    zIndex: 99,
    flex: 1,
  },
  createText: {
    fontSize: fontPixel(16),
    fontFamily: FONTS.tenonMediumFont,
    color: '#fff',
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    zIndex: 99,
    paddingBottom: 20,
  },
  loginText: {
    color: '#666666',
    fontSize: fontPixel(16),
    fontFamily: FONTS.tenonRegularFont,
  },
  loginLink: {
    color: '#264941',
    fontSize: fontPixel(16),
    fontFamily: FONTS.tenonRegularFont,
  },
  label: {
    fontSize: fontPixel(16),
    fontFamily: FONTS.tenonRegularFont,
    color: '#666666',
    marginBottom: 5,
  },
});
