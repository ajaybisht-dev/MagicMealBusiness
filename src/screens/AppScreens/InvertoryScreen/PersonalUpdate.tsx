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
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import TextInputComponent from '../../CustomComponent/TextInput';
import { Icons, Images } from '../../../theme/AssetsUrl';
import { AuthStackParamList } from '../../../types/AuthTypes';
import { saveData } from '../../../utils/storage';
import {
  validateEmail,
  validateEmiratesId,
  validateName,
  validatePassword,
  validatePhone,
} from '../../../utils/validation';
import { spRegistrationStep1 } from '../../../../helpers/Services/userAuth';
import CustomToast from '../../CustomComponent/CustomToast';
import LinearGradient from 'react-native-linear-gradient';
import { DefaultStyle } from '../../../theme/styles/DefaultStyle';
import { FONTS } from '../../../theme/FontsLink';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { fontPixel, heightPixel, widthPixel } from '../../../utils/responsive';
import { setUserProfile } from '../../../../helpers/Services/userProfile';

const { height: windowHeight } = Dimensions.get('window');

type RegistrationScreenNavigationProp = NativeStackNavigationProp<
  AuthStackParamList,
  'PersonalUpdate'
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

const PersonalUpdate: React.FC = ({ route }: any) => {
  const {
    fullNameData,
    phoneData,
    emailData,
    emiratesIDData,
    serviceProviderId,
  } = route.params;
  const navigation = useNavigation<RegistrationScreenNavigationProp>();
  const slideAnim = useRef(new Animated.Value(windowHeight)).current;

  const [fullName, setFullName] = useState(fullNameData ?? '');
  const [email, setEmail] = useState(emailData ?? '');
  const [phone, setPhone] = useState(phoneData ?? '');
  const [emiratesID, setEmiratesID] = useState(emiratesIDData ?? '');
  const [validationError, setValidationError] = useState<ValidationErrors>({});
  const [toastMessage, setToastMessage] = useState('');
  const [showToast, setShowToast] = useState(false);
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

    if (Object.keys(errors).length > 0) {
      setValidationError(errors);
      return;
    }

    setValidationError({});

    try {
      const payload = {
        id: serviceProviderId,
        fullName: fullName,
        emirateIdNumber: emiratesID,
        serviceProviderEmail: email.toLowerCase(),
        serviceProviderPhone: phone,
      };
      setProgressBar(true);
      const response = await setUserProfile(payload);

      if (response?.succeeded) {
        saveData('user_id', JSON.stringify(response));
        setShowToast(true);
        setIsSuccess(true);
        setToastMessage(response?.messages[0]);
        setTimeout(() => {
          setShowToast(false);
          navigation.goBack();
          setProgressBar(false);
        }, 1000);
      } else {
        setIsSuccess(false);
        setShowToast(true);
        setToastMessage(response?.messages[0]);
        setTimeout(() => {
          setShowToast(false);
          setProgressBar(false);
        }, 1000);
      }
    } catch (error) {
      setIsSuccess(false);
      console.log('error');
      setShowToast(true);
      setToastMessage('Something went wrong. Please try again.');
      setTimeout(() => {
        setShowToast(false);
        setProgressBar(false);
      }, 1000);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'padding'}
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
              position: 'absolute',
              top: 0,
            }}
            resizeMode="contain"
            tintColor={'#23302A'}
          >
            <View style={styles.logoContainer}>
              <Image
                source={Images.AppLogo}
                style={DefaultStyle.imageSize}
                resizeMode="contain"
              />
            </View>
          </ImageBackground>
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
          <Animated.View
            style={{
              width: '100%',
              backgroundColor: '#fff',
              position: 'absolute',
              bottom: 0,
              borderTopLeftRadius: 50,
              borderTopRightRadius: 50,
              height: '70%',
              transform: [{ translateY: slideAnim }],
            }}
          >
            <View style={{ paddingTop: 20, paddingLeft: 40, paddingRight: 40 }}>
              <Text style={styles.title}>Personal Details</Text>
            </View>
            <ScrollView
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
                      maxLength={18}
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
                        const isAdding = text.length > emiratesID.length;
                        if (isAdding) {
                          if (
                            text.length === 3 ||
                            text.length === 8 ||
                            text.length === 16
                          ) {
                            text = text + '-';
                          }
                        }
                        setEmiratesID(text);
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
                      editable={false}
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
                </View>
                <Pressable
                  onPress={handleCreateAccount}
                  disabled={progressBar}
                  style={({ pressed }) => [
                    styles.createButton,
                    pressed && {
                      transform: [{ scale: 0.97 }],
                      opacity: 0.9,
                    },
                  ]}
                >
                  {progressBar ? (
                    <ActivityIndicator size={'small'} />
                  ) : (
                    <Text style={styles.createText}>Update</Text>
                  )}
                </Pressable>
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
            </ScrollView>
          </Animated.View>
        </LinearGradient>
      </KeyboardAvoidingView>
    </View>
  );
};

export default PersonalUpdate;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  scrollContainer: { flexGrow: 1, paddingBottom: 0 },
  logoContainer: {
    width: widthPixel(250),
    height: heightPixel(250),
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    position: 'relative',
    top: 20,
    left: 20,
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
  inputGroup: { width: '100%', zIndex: 1 },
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
    marginTop: 20,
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
