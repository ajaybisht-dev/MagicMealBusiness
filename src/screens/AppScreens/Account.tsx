import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  Text,
  View,
  StyleSheet,
  Image,
  Pressable,
  Modal,
  BackHandler,
  ActivityIndicator,
} from 'react-native';
import MainLayout from '../CustomComponent/MainLayout';
import { fontPixel, heightPixel, widthPixel } from '../../utils/responsive';
import { FONTS } from '../../theme/FontsLink';
import { Icons } from '../../theme/AssetsUrl';
import {
  useFocusEffect,
  useIsFocused,
  useNavigation,
} from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store/rootReducer';
import { getServiceProviderDetailsByIdApi } from '../../../helpers/Services/dashboard';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../types/AuthTypes';
import TextInputComponent from '../CustomComponent/TextInput';
import {
  changeProfilePassword,
  DeactivateUserAccount,
} from '../../../helpers/Services/userProfile';
import { validateOldPassword, validatePassword } from '../../utils/validation';
import CustomToast from '../CustomComponent/CustomToast';
import { DefaultStyle } from '../../theme/styles/DefaultStyle';
import { getData, removeData } from '../../utils/storage';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { setLoginData } from '../../store/Slices/loginSlice';
import DotLoader from '../CustomComponent/Skeleton/DotLoader';

type AccountScreenNavigationProp = NativeStackNavigationProp<
  AuthStackParamList,
  'BusinessInfo'
>;

type SectionTitleProps = {
  title: string;
  onPress: () => void;
  serviceProviderStatus: any;
};

export interface BusinessType {
  vendorTypeName: string;
  isActive: boolean;
  vendorOrder: number;
  id: string;
}

interface ValidationErrors {
  oldPassword?: string;
  newPassword?: string;
  confirmPassword?: string;
}

const SectionTitle: React.FC<SectionTitleProps> = ({
  title,
  onPress,
  serviceProviderStatus,
}) => {
  return (
    <View style={styles.headerRow}>
      <Text style={styles.sectionHeaderText}>{title}</Text>
      {title == 'Login Credentials' ? null : title == 'Business Type' &&
        serviceProviderStatus == 1 ? null : (
        <Pressable style={styles.editBtn} onPress={onPress}>
          <Image
            source={Icons.EditIcon}
            style={styles.editIcon}
            resizeMode="contain"
          />
          <Text style={styles.editText}>Edit</Text>
        </Pressable>
      )}
    </View>
  );
};

const Account: React.FC = () => {
  const isFocused = useIsFocused();
  const navigation = useNavigation<AccountScreenNavigationProp>();
  const dispatch = useDispatch();

  const loginDataStatus = useSelector(
    (state: RootState) => state?.loginSlice?.loginData as any,
  );

  const vendor_type_Selector = useSelector(
    (state: RootState) =>
      state.ventorAndMealSlice.vendor_types as BusinessType[],
  );

  const [showModal, setShowModal] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [validationError, setValidationError] = useState<ValidationErrors>({});
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [wrongPasswordMessage, setWrongPassowrdMessage] = useState('');
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [progressBar, setProgressBar] = useState(false);
  const [deleteAccountConfirmationModal, setDeleteAccountCofirmationModal] =
    useState(false);
  const [logoutConfirmationModal, setLogoutCofirmationModal] = useState(false);
  const [businessTypeName, setBusinessTypeName] = useState<any>('');
  const [loader, setLoader] = useState(false);

  const [serviceProviderAccountData, setServiceProviderAccountData] =
    useState<any>(null);

  useEffect(() => {
    if (isFocused) {
      setLoader(true);
      getServiceProviderDetailsById();
    }
  }, [isFocused]);

  const getServiceProviderDetailsById = async () => {
    let payload = {
      serviceProviderId: loginDataStatus?.serviceProviderId,
    };

    await getServiceProviderDetailsByIdApi(payload)
      .then(async response => {
        setLoader(false);
        if (response?.succeeded) {
          const userTokenRaw = await getData('userData');
          userTokenRaw.serviceProviderStatus =
            response?.data?.serviceProviderStatus;
          userTokenRaw.statusReason = response?.data?.statusReason;
          dispatch(setLoginData(userTokenRaw));
          if (
            response?.data?.serviceProviderStatus == 0 ||
            response?.data?.serviceProviderStatus == 2
          ) {
            setTimeout(() => {
              setShowModal(true);
            }, 100);
          } else {
            setShowModal(false);
          }
          let businessNameData = vendor_type_Selector.find(
            item => item?.id == response?.data?.vendorTypeID,
          );

          setBusinessTypeName(businessNameData?.vendorTypeName);
          setServiceProviderAccountData(response?.data);
        }
      })
      .catch(error => {
        // navigation.replace('AuthNavigation');
        setLoader(false);
      });
  };

  useFocusEffect(
    React.useCallback(() => {
      const onBackPress = () => {
        if (serviceProviderAccountData?.serviceProviderStatus === 1) {
          return false;
        }
        BackHandler.exitApp();
        return true;
      };

      const subscription = BackHandler.addEventListener(
        'hardwareBackPress',
        onBackPress,
      );

      return () => subscription.remove();
    }, [serviceProviderAccountData]),
  );

  const InfoRow = ({
    label,
    value,
    isLast,
    loaderState,
  }: {
    label: string;
    value: string;
    isLast?: boolean;
    loaderState: boolean;
  }) => (
    <View style={[styles.infoRow, isLast && { borderBottomWidth: 0 }]}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        onPress={() => setShowChangePassword(true)}
        disabled={label != 'Password'}
      >
        {loaderState ? (
          <View>
            <DotLoader />
          </View>
        ) : value ? (
          <Text
            style={[styles.value, label == 'Password' && { color: '#264941' }]}
          >
            {label == 'Business Name' && value?.length > 25
              ? value.slice(0, 25) + '...'
              : value}
          </Text>
        ) : (
          <View
            style={{ borderTopWidth: 1, borderTopColor: '#000', width: 10 }}
          />
        )}
      </Pressable>
    </View>
  );

  const convertToUTCISO = (time: string, ampm: 'AM' | 'PM'): string => {
    if (!time && !ampm) {
      return '';
    }
    const [h, m] = time.split(':').map(Number);
    let hours = h;

    if (ampm === 'PM' && hours !== 12) hours += 12;
    if (ampm === 'AM' && hours === 12) hours = 0;

    const date = new Date();
    date.setHours(hours, m, 0, 0);

    return date.toISOString();
  };

  const handleChangeSave = async () => {
    const errors: Record<string, string> = {};
    const newPasswordValidation = validatePassword(newPassword);
    const oldPasswordError = validateOldPassword(oldPassword);
    if (oldPasswordError) {
      errors.oldPassword = oldPasswordError;
    } else if (oldPassword == newPassword) {
      errors.newPassword = 'Old Password and New Password cannot be the same';
    } else if (newPasswordValidation) {
      errors.newPassword = newPasswordValidation;
    } else if (!confirmPassword) {
      errors.confirmPassword = 'Confirm Password is required';
    } else if (confirmPassword != newPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    if (Object.keys(errors).length > 0) {
      setValidationError(errors);
      return;
    }

    setValidationError({});
    let payload = {
      password: oldPassword,
      newPassword: newPassword,
      confirmNewPassword: confirmPassword,
    };
    setProgressBar(true);
    await changeProfilePassword(payload)
      .then(response => {
        setProgressBar(false);
        if (response?.succeeded) {
          setOldPassword('');
          setNewPassword('');
          setConfirmPassword('');
          setShowChangePassword(false);
          setShowToast(true);
          setToastMessage(response?.messages[0]);
          setIsSuccess(true);
          setTimeout(() => {
            setShowToast(false);
            handleAccountLogoutFunction(2);
          }, 2000);
        } else {
          setProgressBar(false);
          setWrongPassowrdMessage(response?.messages[0]);
        }
      })
      .catch(error => {
        setShowChangePassword(false);
        setProgressBar(false);
        setShowToast(true);
        setIsSuccess(false);
        setToastMessage('Something went wrong');
        setTimeout(() => {
          setShowToast(false);
        }, 1000);
      });
  };

  const handleDeleteAccountAPI = async () => {
    let payload = {
      serviceProviderID: serviceProviderAccountData?.id,
    };
    console.log(payload);

    await DeactivateUserAccount(payload).then(async (response: any) => {
      if (response?.succeeded) {
        // dispatch({ type: 'UserData/account_delete' });
        dispatch(setLoginData(null));
        await AsyncStorage.clear();
        setDeleteAccountCofirmationModal(false);
        setShowToast(true);
        setToastMessage(response?.messages[0]);
        setIsSuccess(true);
        setTimeout(() => {
          setShowToast(false);
          navigation.replace('AuthNavigation');
        }, 2000);
      } else {
        setDeleteAccountCofirmationModal(false);
        setShowToast(true);
        setToastMessage(response?.messages[0]);
        setIsSuccess(false);
        setTimeout(() => {
          setShowToast(false);
        }, 1000);
      }
    });
  };

  const handleAccountLogoutFunction = async (flag: any) => {
    setLogoutCofirmationModal(false);
    await removeData('userData');
    await removeData('user_id');
    dispatch(setLoginData(null));
    if (flag == 1) {
      setShowToast(true);
      setToastMessage('Logout Successfully');
      setIsSuccess(true);
      setTimeout(() => {
        setIsSuccess(false);
        navigation.replace('AuthNavigation');
      }, 1000);
    } else {
      navigation.replace('AuthNavigation');
    }
  };

  const handleAccountLogout = async () => {
    setLogoutCofirmationModal(true);
  };

  const handleIBANNumber = (iban: any) => {
    const withoutAE = iban.replace(/^AE/i, '');
    return withoutAE;
  };

  return (
    <View style={{ flex: 1 }}>
      {showToast && (
        <CustomToast message={toastMessage} isSuccess={isSuccess} />
      )}
      <MainLayout
        onMenuPress={() => console.log('Menu')}
        onNotificationPress={() => console.log('Notification')}
        title={'My Account'}
      >
        <View style={{ paddingTop: 10, paddingBottom: 60 }}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContainer}
          >
            <SectionTitle
              title="Business Info"
              serviceProviderStatus={
                serviceProviderAccountData?.serviceProviderStatus
              }
              onPress={() =>
                navigation.navigate('BusinessInfo', {
                  serviceProviderId: loginDataStatus?.serviceProviderId,
                  businessType: '',
                  businessName: serviceProviderAccountData?.serviceProviderName,
                  serviceProviderAddress:
                    serviceProviderAccountData?.serviceProviderAddress,
                  serviceProviderAddress2:
                    serviceProviderAccountData?.serviceProviderAddress2,
                  tradeLicenseNumber:
                    serviceProviderAccountData?.tradeLicenseNumber,
                  businessContactNo:
                    serviceProviderAccountData?.businessProviderPhone,
                  latitudeData: serviceProviderAccountData?.latitude,
                  longitudeData: serviceProviderAccountData?.longitude,
                  ratingData: serviceProviderAccountData?.serviceProviderRating,
                })
              }
            />
            <View style={styles.whiteCard}>
              <InfoRow
                label="Business Name"
                value={serviceProviderAccountData?.serviceProviderName}
                loaderState={loader}
              />
              <InfoRow
                label="Trade License No."
                value={serviceProviderAccountData?.tradeLicenseNumber}
                loaderState={loader}
              />
              <InfoRow
                label="Business Contact No."
                value={serviceProviderAccountData?.businessProviderPhone}
                isLast={true}
                loaderState={loader}
              />
            </View>

            <SectionTitle
              title="Business Type"
              serviceProviderStatus={
                serviceProviderAccountData?.serviceProviderStatus
              }
              onPress={() =>
                navigation.navigate('SelectBusinessType', {
                  businessType: businessTypeName,
                  serviceProviderId: serviceProviderAccountData?.id,
                  routeId: 2,
                })
              }
            />

            <View style={styles.whiteCard}>
              <InfoRow
                label="Business Type"
                value={businessTypeName}
                loaderState={loader}
              />
            </View>

            <SectionTitle
              title="Location & Timings"
              serviceProviderStatus={
                serviceProviderAccountData?.serviceProviderStatus
              }
              onPress={() =>
                navigation.navigate('PickUpLocation', {
                  serviceProviderId: loginDataStatus?.serviceProviderId,
                  formattedAddress: '',
                  serviceProviderEmirates: serviceProviderAccountData?.emirates,
                  serviceProviderAddress:
                    serviceProviderAccountData?.serviceProviderAddress,
                  serviceProviderAddress2:
                    serviceProviderAccountData?.serviceProviderAddress2,
                  serviceProviderEmiratesTown:
                    serviceProviderAccountData?.emiratesTown,
                  startTimeData: convertToUTCISO(
                    serviceProviderAccountData?.collectionFromTime,
                    serviceProviderAccountData?.timeFromAMPM,
                  ),
                  endTimeData: convertToUTCISO(
                    serviceProviderAccountData?.collectionToTime,
                    serviceProviderAccountData?.timeToAMPM,
                  ),
                })
              }
            />
            <View style={styles.whiteCard}>
              {serviceProviderAccountData?.serviceProviderAddress && (
                <View style={styles.locationPadding}>
                  <Text style={styles.locationText}>
                    {serviceProviderAccountData?.serviceProviderAddress}
                    {'\n'}
                    {serviceProviderAccountData?.serviceProviderAddress2}
                  </Text>
                </View>
              )}
              <View style={[styles.inputGroup, { marginBottom: 10 }]}>
                <Text
                  style={[
                    [styles.sectionHeaderText, { fontSize: fontPixel(17) }],
                    { marginTop: 10, marginBottom: 10 },
                  ]}
                >
                  Pickup Timings
                </Text>
                <View style={styles.timingRow}>
                  <Pressable style={styles.timeInput}>
                    {serviceProviderAccountData?.collectionFromTime ? (
                      <View style={styles.timeInput}>
                        <Text style={styles.inputText}>
                          {serviceProviderAccountData?.collectionFromTime}
                        </Text>
                        <View style={styles.vDivider} />
                        <Text style={styles.inputText}>
                          {serviceProviderAccountData?.timeFromAMPM}
                        </Text>
                      </View>
                    ) : (
                      <View style={styles.timeInput}>
                        <View
                          style={{ borderTopWidth: 1, width: widthPixel(10) }}
                        />
                        <View style={styles.vDivider} />
                        <View
                          style={{ borderTopWidth: 1, width: widthPixel(10) }}
                        />
                      </View>
                    )}
                  </Pressable>

                  <Text style={styles.toText}>TO</Text>

                  <Pressable style={styles.timeInput}>
                    {serviceProviderAccountData?.collectionToTime ? (
                      <View style={styles.timeInput}>
                        <Text style={styles.inputText}>
                          {serviceProviderAccountData?.collectionToTime}
                        </Text>
                        <View style={styles.vDivider} />
                        <Text style={styles.inputText}>
                          {serviceProviderAccountData?.timeToAMPM}
                        </Text>
                      </View>
                    ) : (
                      <View style={styles.timeInput}>
                        <View
                          style={{ borderTopWidth: 1, width: widthPixel(10) }}
                        />
                        <View style={styles.vDivider} />
                        <View
                          style={{ borderTopWidth: 1, width: widthPixel(10) }}
                        />
                      </View>
                    )}
                  </Pressable>
                </View>
              </View>
            </View>
            <SectionTitle
              title="Bank Details"
              serviceProviderStatus={
                serviceProviderAccountData?.serviceProviderStatus
              }
              onPress={() =>
                navigation.navigate('BankDetails', {
                  bankId:
                    serviceProviderAccountData?.serviceProviderBankMaster?.id,
                  serviceProviderId: loginDataStatus?.serviceProviderId,
                  iban: serviceProviderAccountData?.serviceProviderBankMaster
                    ?.iban
                    ? handleIBANNumber(
                        serviceProviderAccountData?.serviceProviderBankMaster
                          ?.iban,
                      )
                    : '',
                  bankName:
                    serviceProviderAccountData?.serviceProviderBankMaster
                      ?.bankName,
                  accountNumber:
                    serviceProviderAccountData?.serviceProviderBankMaster
                      ?.accountNumber,
                  branchAddress:
                    serviceProviderAccountData?.serviceProviderBankMaster
                      ?.branchAddress,
                  accountHolderName:
                    serviceProviderAccountData?.serviceProviderBankMaster
                      ?.accountHolderName,
                })
              }
            />
            <View style={styles.whiteCard}>
              <InfoRow
                label="IBAN"
                value={
                  serviceProviderAccountData?.serviceProviderBankMaster?.iban
                }
                loaderState={loader}
              />
              <InfoRow
                label="Bank Name"
                value={
                  serviceProviderAccountData?.serviceProviderBankMaster
                    ?.bankName
                }
                loaderState={loader}
              />
              <InfoRow
                label="Account Number"
                value={
                  serviceProviderAccountData?.serviceProviderBankMaster
                    ?.accountNumber
                }
                loaderState={loader}
              />
              <InfoRow
                label="Branch Name"
                value={
                  serviceProviderAccountData?.serviceProviderBankMaster
                    ?.branchAddress
                }
                loaderState={loader}
              />
              <InfoRow
                label="A/c Holder Name"
                value={
                  serviceProviderAccountData?.serviceProviderBankMaster
                    ?.accountHolderName
                }
                isLast={true}
                loaderState={loader}
              />
            </View>

            <SectionTitle
              title="Contact Person"
              serviceProviderStatus={
                serviceProviderAccountData?.serviceProviderStatus
              }
              onPress={() =>
                navigation.navigate('PersonalUpdate', {
                  serviceProviderId: serviceProviderAccountData?.id,
                  fullNameData: serviceProviderAccountData?.fullName,
                  phoneData: serviceProviderAccountData?.serviceProviderPhone,
                  emailData: serviceProviderAccountData?.serviceProviderEmail,
                  emiratesIDData: serviceProviderAccountData?.emiratesID,
                })
              }
            />
            <View style={styles.whiteCard}>
              <InfoRow
                label="Name"
                value={serviceProviderAccountData?.fullName}
                loaderState={loader}
              />
              <InfoRow
                label="Mobile No."
                value={serviceProviderAccountData?.serviceProviderPhone}
                loaderState={loader}
              />
              <InfoRow
                label="Email ID"
                value={serviceProviderAccountData?.serviceProviderEmail}
                loaderState={loader}
              />
              <InfoRow
                label="Emirates ID No."
                value={serviceProviderAccountData?.emiratesID}
                isLast={true}
                loaderState={loader}
              />
            </View>

            <SectionTitle
              title="Login Credentials"
              serviceProviderStatus={
                serviceProviderAccountData?.serviceProviderStatus
              }
              onPress={() => console.log('')}
            />
            <View style={styles.whiteCard}>
              <InfoRow
                label="Username"
                value={serviceProviderAccountData?.serviceProviderEmail}
                loaderState={loader}
              />
              <InfoRow
                label="Password"
                value="Change Password"
                isLast={true}
                loaderState={loader}
              />
            </View>

            <Pressable
              onPress={() => setDeleteAccountCofirmationModal(true)}
              style={{
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                marginTop: 30,
                alignSelf: 'center',
              }}
            >
              <Image
                source={Icons.DeleteIcon}
                resizeMode="contain"
                style={{ height: heightPixel(20), width: widthPixel(20) }}
                tintColor={'#666666'}
              />
              <Text
                style={{
                  marginLeft: 10,
                  color: '#666666',
                  fontFamily: FONTS.tenonMediumFont,
                  fontSize: fontPixel(16),
                }}
              >
                Delete Account
              </Text>
            </Pressable>
            <Pressable
              style={{ marginTop: '8%', alignSelf: 'center' }}
              onPress={() => handleAccountLogout()}
            >
              <Text
                style={{
                  color: '#666666',
                  fontFamily: FONTS.tenonMediumFont,
                  fontSize: fontPixel(16),
                }}
              >
                {'Logout'}
              </Text>
            </Pressable>
            <View style={{ height: heightPixel(60) }} />
          </ScrollView>
        </View>
        <Modal
          visible={showModal}
          transparent
          animationType="fade"
          statusBarTranslucent
        >
          <View style={styles.overlay}>
            {serviceProviderAccountData?.serviceProviderStatus == 2 && (
              <View style={styles.modalContainer}>
                <Text style={styles.title}>Account Rejected</Text>

                <Text style={styles.message}>
                  Your account is Rejected. Below are the details:
                </Text>
                <Text style={styles.message}>
                  {serviceProviderAccountData?.statusReason}
                </Text>
                <Pressable
                  style={styles.button}
                  onPress={() => setShowModal(false)}
                >
                  <Text style={styles.buttonText}>Close</Text>
                </Pressable>
              </View>
            )}
            {serviceProviderAccountData?.serviceProviderStatus == 0 && (
              <View style={styles.modalContainer}>
                <Text style={styles.message}>
                  Your account is not approved due to missing details. Please
                  complete the pending information to proceed.
                </Text>
                <Pressable
                  style={[styles.button, { backgroundColor: '#264941' }]}
                  onPress={() => setShowModal(false)}
                >
                  <Text style={styles.buttonText}>Close</Text>
                </Pressable>
              </View>
            )}
          </View>
        </Modal>
        <Modal
          visible={showChangePassword}
          transparent={true}
          animationType="none"
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContainer1}>
              <View
                style={{
                  display: 'flex',
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <View>
                  <Text
                    style={{
                      fontSize: fontPixel(22),
                      fontFamily: FONTS.tenonBoldFont,
                      marginBottom: 10,
                      color: '#000000',
                    }}
                  >
                    Change Password
                  </Text>
                </View>
                <Pressable
                  style={{ height: heightPixel(20), width: widthPixel(20) }}
                  onPress={() => [
                    setShowChangePassword(false),
                    setValidationError({}),
                    setOldPassword(''),
                    setNewPassword(''),
                    setConfirmPassword(''),
                    setWrongPassowrdMessage(''),
                  ]}
                >
                  <Image
                    source={Icons.CrossIcon}
                    style={styles.editIcon}
                    resizeMode="contain"
                    tintColor={'#000000'}
                  />
                </Pressable>
              </View>

              <View>
                <Text style={[styles.label, { marginBottom: 5 }]}>
                  Old Password
                </Text>
                <TextInputComponent
                  placeholder="Enter old password"
                  value={oldPassword}
                  onChangeText={text => {
                    const filtered = text.replace(
                      /[\s\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu,
                      '',
                    );
                    if (filtered?.length > 0) {
                      setWrongPassowrdMessage('');
                    }
                    setOldPassword(filtered);

                    if (validationError.oldPassword) {
                      setValidationError(prev => ({
                        ...prev,
                        oldPassword: '',
                      }));
                    }
                  }}
                  secureTextEntry
                  isPassword
                />

                {validationError.oldPassword && (
                  <Text style={styles.errorText}>
                    {validationError.oldPassword}
                  </Text>
                )}
                {wrongPasswordMessage && (
                  <Text style={styles.errorText}>{wrongPasswordMessage}</Text>
                )}
                <Text style={[styles.label, { marginBottom: 5, marginTop: 5 }]}>
                  New Password
                </Text>
                <TextInputComponent
                  placeholder="Enter new password"
                  value={newPassword}
                  onChangeText={text => {
                    const filtered = text.replace(
                      /[\s\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu,
                      '',
                    );
                    setNewPassword(filtered);
                    if (validationError.newPassword)
                      setValidationError(prev => ({
                        ...prev,
                        password: '',
                      }));
                  }}
                  secureTextEntry
                  isPassword
                />
                {validationError.newPassword && (
                  <Text style={styles.errorText}>
                    {validationError.newPassword}
                  </Text>
                )}
                <Text style={[styles.label, { marginBottom: 5, marginTop: 5 }]}>
                  Confirm Password
                </Text>
                <TextInputComponent
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChangeText={text => {
                    const filtered = text.replace(
                      /[\s\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu,
                      '',
                    );
                    setConfirmPassword(filtered);
                    if (validationError.newPassword)
                      setValidationError(prev => ({
                        ...prev,
                        confirmPassword: '',
                      }));
                  }}
                  secureTextEntry
                  isPassword
                />
                {validationError.confirmPassword && (
                  <Text style={styles.errorText}>
                    {validationError.confirmPassword}
                  </Text>
                )}
              </View>
              <Pressable
                style={[
                  styles.saveButton,
                  {
                    backgroundColor: '#264941',
                    width: '100%',
                    alignSelf: 'center',
                  },
                ]}
                disabled={progressBar}
                onPress={handleChangeSave}
              >
                {progressBar ? (
                  <ActivityIndicator size={'small'} />
                ) : (
                  <Text style={styles.saveText}>Submit</Text>
                )}
              </Pressable>
            </View>
          </View>
        </Modal>
        <Modal
          visible={deleteAccountConfirmationModal}
          animationType="none"
          transparent
        >
          <Pressable
            style={{ flex: 1, backgroundColor: '#000000aa' }}
            onPress={() => setDeleteAccountCofirmationModal(false)}
          >
            <View
              style={{
                position: 'absolute',
                backgroundColor: '#fff',
                bottom: 0,
                width: '100%',
                borderTopLeftRadius: 60,
                borderTopRightRadius: 60,
              }}
            >
              <View
                style={{
                  alignItems: 'center',
                  paddingTop: '5%',
                  paddingBottom: '10%',
                }}
              >
                <View
                  style={{
                    height: heightPixel(25),
                    width: widthPixel(25),
                    marginBottom: 15,
                  }}
                >
                  <Image
                    source={Icons.DeleteIcon}
                    style={DefaultStyle.imageSize}
                    resizeMode="contain"
                    tintColor={'#264941'}
                  />
                </View>
                <View style={{ alignItems: 'center', marginBottom: 20 }}>
                  <Text style={styles.confirmationText}>
                    Are you sure you want to
                  </Text>
                  <Text style={styles.confirmationText}>
                    delete your account?
                  </Text>
                </View>
                <View
                  style={{
                    display: 'flex',
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    width: '60%',
                  }}
                >
                  <Pressable
                    style={styles.accountDeleteButton}
                    onPress={() => setDeleteAccountCofirmationModal(false)}
                  >
                    <Text style={styles.deleteText}>Cancel</Text>
                  </Pressable>
                  <Pressable
                    style={[
                      styles.accountDeleteButton,
                      { backgroundColor: '#264941' },
                    ]}
                    onPress={() => handleDeleteAccountAPI()}
                  >
                    <Text style={[styles.deleteText, { color: '#fff' }]}>
                      Confirm
                    </Text>
                  </Pressable>
                </View>
              </View>
            </View>
          </Pressable>
        </Modal>
        <Modal
          visible={logoutConfirmationModal}
          animationType="none"
          transparent
        >
          <Pressable
            style={{ flex: 1, backgroundColor: '#000000aa' }}
            onPress={() => setLogoutCofirmationModal(false)}
          >
            <View
              style={{
                position: 'absolute',
                backgroundColor: '#fff',
                bottom: 0,
                width: '100%',
                borderTopLeftRadius: 60,
                borderTopRightRadius: 60,
              }}
            >
              <View
                style={{
                  alignItems: 'center',
                  paddingTop: '5%',
                  paddingBottom: '10%',
                }}
              >
                <View
                  style={{
                    height: heightPixel(25),
                    width: widthPixel(25),
                    marginBottom: 15,
                  }}
                >
                  <Image
                    source={Icons.DeleteIcon}
                    style={DefaultStyle.imageSize}
                    resizeMode="contain"
                    tintColor={'#264941'}
                  />
                </View>
                <View style={{ alignItems: 'center', marginBottom: 20 }}>
                  <Text style={styles.confirmationText}>
                    Are you sure you want to
                  </Text>
                  <Text style={styles.confirmationText}>Logout?</Text>
                </View>
                <View
                  style={{
                    display: 'flex',
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    width: '60%',
                  }}
                >
                  <Pressable
                    style={styles.accountDeleteButton}
                    onPress={() => setLogoutCofirmationModal(false)}
                  >
                    <Text style={styles.deleteText}>Cancel</Text>
                  </Pressable>
                  <Pressable
                    style={[
                      styles.accountDeleteButton,
                      { backgroundColor: '#264941' },
                    ]}
                    onPress={() => handleAccountLogoutFunction(1)}
                  >
                    <Text style={[styles.deleteText, { color: '#fff' }]}>
                      Confirm
                    </Text>
                  </Pressable>
                </View>
              </View>
            </View>
          </Pressable>
        </Modal>
      </MainLayout>
    </View>
  );
};

const styles = StyleSheet.create({
  scrollContainer: {
    paddingHorizontal: 10,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    marginTop: 15,
  },
  sectionHeaderText: {
    fontSize: fontPixel(18),
    fontFamily: FONTS.tenonMediumFont,
    color: '#2E2E2E',
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  editIcon: {
    width: widthPixel(18),
    height: widthPixel(18),
    marginRight: 4,
    tintColor: '#264941',
  },
  editText: {
    fontSize: fontPixel(14),
    color: '#264941',
    fontFamily: FONTS.tenonMediumFont,
  },
  whiteCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderTopLeftRadius: 0,
    borderWidth: 1,
    borderColor: '#E8E8E8',
    paddingHorizontal: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  label: {
    fontSize: fontPixel(16),
    color: '#2E2E2E',
    fontFamily: FONTS.tenonRegularFont,
  },
  value: {
    fontSize: fontPixel(16),
    color: '#2E2E2E',
    fontFamily: FONTS.tenonMediumFont,
    textAlign: 'right',
  },
  locationPadding: {
    paddingVertical: 10,
  },
  locationText: {
    fontSize: fontPixel(16),
    color: '#23302A',
    lineHeight: 24,
    fontFamily: FONTS.tenonRegularFont,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '85%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: fontPixel(20),
    fontFamily: FONTS.tenonMediumFont,
    color: '#D32F2F',
    marginBottom: 10,
  },
  message: {
    fontSize: fontPixel(18),
    color: '#555',
    textAlign: 'center',
    fontFamily: FONTS.tenonMediumFont,
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#D32F2F',
    paddingVertical: 10,
    paddingHorizontal: 30,
    borderRadius: 20,
  },
  buttonText: {
    color: '#fff',
    fontSize: fontPixel(15),
    fontFamily: FONTS.tenonMediumFont,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  modalContainer1: {
    width: '85%',
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 15,
  },
  errorText: {
    color: 'red',
    fontSize: fontPixel(14),
    marginTop: 4,
    fontFamily: FONTS.tenonRegularFont,
    marginBottom: 6,
  },
  saveButton: {
    borderRadius: 50,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#264941',
    marginTop: 20,
    width: '45%',
  },
  saveText: {
    color: '#fff',
    fontFamily: FONTS.tenonMediumFont,
    fontSize: 15,
  },
  accountDeleteButton: {
    borderWidth: 1,
    borderRadius: 50,
    width: '45%',
    alignItems: 'center',
    paddingVertical: 8,
    borderColor: '#264941',
  },
  deleteText: {
    fontSize: fontPixel(16),
    fontFamily: FONTS.tenonMediumFont,
    color: '#264941',
  },
  confirmationText: {
    color: '#264941',
    fontSize: fontPixel(18),
    fontFamily: FONTS.tenonMediumFont,
  },
  inputGroup: { marginBottom: 0 },
  label1: {
    color: '#666666',
    fontSize: fontPixel(16),
    marginBottom: 5,
    fontFamily: FONTS.tenonRegularFont,
  },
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
    // borderTopLeftRadius: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly',
    // backgroundColor: '#fff',
    // elevation: 2,
    // shadowColor: '#000',
    // shadowOffset: { width: 0, height: 1 },
    // shadowOpacity: 0.05,
    // shadowRadius: 2,
  },
  vDivider: { width: 1, height: '50%', backgroundColor: '#D1D5DB' },
  toText: {
    marginHorizontal: 10,
    fontSize: fontPixel(16),
    color: '#000000',
    fontFamily: FONTS.tenonRegularFont,
  },
  inputText: {
    fontSize: fontPixel(16),
    color: '#000000',
    fontFamily: FONTS.tenonRegularFont,
  },
});

export default Account;
