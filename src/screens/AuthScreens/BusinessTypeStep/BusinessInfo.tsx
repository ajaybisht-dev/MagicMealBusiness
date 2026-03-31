import { useNavigation } from '@react-navigation/native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  StatusBar,
  Pressable,
  Image,
  ImageBackground,
  Dimensions,
  Animated,
  ActivityIndicator,
  Keyboard,
  Modal,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { Icons, Images } from '../../../theme/AssetsUrl';
import { fontPixel, heightPixel, widthPixel } from '../../../utils/responsive';
import { FONTS } from '../../../theme/FontsLink';
import { DefaultStyle } from '../../../theme/styles/DefaultStyle';
import { validatePhone } from '../../../utils/validation';
import { spRegistrationStep3 } from '../../../../helpers/Services/userAuth';
import { getData } from '../../../utils/storage';
import CustomToast from '../../CustomComponent/CustomToast';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../../types/AuthTypes';
import TextInputComponent from '../../CustomComponent/TextInput';
import { updateSpstThree } from '../../../../helpers/Services/dashboard';

const { height: windowHeight } = Dimensions.get('window');
// const GOOGLE_MAPS_KEY = 'AIzaSyBwIAMX7VpWwt52mKTc0h-9boxwtCdlm5s';

type RegistrationScreenNavigationProp = NativeStackNavigationProp<
  AuthStackParamList,
  'BusinessInfo'
>;

type Location = {
  latitude: number;
  longitude: number;
};

const LICENSE_REGEX = /^\d{6,8}$/;

const BusinessInfo: React.FC = ({ route }: any) => {
  const {
    businessType,
    businessName,
    tradeLicenseNumber,
    businessContactNo,
    serviceProviderId,
    latitudeData,
    longitudeData,
    ratingData,
    serviceProviderAddress,
    serviceProviderAddress2,
  } = route?.params;

  const inputRef = useRef<TextInput>(null);

  const navigation = useNavigation<RegistrationScreenNavigationProp>();
  const slideAnim = useRef(new Animated.Value(windowHeight)).current;

  const abortControllerRef = useRef<AbortController | null>(null);

  const [form, setForm] = useState({
    nearByAddress: businessName ?? '',
    licenseNumber: tradeLicenseNumber ?? '',
    contactNumber: businessContactNo ?? '',
  });

  const [errors, setErrors] = useState({
    nearByAddress: '',
    licenseNumber: '',
    contactNumber: '',
  });
  const [autoFilled, setAutoFilled] = useState(true);
  const [toastMessage, setToastMessage] = useState('');
  const [showToast, setShowToast] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [progressBar, setProgressBar] = useState(false);
  const [showSuggestion, setShowSuggestion] = useState(false);
  const [suggestionAddress, setSuggestionAddress] = useState([]);
  const [nearByAddress, setNearByAddress] = useState(businessName ?? '');
  const [fromattedAddress, setFromattedAddress] = useState('');
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [selectedText, setSelectedText] = useState(businessName ?? '');
  const [rating, setRating] = useState(ratingData ?? '');
  const [location, setLocation] = useState<Location | null>(
    latitudeData != null && longitudeData != null
      ? {
          latitude: latitudeData,
          longitude: longitudeData,
        }
      : null,
  );

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (showSearchModal) {
      setAutoFilled(true);
      // setNearByAddress(businessName)
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 50);

      return () => clearTimeout(timer);
    }
  }, [showSearchModal]);

  useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 400,
      useNativeDriver: true,
    }).start();
  }, []);

  const updateField = useCallback((key: string, value: string) => {
    setForm(prev => ({ ...prev, [key]: value }));
    setErrors(prev => ({ ...prev, [key]: '' }));
  }, []);

  const validate = () => {
    let valid = true;
    const err = { nearByAddress: '', licenseNumber: '', contactNumber: '' };

    if (!nearByAddress.trim()) {
      err.nearByAddress = 'Business name is required';
      valid = false;
    } else if (nearByAddress.length < 3) {
      err.nearByAddress = 'Minimum 3 characters required';
      valid = false;
    }

    if (!form.licenseNumber.trim()) {
      err.licenseNumber = 'License number is required';
      valid = false;
    } else if (!LICENSE_REGEX.test(form.licenseNumber)) {
      err.licenseNumber =
        'Please enter a valid license number (6–8 digits only)';
      valid = false;
    }

    const phoneError = validatePhone(form.contactNumber);
    if (phoneError) {
      err.contactNumber = phoneError;
      valid = false;
    }

    setErrors(err);
    return valid;
  };

  const handleContinueUpdateData = () => {
    if (serviceProviderId) {
      handleContinueOnEdit();
    } else {
      handleContinue();
    }
  };

  const handleContinueOnEdit = async () => {
    if (!validate()) return;
    const parts = fromattedAddress.split(',').map((p: any) => p.trim());

    const firstAddress = parts.slice(0, 2).join(', ');
    const secondAddress = parts.slice(2).join(', ');
    let payload = {
      id: serviceProviderId,
      serviceProviderName: nearByAddress,
      tradeLicenseNumber: form.licenseNumber,
      businessContactNo: form.contactNumber,
      latitude: location?.latitude,
      longitude: location?.longitude,
      serviceProviderRating: rating,
      addressLine1: firstAddress ? firstAddress : serviceProviderAddress,
      addressLine2: secondAddress ? secondAddress : serviceProviderAddress2,
    };
    setProgressBar(true);
    await updateSpstThree(payload)
      .then(response => {
        if (response?.succeeded) {
          setProgressBar(false);
          setIsSuccess(true);
          setShowToast(true);
          setToastMessage(response?.messages[0]);
          setTimeout(() => {
            navigation.goBack();
            setShowToast(false);
          }, 1000);
        } else {
          setProgressBar(false);
          setIsSuccess(false);
          setShowToast(true);
          setToastMessage(response?.messages[0]);
          setTimeout(() => {
            setShowToast(false);
          }, 1000);
        }
      })
      .catch(error => {
        setProgressBar(false);
      });
  };

  const handleContinue = async () => {
    if (!validate()) return;
    const user_id = await getData('user_id');
    let payload = {
      id: user_id?.data,
      serviceProviderName: nearByAddress,
      tradeLicenseNumber: form.licenseNumber,
      businessContactNo: form.contactNumber,
      latitude: location?.latitude,
      longitude: location?.longitude,
      serviceProviderRating: rating,
    };

    setProgressBar(true);
    await spRegistrationStep3(payload)
      .then(response => {
        if (response?.succeeded) {
          setProgressBar(false);
          navigation.navigate('PickUpLocation', {
            formattedAddress: fromattedAddress,
            serviceProviderEmirates: '',
            serviceProviderAddress: '',
            serviceProviderAddress2: '',
            serviceProviderEmiratesTown: '',
            serviceProviderId: '',
            startTimeData: '',
            endTimeData: '',
          });
        } else {
          setProgressBar(false);
          setIsSuccess(false);
          setShowToast(true);
          setToastMessage(response?.messages[0] || 'Failed to create account');
          setTimeout(() => {
            setShowToast(false);
          }, 1000);
        }
      })
      .catch(error => {
        setProgressBar(false);
      });
  };

  const handleIcons = (vendorTypeName: string) => {
    switch (vendorTypeName) {
      case 'Restaurant':
        return Icons.ResturantIcon;
      case 'Bakery':
        return Icons.BakeryIcon;
      case 'Grocery':
        return Icons.GroceryIcon;
      case 'Butcher':
        return Icons.ButcherIcon;
      default:
        return Icons.ResturantIcon;
    }
  };

  const handleSearchLocation = async (text: string) => {
    if (!text.trim()) return;

    if (text.length < 4) {
      setShowSuggestion(false);
      setSuggestionAddress([]);
      return;
    }

    setShowSuggestion(true);

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const response = await fetch(
        `https://magicmealapi.nubiz.co.in/api/serviceprovider/search?query=${encodeURIComponent(
          `${text} in Gurgaon`,
        )}&countryCode=IN`,
        {
          signal: controller.signal,
        },
      );

      if (!response.ok) {
        throw new Error('Search request failed');
      }

      const geoDatas = await response.json();
      const geoData = geoDatas.data;

      if (!geoData.results?.length) {
        console.log('Not Found', "Couldn't find that location.");
        setSuggestionAddress([]);
        return;
      }

      setSuggestionAddress(geoData.results);

      const { lat, lng } = geoData.results[0].geometry.location;

      setLocation({ latitude: lat, longitude: lng });
    } catch (error: any) {
      if (error.name === 'AbortError') {
        console.log('Previous search request cancelled');
      } else {
        console.error('Search error:', error);
      }
    }
  };

  const handleSuggestionAddress = async (item_: any) => {
    Keyboard.dismiss();
    setFromattedAddress(item_?.formatted_address);
    setRating(item_?.rating);
    setShowSearchModal(false);
    setNearByAddress(item_?.name);
    setErrors({
      ...errors,
      nearByAddress: '',
    });
    setSelectedText(item_?.name);
    const { lat, lng } = item_.geometry.location;
    setLocation({ latitude: lat, longitude: lng });
    setShowSuggestion(false);
  };

  const handleCloseModal = () => {
    setShowSearchModal(false);
    setShowSuggestion(false);
    setSuggestionAddress([]);
    setErrors({
      ...errors,
      nearByAddress: '',
    });
  };

  return (
    <View style={styles.container}>
      {showToast && (
        <CustomToast message={toastMessage} isSuccess={isSuccess} />
      )}
      <View style={styles.headerSection}>
        <View style={styles.navBar}>
          <Pressable onPress={navigation.goBack} style={styles.backRow}>
            <Image
              source={Icons.ArrowIcon}
              style={styles.backIcon}
              resizeMode="contain"
            />
            <Text style={[styles.navText, { marginLeft: 8 }]}>Back</Text>
          </Pressable>
          {businessType && <Text style={styles.navText}>2/4</Text>}
        </View>

        <View style={styles.logoWrapper}>
          <ImageBackground
            source={Images.LogoBg}
            style={styles.logoBg}
            resizeMode="contain"
            tintColor="#23302A"
          >
            <Image source={Images.AppLogo} style={styles.logo} />
          </ImageBackground>
        </View>
      </View>
      <Animated.View
        style={[
          styles.sheetWrapper,
          { transform: [{ translateY: slideAnim }] },
        ]}
      >
        <View style={styles.indicator} />
        <KeyboardAwareScrollView
          enableOnAndroid
          keyboardShouldPersistTaps="handled"
          extraScrollHeight={20}
          bounces={false}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.sheetContent}
        >
          <Text style={styles.heading}>Enter Business Info</Text>

          <View style={styles.categoryContainer}>
            <View style={styles.iconBox}>
              <Image
                source={handleIcons(businessType)}
                style={styles.categoryIcon}
                resizeMode="contain"
              />
            </View>
            <Text style={styles.categoryLabel}>{businessType}</Text>
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Business Name*</Text>
            <Pressable onPress={() => setShowSearchModal(true)}>
              <View style={styles.input}>
                <Text
                  style={{
                    color: selectedText ? '#000' : '#666',
                    fontFamily: FONTS.tenonRegularFont,
                    fontSize: fontPixel(16),
                  }}
                >
                  {selectedText ? selectedText : 'Enter Business Name'}
                </Text>
              </View>
            </Pressable>
            {!!errors.nearByAddress && (
              <Text style={styles.errorText}>{errors.nearByAddress}</Text>
            )}
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Trade License Number*</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter License Number"
              placeholderTextColor="#666"
              maxLength={8}
              keyboardType="numeric"
              value={form.licenseNumber}
              onChangeText={v =>
                updateField('licenseNumber', v.replace(/\D/g, ''))
              }
            />
            {!!errors.licenseNumber && (
              <Text style={styles.errorText}>{errors.licenseNumber}</Text>
            )}
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Business Contact Number*</Text>
            <TextInputComponent
              placeholder="Phone Number"
              placeholderTextColor="#888"
              keyboardType="phone-pad"
              value={form.contactNumber}
              maxLength={9}
              isPhone
              onChangeText={v =>
                updateField('contactNumber', v.replace(/\D/g, ''))
              }
            />
            {!!errors.contactNumber && (
              <Text style={styles.errorText}>{errors.contactNumber}</Text>
            )}
          </View>

          <Pressable
            style={styles.button}
            onPress={handleContinueUpdateData}
            disabled={progressBar}
          >
            {progressBar ? (
              <ActivityIndicator size={'small'} />
            ) : (
              <Text style={styles.buttonText}>
                {serviceProviderId ? 'Update' : 'Continue'}
              </Text>
            )}
          </Pressable>
          <View style={styles.bottomCircle}>
            <Image
              source={Images.BottomCircle}
              style={DefaultStyle.imageSize}
              resizeMode="contain"
              tintColor="#F4F4F4"
            />
          </View>
        </KeyboardAwareScrollView>
      </Animated.View>
      <Modal visible={showSearchModal} animationType="slide" transparent>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <Pressable
            onPress={() => handleCloseModal()}
            style={{
              flex: 1,
              backgroundColor: '#000000aa',
              justifyContent: 'flex-end',
            }}
          >
            {/* Bottom Sheet */}
            <Pressable
              disabled
              style={[
                styles.inputGroup,
                {
                  backgroundColor: '#fff',
                  marginBottom: 0,
                  borderTopLeftRadius: 20,
                  borderTopRightRadius: 20,
                  paddingTop: 20,
                  paddingBottom: 30,
                  height: '85%',
                },
              ]}
            >
              <Pressable
                style={{ alignSelf: 'flex-end', marginRight: 20 }}
                onPress={() => {
                  setShowSearchModal(false);
                }}
              >
                <Image
                  source={Icons.CrossIcon}
                  resizeMode="contain"
                  style={{ height: heightPixel(18), width: widthPixel(18) }}
                />
              </Pressable>
              <Text
                style={[
                  styles.label,
                  {
                    alignSelf: 'center',
                    fontFamily: FONTS.tenonMediumFont,
                    fontSize: fontPixel(20),
                    paddingBottom: 20,
                  },
                ]}
              >
                Business Name*
              </Text>

              <View
                style={{
                  borderWidth: 1,
                  borderColor: '#D6D6D6',
                  borderRadius: 12,
                  paddingLeft: 10,
                  paddingRight: 10,
                  // paddingVertical: 12,
                  display: 'flex',
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  width: '95%',
                  alignSelf: 'center',
                }}
              >
                <TextInput
                  style={[styles.input1, { width: '90%', alignSelf: 'center' }]}
                  placeholder="Search Business Name"
                  placeholderTextColor="#666"
                  value={nearByAddress}
                  ref={inputRef}
                  selection={autoFilled ? { start: 0, end: 0 } : undefined}
                  onSelectionChange={() => {
                    if (autoFilled) {
                      setAutoFilled(false);
                    }
                  }}
                  onChangeText={v => {
                    setAutoFilled(false);
                    setNearByAddress(v);
                    handleSearchLocation(v);
                  }}
                />
                {nearByAddress && (
                  <Pressable
                    onPress={() => {
                      setNearByAddress('');
                      handleSearchLocation('');
                    }}
                  >
                    <Image
                      source={Icons.CrossIcon}
                      resizeMode="contain"
                      style={{ height: heightPixel(16), width: widthPixel(16) }}
                    />
                  </Pressable>
                )}
              </View>

              {/* Suggestions */}
              {showSuggestion && suggestionAddress?.length > 0 && (
                <ScrollView
                  style={{ marginTop: 10 }}
                  keyboardShouldPersistTaps="handled"
                  showsVerticalScrollIndicator={false}
                >
                  {suggestionAddress.map((item: any, index) => (
                    <Pressable
                      key={index}
                      onPress={() => handleSuggestionAddress(item)}
                      style={{
                        borderBottomWidth: 1,
                        borderBottomColor: '#D6D6D6',
                        paddingVertical: 10,
                        paddingHorizontal: 20,
                      }}
                    >
                      <Text
                        style={{
                          fontFamily: FONTS.tenonMediumFont,
                          color: '#000',
                          fontSize: fontPixel(14),
                        }}
                      >
                        {item?.name}
                      </Text>
                      <Text
                        style={{
                          fontFamily: FONTS.tenonMediumFont,
                          color: '#000',
                          fontSize: fontPixel(14),
                        }}
                      >
                        {item?.formatted_address}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
              )}
            </Pressable>
          </Pressable>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
};

export default BusinessInfo;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#233D33' },

  headerSection: { height: '28%', paddingHorizontal: 20 },
  navBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  backRow: { flexDirection: 'row', alignItems: 'center' },
  backIcon: { height: heightPixel(15), width: widthPixel(15) },
  navText: {
    color: '#FFF',
    fontSize: fontPixel(16),
    fontFamily: FONTS.tenonMediumFont,
  },

  logoWrapper: { alignItems: 'center' },
  logoBg: {
    height: heightPixel(350),
    width: widthPixel(350),
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: { height: heightPixel(250), width: heightPixel(250) },

  sheetWrapper: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    overflow: 'hidden',
  },

  sheetContent: {
    paddingHorizontal: 24,
    paddingBottom: 20,
  },

  indicator: {
    width: '40%',
    height: 5,
    backgroundColor: '#E5E7EB',
    borderRadius: 3,
    alignSelf: 'center',
    marginVertical: 12,
  },

  heading: {
    fontSize: fontPixel(24),
    fontFamily: FONTS.tenonMediumFont,
    color: '#264941',
    textAlign: 'center',
    marginBottom: 20,
  },

  categoryContainer: { alignItems: 'center', marginBottom: 30 },
  iconBox: {
    backgroundColor: '#E5FB59',
    height: heightPixel(51),
    width: widthPixel(51),
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryIcon: { height: heightPixel(30), width: widthPixel(30) },
  categoryLabel: {
    fontSize: fontPixel(24),
    fontFamily: FONTS.tenonMediumFont,
    color: '#264941',
  },

  inputGroup: { marginBottom: 18, zIndex: 1 },
  label: {
    fontSize: fontPixel(16),
    marginBottom: 6,
    color: '#666',
    fontFamily: FONTS.tenonRegularFont,
  },
  input: {
    borderWidth: 1,
    borderColor: '#D6D6D6',
    borderRadius: 12,
    padding: 15,
    fontSize: fontPixel(16),
    fontFamily: FONTS.tenonRegularFont,
    color: '#000',
    paddingVertical: 12,
  },

  input1: {
    fontSize: fontPixel(16),
    fontFamily: FONTS.tenonRegularFont,
    color: '#000',
  },

  phoneWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D6D6D6',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  countryCode: {
    fontSize: fontPixel(16),
    paddingRight: 10,
    borderRightWidth: 1,
    borderColor: '#D6D6D6',
    fontFamily: FONTS.tenonRegularFont,
  },
  phoneInput: {
    flex: 1,
    paddingLeft: 10,
    fontSize: fontPixel(16),
    fontFamily: FONTS.tenonRegularFont,
  },

  errorText: {
    color: 'red',
    marginTop: 4,
    fontSize: fontPixel(14),
    fontFamily: FONTS.tenonRegularFont,
  },

  button: {
    backgroundColor: '#2D433A',
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 30,
    zIndex: 1,
  },
  buttonText: {
    color: '#FFF',
    fontSize: fontPixel(16),
    fontFamily: FONTS.tenonMediumFont,
  },

  bottomCircle: {
    position: 'absolute',
    bottom: -40,
    right: -40,
    height: 185,
    width: 185,
    pointerEvents: 'none',
  },
});
