import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  Text,
  View,
  StyleSheet,
  Pressable,
  Image,
  Modal,
} from 'react-native';
import MainLayout from '../CustomComponent/MainLayout';
import { fontPixel, heightPixel, widthPixel } from '../../utils/responsive';
import { FONTS } from '../../theme/FontsLink';
import { Icons } from '../../theme/AssetsUrl';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { RootState } from '../../store/rootReducer';
import { useDispatch, useSelector } from 'react-redux';
import {
  getServiceProviderDetailsByIdApi,
  getServiceProviderTodayDashboard,
} from '../../../helpers/Services/dashboard';
import { getData } from '../../utils/storage';
import { setInventoryData, setLoginData } from '../../store/Slices/loginSlice';

const HomeScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const dispatch = useDispatch();
  const isFocused = useIsFocused();

  const loginDataStatus = useSelector(
    (state: RootState) => state?.loginSlice?.loginData as any,
  );

  const [showModal, setShowModal] = useState(false);
  const [serviceProviderData, setServiceProviderData] = useState<any>(null);
  const [serviceProviderTodayData, setServiceProviderTodayData] =
    useState<any>(null);

  useEffect(() => {
    if (isFocused) {
      handleGetServiceProviderTodayDashboard();
      getServiceProviderDetailsById();
    }
  }, [isFocused]);

  const handleGetServiceProviderTodayDashboard = async () => {
    let payload = {
      serviceProviderId: loginDataStatus?.serviceProviderId,
    };
    await getServiceProviderTodayDashboard(payload).then(response => {
      if (response?.succeeded) {
        setServiceProviderTodayData(response?.data);
      }
    });
  };

  const getServiceProviderDetailsById = async () => {
    const userTokenRaw = await getData('userData');
    let payload = {
      serviceProviderId: userTokenRaw?.serviceProviderId,
    };

    await getServiceProviderDetailsByIdApi(payload).then(response => {
      if (response?.succeeded) {
        userTokenRaw.serviceProviderStatus =
          response?.data?.serviceProviderStatus;
        userTokenRaw.statusReason = response?.data?.statusReason;
        setServiceProviderData(response?.data);
        dispatch(setInventoryData(response?.data));
        dispatch(setLoginData(userTokenRaw));
      }
    });
  };

  const formatDate = (dateString: string): string => {
    if (!dateString) return '';

    const date = new Date(dateString);

    const day = date.getDate();
    const year = date.getFullYear();

    const monthNames = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ];

    const month = monthNames[date.getMonth()];

    const getDaySuffix = (day: number) => {
      if (day > 3 && day < 21) return 'th';
      switch (day % 10) {
        case 1:
          return 'st';
        case 2:
          return 'nd';
        case 3:
          return 'rd';
        default:
          return 'th';
      }
    };

    return `${day}${getDaySuffix(day)} ${month} ${year}`;
  };

  return (
    <MainLayout
      onMenuPress={() => console.log('Menu')}
      onNotificationPress={() => console.log('Notification')}
      title={`Hello, ${serviceProviderData?.fullName}`}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContainer}
      >
        <View style={styles.headerRow}>
          <Text style={styles.todayText}>Today’s</Text>
          <Text style={styles.dateText}>
            {formatDate(serviceProviderTodayData?.todayDate)}
          </Text>
        </View>

        <View style={styles.row}>
          <Pressable
            style={styles.cardSmall}
            onPress={() =>
              navigation.navigate('TodaysOrder', {
                tabName: 'New Orders',
              })
            }
          >
            <View style={styles.iconContainer}>
              <Image
                source={Icons.NewOrderIcon}
                resizeMode="contain"
                style={styles.iconStyle}
              />
            </View>
            <View>
              <Text style={styles.cardNumber}>
                {serviceProviderTodayData?.todayNewOrders}
              </Text>
              <Text style={styles.cardLabel}>New Orders</Text>
            </View>
          </Pressable>

          <Pressable
            style={styles.cardSmall}
            onPress={() =>
              navigation.navigate('TodaysOrder', {
                tabName: 'Completed',
              })
            }
          >
            <View style={styles.iconContainer}>
              <Image
                source={Icons.PickedIcon}
                resizeMode="contain"
                style={styles.iconStyle}
              />
            </View>
            <View>
              <Text style={styles.cardNumber}>
                {serviceProviderTodayData?.todayPickedOrders}
              </Text>
              <Text style={styles.cardLabel}>Order Picked</Text>
            </View>
          </Pressable>
        </View>
        <View style={styles.cardLarge}>
          <View style={[styles.iconContainer, styles.absoluteIcon]}>
            <Image
              source={Icons.SaleIcon}
              resizeMode="contain"
              style={styles.iconStyle}
            />
          </View>
          <View style={styles.salesContent}>
            <Text style={styles.salesAmount}>{`AED ${
              serviceProviderTodayData?.todayTotalSales ?? 0
            }`}</Text>
            <Text style={styles.cardLabel}>Total Sales</Text>
          </View>
        </View>

        <View style={styles.row}>
          <Pressable
            style={styles.cardSmall}
            onPress={() => {
              if (serviceProviderTodayData?.inventoryLeft > 0) {
                navigation.navigate('Inventory', {
                  inventoryLeft: serviceProviderTodayData?.inventoryLeft,
                });
              }
            }}
          >
            <View style={styles.iconContainer}>
              <Image
                source={Icons.InventoryIcon}
                resizeMode="contain"
                style={styles.iconStyle}
              />
            </View>
            <View>
              <Text style={styles.cardNumber}>
                {serviceProviderTodayData?.inventoryLeft}
              </Text>
              <Text style={styles.cardLabel}>Inventory Left</Text>
            </View>
          </Pressable>

          <Pressable
            style={[styles.cardSmall, styles.addInventoryCard]}
            onPress={() => {
              if (loginDataStatus?.serviceProviderStatus == 1) {
                navigation.navigate('Inventory', {
                  inventoryLeft: serviceProviderTodayData?.inventoryLeft,
                });
              } else {
                setShowModal(true);
              }
            }}
          >
            <View style={styles.addIconContainer}>
              <Image
                source={Icons.AddInventoryIcon}
                resizeMode="contain"
                style={styles.iconStyle}
              />
            </View>
            <Text style={styles.addInventoryText}>Add Inventory</Text>
          </Pressable>
        </View>
        <View style={{ height: heightPixel(120) }} />
      </ScrollView>
      <Modal
        visible={showModal}
        transparent
        animationType="fade"
        statusBarTranslucent
      >
        <View style={styles.overlay}>
          {loginDataStatus?.serviceProviderStatus == 2 && (
            <View style={styles.modalContainer}>
              <Text style={styles.title}>Account Rejected</Text>

              <Text style={styles.message}>
                Your account is Rejected. Below are the details:
              </Text>
              <Text style={styles.message}>
                {loginDataStatus?.statusReason}
              </Text>
              <Pressable
                style={styles.button}
                onPress={() => setShowModal(false)}
              >
                <Text style={styles.buttonText}>Close</Text>
              </Pressable>
            </View>
          )}
          {loginDataStatus?.serviceProviderStatus == 0 && (
            <View style={styles.modalContainer}>
              <Text style={[styles.title, { color: '#264941' }]}>
                In Process
              </Text>

              <Text style={styles.message}>
                Your account is in the approval process.
              </Text>
              <Text style={styles.message}>
                Our team is reviewing your details and you will be informed once
                the approval is completed.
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
    </MainLayout>
  );
};

const styles = StyleSheet.create({
  scrollContainer: {
    paddingHorizontal: widthPixel(10),
    paddingTop: heightPixel(10),
  },
  headerRow: {
    marginBottom: heightPixel(25),
  },
  todayText: {
    fontSize: fontPixel(26),
    fontFamily: FONTS.tenonBoldFont,
    color: '#23302A',
  },
  dateText: {
    fontSize: fontPixel(18),
    fontFamily: FONTS.tenonMediumFont,
    color: '#666666',
    marginTop: 2,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: heightPixel(18),
  },
  cardSmall: {
    backgroundColor: '#FFFFFF',
    width: '47.5%',
    borderRadius: 15,
    borderTopLeftRadius: 0,
    padding: 12,
    height: heightPixel(160),
    justifyContent: 'space-between',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  cardLarge: {
    backgroundColor: '#FFFFFF',
    width: '100%',
    borderRadius: 18,
    padding: 20,
    height: heightPixel(140),
    justifyContent: 'flex-end',
    marginBottom: heightPixel(18),
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  iconContainer: {
    backgroundColor: '#E5FB59',
    width: widthPixel(60),
    height: widthPixel(60),
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'flex-end',
  },
  absoluteIcon: {
    position: 'absolute',
    top: 15,
    right: 15,
  },
  addInventoryCard: {
    backgroundColor: '#DEDEDE',
  },
  addIconContainer: {
    backgroundColor: '#FFFFFFaa',
    width: widthPixel(60),
    height: widthPixel(60),
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    alignSelf: 'flex-end',
    overflow: 'hidden',
  },
  cardNumber: {
    fontSize: fontPixel(32),
    fontFamily: FONTS.tenonMediumFont,
    color: '#23302A',
  },
  salesAmount: {
    fontSize: fontPixel(32),
    fontFamily: FONTS.tenonMediumFont,
    color: '#23302A',
  },
  cardLabel: {
    fontSize: fontPixel(22),
    fontFamily: FONTS.tenonRegularFont,
    color: '#23302A',
    marginTop: 2,
  },
  addInventoryText: {
    fontSize: fontPixel(20),
    fontFamily: FONTS.tenonRegularFont,
    color: '#666666',
  },
  emoji: {
    fontSize: 22,
  },
  salesContent: {
    marginTop: 20,
  },
  iconStyle: {
    height: heightPixel(26),
    width: widthPixel(26),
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
});

export default HomeScreen;
