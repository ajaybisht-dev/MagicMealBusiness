import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  Image,
  Pressable,
  StatusBar,
  ImageBackground,
  Dimensions,
  Animated,
  ActivityIndicator,
  KeyboardAvoidingView,
  ScrollView,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { Icons, Images } from '../../../theme/AssetsUrl';
import { fontPixel, heightPixel, widthPixel } from '../../../utils/responsive';
import { FONTS } from '../../../theme/FontsLink';
import { DefaultStyle } from '../../../theme/styles/DefaultStyle';
import { getData } from '../../../utils/storage';
import { spRegistrationStep5 } from '../../../../helpers/Services/userAuth';
import CustomToast from '../../CustomComponent/CustomToast';

const { height: windowHeight } = Dimensions.get('window');

const UAE_IBAN_REGEX = /^\d{21}$/;
const UAE_ACCOUNT_REGEX = /^\d{8,16}$/;

const BankDetails: React.FC = ({ route }: any) => {
  const {
    bankId,
    serviceProviderId,
    iban,
    bankName,
    accountNumber,
    branchAddress,
    accountHolderName,
  } = route.params;
  const navigation = useNavigation();
  const slideAnim = useRef(new Animated.Value(windowHeight)).current;
  const isFocused = useIsFocused();

  const [form, setForm] = useState({
    iban: iban,
    bankName: bankName,
    accountNumber: accountNumber,
    branchName: branchAddress,
    accountHolder: accountHolderName,
  });

  const [isChecked, setIsChecked] = useState(bankId ? true : false);
  const [showConfirmationMessage, setShowConfirmationMessage] = useState(false);
  const [errors, setErrors] = useState<any>({});
  const [progressBar, setProgressBar] = useState(false);
  const [responseData, setResponseData] = useState<any>(0);
  const [toastMessage, setToastMessage] = useState('');
  const [showToast, setShowToast] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (isFocused) {
      setShowConfirmationMessage(false);
    }
  }, [isFocused]);

  useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 400,
      useNativeDriver: true,
    }).start();
  }, []);

  const updateField = useCallback((key: string, value: string) => {
    setForm(prev => ({ ...prev, [key]: value }));
    setErrors((prev: any) => ({ ...prev, [key]: '' }));
  }, []);

  const validate = () => {
    let err: any = {};
    let valid = true;

    if (!form.iban.trim()) {
      err.iban = 'Enter IBAN';
      valid = false;
    } else if (!UAE_IBAN_REGEX.test(form.iban.trim())) {
      err.iban =
        'Please enter a valid UAE IBAN (starts with AE and contains 21 digits)';
      valid = false;
    }

    if (!form.bankName.trim()) {
      err.bankName = 'Enter Bank Name';
      valid = false;
    }

    if (!form.accountNumber.trim()) {
      err.accountNumber = 'Enter Account Number';
      valid = false;
    } else if (!UAE_ACCOUNT_REGEX.test(form.accountNumber.trim())) {
      err.accountNumber = 'Account number must be 8 to 16 digits';
      valid = false;
    }

    if (!form.branchName.trim()) {
      err.branchName = 'Enter Branch Name';
      valid = false;
    }

    if (!form.accountHolder.trim()) {
      err.accountHolder = 'Enter Account Holder Name';
      valid = false;
    }

    if (!isChecked) {
      err.checkbox = 'Please confirm the details to proceed further';
      valid = false;
    }

    setErrors(err);
    return valid;
  };

  const handleContinue = async () => {
    if (!validate()) return;
    let user_id = await getData('user_id');
    let payload = {
      id: bankId,
      serviceProviderID: serviceProviderId ? serviceProviderId : user_id?.data,
      bankName: form?.bankName,
      accountHolderName: form?.accountHolder,
      iban: form?.iban ? 'AE' + form?.iban : '',
      swiftCode: '',
      branchAddress: form?.branchName,
      accountNumber: form?.accountNumber,
    };
    console.log(JSON.stringify(payload));

    if (!bankId) {
      delete payload?.id;
    }

    setProgressBar(true);
    await spRegistrationStep5(payload)
      .then(response => {
        setProgressBar(false);
        if (response?.succeeded) {
          if (serviceProviderId) {
            setIsSuccess(true);
            setShowToast(true);
            setToastMessage(response?.messages[0]);
            setTimeout(() => {
              navigation.goBack();
              setShowToast(false);
            }, 1000);
          } else {
            setResponseData(response?.data);
            setShowConfirmationMessage(true);
          }
        } else {
          setIsSuccess(false);
          setShowToast(true);
          setToastMessage(response?.messages[0]);
          setTimeout(() => {
            setShowToast(false);
          }, 1000);
        }
      })
      .catch(() => {
        setProgressBar(false);
      });
  };

  const handleLoginNavigation = () => {
    navigation.reset({
      index: 0,
      routes: [{ name: 'LoginScreen' as never }],
    });
  };

  return (
    <View style={styles.container}>
      {showToast && (
        <CustomToast message={toastMessage} isSuccess={isSuccess} />
      )}
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        {!showConfirmationMessage && (
          <View style={styles.headerNav}>
            <Pressable
              style={styles.backBtn}
              onPress={() => navigation.goBack()}
            >
              <Image
                source={Icons.ArrowIcon}
                style={styles.backIcon}
                resizeMode="contain"
              />
              <Text style={[styles.backText, { marginLeft: 8 }]}>Back</Text>
            </Pressable>
            {!serviceProviderId && <Text style={styles.stepCounter}>4/4</Text>}
          </View>
        )}
        <View
          style={{
            alignItems: 'center',
            position: 'absolute',
            alignSelf: 'center',
          }}
        >
          <ImageBackground
            source={Images.LogoBg}
            style={{
              height: heightPixel(350),
              width: widthPixel(350),
              alignItems: 'center',
              justifyContent: 'center',
            }}
            resizeMode="contain"
            tintColor={'#23302A'}
          >
            <Image
              source={Images.AppLogo}
              style={{ height: heightPixel(250), width: widthPixel(250) }}
              resizeMode="contain"
            />
          </ImageBackground>
        </View>

        <Animated.View
          style={[
            styles.whiteCard,
            showConfirmationMessage && styles.whiteCardSmall,
            { transform: [{ translateY: slideAnim }] },
          ]}
        >
          {!showConfirmationMessage && <View style={styles.handle} />}
          <View
            style={{
              height: 185,
              width: 185,
              position: 'absolute',
              bottom: -40,
              right: -40,
            }}
          >
            <Image
              source={Images.BottomCircle}
              style={DefaultStyle.imageSize}
              resizeMode="contain"
              tintColor={'#F4F4F4'}
            />
          </View>
          {showConfirmationMessage ? (
            <View style={styles.successWrapper}>
              <View style={styles.CheckIconBig}>
                <Image
                  source={Icons.CheckIconBig}
                  style={DefaultStyle.imageSize}
                  resizeMode="contain"
                />
              </View>

              {responseData >= 50 ? (
                <View style={{ alignItems: 'center' }}>
                  <Text style={styles.title}>Congratulations</Text>
                  <View>
                    <Text style={styles.subtitle}>
                      Your account has been created
                    </Text>
                    <Text style={styles.subtitle}>successfully.</Text>
                  </View>

                  <View style={{ marginTop: 10 }}>
                    <Text style={styles.subtitle1}>
                      You can now start selling your
                    </Text>
                    <Text style={styles.subtitle1}>
                      products on{' '}
                      <Text
                        style={{
                          color: '#264941',
                          fontFamily: FONTS.tenonBoldFont,
                          fontSize: fontPixel(18),
                        }}
                      >
                        Magic Meal
                      </Text>{' '}
                      and reach
                    </Text>
                    <Text style={styles.subtitle1}>
                      thousands of customers.
                    </Text>
                  </View>
                </View>
              ) : (
                <View style={{ alignItems: 'center' }}>
                  <Text style={[styles.title, { marginBottom: 10 }]}>
                    Thank you for registering.
                  </Text>
                  <View>
                    <Text style={styles.subtitle}>
                      Your account has been created
                    </Text>
                    <Text style={styles.subtitle}>
                      successfully and is currently under review.
                    </Text>
                  </View>

                  <View style={{ marginTop: 10 }}>
                    <Text style={styles.subtitle1}>
                      We will notify you as soon as it is activated.
                    </Text>
                  </View>
                </View>
              )}

              <Pressable
                style={styles.loginButton}
                onPress={handleLoginNavigation}
              >
                <Text style={styles.loginText}>Log In</Text>
              </Pressable>
            </View>
          ) : (
            <ScrollView
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.scrollContent}
            >
              <Text style={styles.mainTitle}>Bank Details for Settlement</Text>
              <View
                style={{
                  display: 'flex',
                  flexDirection: 'row',
                  alignItems: 'center',
                  alignSelf: 'center',
                  marginBottom: 20,
                }}
              >
                <Image
                  source={Icons.SecureIcon}
                  style={{ height: heightPixel(23), width: widthPixel(23) }}
                  resizeMode="contain"
                />
                <Text
                  style={{
                    marginLeft: 5,
                    color: '#109D7D',
                    fontFamily: FONTS.tenonRegularFont,
                    fontSize: fontPixel(18),
                  }}
                >
                  Your information is secure
                </Text>
              </View>
              <LabelInput
                label="IBAN*"
                placeholder="XX XXXX XXXX XXXX XXXX XXX"
                keyboardType="numeric"
                value={form.iban}
                onChangeText={v => updateField('iban', v)}
              />
              {errors?.iban && <Text style={styles.error}>{errors.iban}</Text>}

              <LabelInput
                label="Bank Name*"
                keyboardType="email-address"
                placeholder="Enter Bank Name"
                value={form.bankName}
                onChangeText={v => updateField('bankName', v)}
              />
              {errors?.bankName && (
                <Text style={styles.error}>{errors.bankName}</Text>
              )}

              <LabelInput
                label="Account Number*"
                placeholder="Enter Account Number"
                keyboardType="numeric"
                value={form.accountNumber}
                onChangeText={v => updateField('accountNumber', v)}
              />
              {errors?.accountNumber && (
                <Text style={styles.error}>{errors.accountNumber}</Text>
              )}

              <LabelInput
                label="Branch Name*"
                placeholder="Enter Branch Name"
                keyboardType="email-address"
                value={form.branchName}
                onChangeText={v => updateField('branchName', v)}
              />
              {errors?.branchName && (
                <Text style={styles.error}>{errors.branchName}</Text>
              )}

              <LabelInput
                label="Enter Account Holder Name*"
                placeholder="Enter Account Holder Name"
                keyboardType="email-address"
                value={form.accountHolder}
                onChangeText={v => updateField('accountHolder', v)}
              />
              {errors?.accountHolder && (
                <Text style={styles.error}>{errors.accountHolder}</Text>
              )}

              {!bankId && (
                <Pressable
                  style={styles.checkboxRow}
                  onPress={() => setIsChecked(!isChecked)}
                >
                  <Image
                    source={Icons.SelectedLargeIcon}
                    style={[
                      styles.checkboxIcon,
                      { opacity: isChecked ? 1 : 0.2 },
                    ]}
                    resizeMode="contain"
                  />
                  <Text style={styles.confirmText}>
                    I confirm these details are correct
                  </Text>
                </Pressable>
              )}

              {errors?.checkbox && (
                <Text style={[styles.error, { marginTop: 5 }]}>
                  {errors.checkbox}
                </Text>
              )}

              <Pressable
                style={styles.continueButton}
                onPress={handleContinue}
                disabled={progressBar}
              >
                {progressBar ? (
                  <ActivityIndicator size={'small'} />
                ) : (
                  <Text style={styles.continueText}>
                    {serviceProviderId ? 'Update' : 'Continue'}
                  </Text>
                )}
              </Pressable>
            </ScrollView>
          )}
        </Animated.View>
      </KeyboardAvoidingView>
    </View>
  );
};

const LabelInput = ({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = 'default',
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  keyboardType?: any;
}) => (
  <View style={styles.inputGroup}>
    <Text style={styles.label}>{label}</Text>
    {label.includes('IBAN') ? (
      <View
        style={{
          borderWidth: 1,
          borderColor: '#E0E0E0',
          borderRadius: 10,
          paddingLeft: 10,
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
        }}
      >
        <View style={{ paddingVertical: 13 }}>
          <Text
            style={{
              fontSize: fontPixel(16),
              fontFamily: FONTS.tenonRegularFont,
              borderRightWidth: 1,
              paddingRight: 5,
            }}
          >
            AE
          </Text>
        </View>
        <TextInput
          style={styles.textInput1}
          value={value}
          placeholder={placeholder}
          placeholderTextColor="#666"
          keyboardType={keyboardType}
          onChangeText={onChangeText}
          maxLength={21}
        />
      </View>
    ) : (
      <TextInput
        style={styles.textInput}
        value={value}
        placeholder={placeholder}
        placeholderTextColor="#666"
        keyboardType={keyboardType}
        onChangeText={onChangeText}
      />
    )}
  </View>
);

export default BankDetails;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#2D463E' },

  headerNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
    zIndex: 1,
  },
  backBtn: { flexDirection: 'row', alignItems: 'center' },
  backIcon: { height: heightPixel(15), width: widthPixel(15) },
  backText: {
    color: '#FFF',
    fontFamily: FONTS.tenonMediumFont,
    fontSize: fontPixel(16),
  },
  stepCounter: {
    color: '#FFF',
    fontFamily: FONTS.tenonMediumFont,
    fontSize: fontPixel(16),
  },

  whiteCard: {
    flex: 1,
    backgroundColor: '#FFF',
    borderTopLeftRadius: 35,
    borderTopRightRadius: 35,
    overflow: 'hidden',
  },
  whiteCardSmall: {
    flex: 0,
    height: '60%',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  scrollContent: { padding: 25, paddingBottom: 50 },

  mainTitle: {
    fontSize: fontPixel(24),
    fontFamily: FONTS.tenonMediumFont,
    textAlign: 'center',
    marginBottom: 10,
  },

  inputGroup: { marginBottom: 12, zIndex: 1 },
  label: {
    fontSize: fontPixel(16),
    marginBottom: 5,
    fontFamily: FONTS.tenonRegularFont,
    color: '#666666',
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    padding: 12,
    fontSize: fontPixel(16),
    fontFamily: FONTS.tenonRegularFont,
  },

  textInput1: {
    fontSize: fontPixel(16),
    fontFamily: FONTS.tenonRegularFont,
    flex: 1,
  },

  checkboxRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  checkboxIcon: {
    height: heightPixel(20),
    width: widthPixel(20),
  },
  confirmText: {
    marginLeft: 10,
    fontSize: fontPixel(16),
    fontFamily: FONTS.tenonRegularFont,
    color: '#666666',
  },
  continueButton: {
    backgroundColor: '#2D463E',
    padding: 16,
    borderRadius: 30,
    alignItems: 'center',
    marginTop: '15%',
    zIndex: 1,
  },
  continueText: {
    color: '#FFF',
    fontSize: fontPixel(18),
    fontFamily: FONTS.tenonMediumFont,
  },

  error: {
    color: 'red',
    fontSize: fontPixel(14),
    marginBottom: 5,
    fontFamily: FONTS.tenonRegularFont,
    marginTop: -10,
  },

  successWrapper: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
    padding: 30,
  },

  CheckIconBig: {
    width: widthPixel(100),
    height: heightPixel(100),
    marginBottom: 30,
  },
  title: {
    fontSize: fontPixel(24),
    fontFamily: FONTS.tenonMediumFont,
    color: '#264941',
  },
  subtitle: {
    fontSize: fontPixel(18),
    textAlign: 'center',
    fontFamily: FONTS.tenonRegularFont,
    color: '#666666',
  },
  subtitle1: {
    fontSize: fontPixel(18),
    textAlign: 'center',
    fontFamily: FONTS.tenonMediumFont,
    color: '#666666',
  },

  loginButton: {
    backgroundColor: '#264941',
    borderRadius: 30,
    alignItems: 'center',
    marginTop: 30,
    width: '70%',
    paddingVertical: 15,
  },
  loginText: {
    color: '#FFF',
    fontFamily: FONTS.tenonMediumFont,
    fontSize: fontPixel(18),
  },
  handle: {
    width: '40%',
    height: 4,
    backgroundColor: '#E5E7EB',
    alignSelf: 'center',
    marginVertical: 15,
  },
});
