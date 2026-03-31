import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useRef, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Image,
  ImageBackground,
  Dimensions,
  Animated,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { Icons, Images } from '../../../theme/AssetsUrl';
import { fontPixel, heightPixel, widthPixel } from '../../../utils/responsive';
import { FONTS } from '../../../theme/FontsLink';
import { DefaultStyle } from '../../../theme/styles/DefaultStyle';
import EmiratesData from '../../../json/Emirates.json';
import { spRegistrationStep4 } from '../../../../helpers/Services/userAuth';
import { getData } from '../../../utils/storage';
import DateTimePicker from '@react-native-community/datetimepicker';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../../types/AuthTypes';
import CustomToast from '../../CustomComponent/CustomToast';

const { height: windowHeight } = Dimensions.get('window');

type RegistrationScreenNavigationProp = NativeStackNavigationProp<
  AuthStackParamList,
  'BusinessInfo'
>;

const PickUpLocation: React.FC = ({ route }: any) => {
  const {
    formattedAddress,
    serviceProviderEmirates,
    serviceProviderAddress,
    serviceProviderAddress2,
    serviceProviderEmiratesTown,
    serviceProviderId,
    startTimeData,
    endTimeData,
  } = route.params;
  const navigation = useNavigation<RegistrationScreenNavigationProp>();
  const slideAnim = useRef(new Animated.Value(windowHeight)).current;

  const [emirate, setEmirate] = useState(
    serviceProviderEmirates
      ? serviceProviderEmirates
      : EmiratesData[0]?.country,
  );

  const [address1, setAddress1] = useState(serviceProviderAddress);
  const [address2, setAddress2] = useState(serviceProviderAddress2);
  const [town, setTown] = useState(serviceProviderEmiratesTown);
  const [showModal, setShowModal] = useState(false);
  const [startTime, setStartTime] = useState<Date | null>(
    startTimeData ? new Date(startTimeData) : null,
  );

  const [endTime, setEndTime] = useState<Date | null>(
    endTimeData ? new Date(endTimeData) : null,
  );

  const [progressBar, setProgressBar] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [showToast, setShowToast] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [autoFilled, setAutoFilled] = useState(true);

  const [showPicker, setShowPicker] = useState(false);
  const [pickerType, setPickerType] = useState<'start' | 'end'>('start');

  const [errorStatus, setErrorStatus] = useState<any>({});

  useEffect(() => {
    if (formattedAddress) {
      const parts = formattedAddress.split(',').map((p: any) => p.trim());

      const firstAddress = parts.slice(0, 2).join(', ');
      const secondAddress = parts.slice(2).join(', ');

      setAddress1(firstAddress);
      setAddress2(secondAddress);
      setAutoFilled(true);
    }
  }, [formattedAddress]);

  useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 400,
      useNativeDriver: true,
    }).start();
  }, []);

  const validatePickupLocation = () => {
    let errors: any = {};
    let isValid = true;

    if (!emirate?.trim()) {
      errors.emirateError = 'Select Emirate';
      isValid = false;
    }

    if (!address1?.trim()) {
      errors.address1Error = 'Enter Address Line 1';
      isValid = false;
    } else if (address1.trim().length < 3) {
      errors.address1Error = 'Address must be at least 3 characters';
      isValid = false;
    }

    // if (!town?.trim()) {
    //   errors.townError = 'Enter Town';
    //   isValid = false;
    // }

    if (!startTime) {
      errors.timeError = 'Select start time';
      isValid = false;
    } else if (!endTime) {
      errors.timeError = 'Select end time';
      isValid = false;
    } else if (endTime <= startTime) {
      errors.timeError = 'End time must be greater than start time';
      isValid = false;
    }

    setErrorStatus(errors);
    return isValid;
  };

  const handlePickupFunction = async () => {
    const user_id = await getData('user_id');
    let payload = {
      id: serviceProviderId ? serviceProviderId : user_id?.data,
      emirates: emirate,
      addressLine1: address1,
      addressLine2: address2,
      emirateTown: 'Dubai',
      collectionFromTime: formatTime(startTime),
      collectionToTime: formatTime(endTime),
      timeFromAMPM: formatTimeAMPM(startTime),
      timeToAMPM: formatTimeAMPM(endTime),
    };
    setProgressBar(true);
    await spRegistrationStep4(payload)
      .then(response => {
        console.log(response);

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
            navigation.navigate('BankDetails', {
              bankId: '',
              iban: '',
              bankName: '',
              accountNumber: '',
              branchAddress: '',
              accountHolderName: '',
              serviceProviderId: '',
            });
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
      .catch(error => {
        setProgressBar(false);
      });
  };

  const openPicker = (type: 'start' | 'end') => {
    setPickerType(type);
    setShowPicker(true);
  };

  const onChange = (_: any, selectedTime?: Date) => {
    if (!selectedTime) return;
    if (Platform.OS == 'android') {
      setShowPicker(false);
    }
    if (pickerType === 'start') {
      setStartTime(selectedTime);
      if (endTime && selectedTime >= endTime) {
        setEndTime(null);
      }
    } else {
      setEndTime(selectedTime);
    }
  };

  const formatTime = (date: Date | null) => {
    if (!date) return 'Select';

    const hours = date.getHours();
    const minutes = date.getMinutes();

    const formattedHours = (((hours + 11) % 12) + 1)
      .toString()
      .padStart(2, '0');

    const formattedMinutes = minutes.toString().padStart(2, '0');

    return `${formattedHours}:${formattedMinutes}`;
  };

  const formatTimeAMPM = (date: Date | null) => {
    if (!date) return 'Select';

    const hours = date.getHours();

    const amPm = hours >= 12 ? 'PM' : 'AM';

    return `${amPm}`;
  };

  return (
    <View style={styles.container}>
      {showToast && (
        <CustomToast message={toastMessage} isSuccess={isSuccess} />
      )}
      <View style={styles.header}>
        <View style={styles.nav}>
          <Pressable
            onPress={() => navigation.goBack()}
            style={{ flexDirection: 'row', alignItems: 'center', zIndex: 1 }}
          >
            <Image
              source={Icons.ArrowIcon}
              style={{ height: heightPixel(15), width: widthPixel(15) }}
              resizeMode="contain"
            />
            <Text style={[styles.navText, { marginLeft: 8 }]}>Back</Text>
          </Pressable>
          {!serviceProviderId && <Text style={styles.navText}>3/4</Text>}
        </View>

        <View style={{ alignItems: 'center', marginTop: -50 }}>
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
      </View>

      <Animated.View
        style={[styles.sheet, { transform: [{ translateY: slideAnim }] }]}
      >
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
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={styles.handle} />

          <ScrollView
            contentContainerStyle={styles.scrollPadding}
            keyboardShouldPersistTaps={'always'}
          >
            <Text style={styles.title}>Pickup Location & Timings</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Emirates*</Text>
              <Pressable
                style={styles.dropdown}
                onPress={() => setShowModal(true)}
              >
                <Text style={styles.inputText}>{emirate}</Text>
                <Image
                  source={Icons.ArrowGreenIcon}
                  resizeMode="contain"
                  style={{
                    height: heightPixel(10),
                    width: widthPixel(10),
                    transform: [{ rotate: '90deg' }],
                  }}
                  tintColor={'#000000'}
                />
              </Pressable>
              {errorStatus?.emirateError && (
                <Text
                  style={{
                    color: 'red',
                    fontFamily: FONTS.tenonRegularFont,
                    fontSize: fontPixel(14),
                  }}
                >
                  {errorStatus.emirateError}
                </Text>
              )}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Address Line 1*</Text>
              <TextInput
                style={styles.input}
                keyboardType="email-address"
                placeholder="Enter Address 1"
                placeholderTextColor={'#666'}
                value={address1}
                onChangeText={setAddress1}
              />
              {errorStatus?.address1Error && (
                <Text
                  style={{
                    color: 'red',
                    fontFamily: FONTS.tenonRegularFont,
                    fontSize: fontPixel(14),
                  }}
                >
                  {errorStatus.address1Error}
                </Text>
              )}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Address Line 2</Text>
              <TextInput
                placeholder="Enter Address 2"
                keyboardType="email-address"
                placeholderTextColor={'#666'}
                style={styles.input}
                value={address2}
                onChangeText={text => [setAddress2(text), setAutoFilled(false)]}
                selection={autoFilled ? { start: 0, end: 0 } : undefined}
                onSelectionChange={() => {
                  if (autoFilled) {
                    setAutoFilled(false);
                  }
                }}
              />
            </View>

            {/* <View style={styles.inputGroup}>
              <Text style={styles.label}>Town*</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter Town"
                keyboardType="email-address"
                placeholderTextColor={'#666'}
                value={town}
                onChangeText={setTown}
              />
              {errorStatus?.townError && (
                <Text
                  style={{
                    color: 'red',
                    fontFamily: FONTS.tenonRegularFont,
                    fontSize: fontPixel(14),
                  }}
                >
                  {errorStatus.townError}
                </Text>
              )}
            </View> */}

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Pickup Timings</Text>
              <View style={styles.timingRow}>
                <Pressable
                  style={styles.timeInput}
                  onPress={() => openPicker('start')}
                >
                  {startTime ? (
                    <View style={styles.timeInput}>
                      <Text style={styles.inputText}>
                        {formatTime(startTime)}
                      </Text>
                      <View style={styles.vDivider} />
                      <Text style={styles.inputText}>
                        {formatTimeAMPM(startTime)}
                      </Text>
                    </View>
                  ) : (
                    <Text style={styles.inputText}>Start Time</Text>
                  )}
                </Pressable>

                <Text style={styles.toText}>TO</Text>

                <Pressable
                  style={styles.timeInput}
                  onPress={() => startTime && openPicker('end')}
                  disabled={!startTime}
                >
                  {endTime ? (
                    <View style={styles.timeInput}>
                      <Text style={styles.inputText}>
                        {formatTime(endTime)}
                      </Text>
                      <View style={styles.vDivider} />
                      <Text style={styles.inputText}>
                        {formatTimeAMPM(endTime)}
                      </Text>
                    </View>
                  ) : (
                    <Text style={styles.inputText}>End Time</Text>
                  )}
                </Pressable>

                {/* <TouchableOpacity style={styles.addButton}>
                  <Text style={styles.addButtonText}>+</Text>
                </TouchableOpacity> */}
              </View>
              {errorStatus?.timeError && (
                <Text
                  style={{
                    color: 'red',
                    fontFamily: FONTS.tenonRegularFont,
                    fontSize: fontPixel(14),
                  }}
                >
                  {errorStatus.timeError}
                </Text>
              )}
            </View>
            <View style={{ height: heightPixel(35) }} />
            <Pressable
              style={styles.continueBtn}
              onPress={() => {
                if (!validatePickupLocation()) return;
                handlePickupFunction();
              }}
              disabled={progressBar}
            >
              {progressBar ? (
                <ActivityIndicator size={'small'} />
              ) : (
                <Text style={styles.continueBtnText}>
                  {serviceProviderId ? 'Update' : 'Continue'}
                </Text>
              )}
            </Pressable>
          </ScrollView>
        </KeyboardAvoidingView>
      </Animated.View>
      <Modal visible={showModal} animationType="slide" transparent={true}>
        <Pressable
          onPress={() => setShowModal(false)}
          style={{
            backgroundColor: '#000000aa',
            flex: 1,
            justifyContent: 'flex-end',
          }}
        >
          <View
            style={{
              backgroundColor: '#fff',
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
            }}
          >
            <View style={{ alignItems: 'center', paddingTop: 30 }}>
              <Text
                style={{
                  fontFamily: FONTS.tenonMediumFont,
                  fontSize: fontPixel(20),
                  color: '#000',
                  marginBottom: 10,
                }}
              >
                Select Emirates
              </Text>
              {EmiratesData?.map((item, index) => {
                return (
                  <Pressable
                    onPress={() => [
                      setEmirate(item?.country),
                      setShowModal(false),
                    ]}
                    key={index}
                    style={{
                      borderBottomWidth: 1,
                      width: '100%',
                      alignItems: 'center',
                      borderBottomColor: '#ddd',
                    }}
                  >
                    <View style={{ padding: 10 }}>
                      <Text
                        style={{
                          fontFamily: FONTS.tenonRegularFont,
                          fontSize: fontPixel(18),
                          color: '#000',
                        }}
                      >
                        {item?.country}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </Pressable>
      </Modal>
      {Platform.OS == 'android' ? (
        showPicker && (
          <DateTimePicker
            value={
              pickerType === 'start'
                ? startTime ?? new Date()
                : endTime ?? startTime ?? new Date()
            }
            mode="time"
            display={'default'}
            onChange={onChange}
            textColor="#000"
          />
        )
      ) : (
        <Modal
          visible={showPicker}
          transparent
          animationType="slide"
          onRequestClose={() => setShowPicker(false)}
        >
          <View
            style={{
              flex: 1,
              backgroundColor: 'rgba(0,0,0,0.4)',
              justifyContent: 'flex-end',
            }}
          >
            <View
              style={{
                backgroundColor: '#fff',
                paddingTop: 12,
                paddingBottom: 20,
                borderTopLeftRadius: 16,
                borderTopRightRadius: 16,
              }}
            >
              {Platform.OS == 'ios' && (
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    paddingHorizontal: 16,
                    marginBottom: 10,
                  }}
                >
                  <Pressable onPress={() => setShowPicker(false)}>
                    <Text style={{ color: '#999', fontSize: 16 }}>Cancel</Text>
                  </Pressable>

                  <Pressable onPress={() => setShowPicker(false)}>
                    <Text style={{ color: '#264941', fontSize: 16 }}>Done</Text>
                  </Pressable>
                </View>
              )}

              <View style={{ alignItems: 'center' }}>
                <DateTimePicker
                  value={
                    pickerType === 'start'
                      ? startTime ?? new Date()
                      : endTime ?? startTime ?? new Date()
                  }
                  mode="time"
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  onChange={onChange}
                  textColor="#000"
                />
              </View>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
};

export default PickUpLocation;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#233D33' },
  header: { height: '15%', paddingHorizontal: 20 },
  nav: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 20 },
  navText: {
    color: 'white',
    fontFamily: FONTS.tenonMediumFont,
    fontSize: fontPixel(16),
  },

  sheet: {
    flex: 1,
    backgroundColor: 'white',
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
  },
  scrollPadding: { paddingHorizontal: 24, paddingBottom: 0 },
  handle: {
    width: '40%',
    height: 4,
    backgroundColor: '#E5E7EB',
    alignSelf: 'center',
    marginVertical: 15,
  },
  title: {
    fontSize: fontPixel(24),
    fontFamily: FONTS.tenonMediumFont,
    color: '#264941',
    textAlign: 'center',
    marginBottom: 20,
  },

  inputGroup: { marginBottom: 16 },
  label: {
    color: '#666666',
    fontSize: fontPixel(16),
    marginBottom: 5,
    fontFamily: FONTS.tenonRegularFont,
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    paddingHorizontal: 15,
    fontSize: fontPixel(16),
    fontFamily: FONTS.tenonRegularFont,
    color: '#000000',
  },
  inputText: {
    fontSize: fontPixel(16),
    color: '#000000',
    fontFamily: FONTS.tenonRegularFont,
  },

  dropdown: {
    height: 50,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    paddingHorizontal: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dropdownArrow: { color: '#6B7280', fontSize: 12 },

  timingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  timeInput: {
    flex: 1,
    height: 50,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly',
  },
  vDivider: { width: 1, height: '50%', backgroundColor: '#D1D5DB' },
  toText: {
    marginHorizontal: 10,
    fontSize: fontPixel(16),
    color: '#000000',
    fontFamily: FONTS.tenonRegularFont,
  },

  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
  addButtonText: { fontSize: 24, color: '#6B7280', marginTop: -2 },

  continueBtn: {
    backgroundColor: '#2D433A',
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 30,
    zIndex: 99,
  },
  continueBtnText: {
    color: 'white',
    fontSize: fontPixel(16),
    fontFamily: FONTS.tenonMediumFont,
  },
});
