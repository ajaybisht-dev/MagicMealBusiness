import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  Animated,
  Easing,
  Platform,
  ImageBackground,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { FONTS } from '../theme/FontsLink';
import LinearGradient from 'react-native-linear-gradient';
import { fontPixel, heightPixel, widthPixel } from '../utils/responsive';
import { RootStackParamList } from '../navigation/MainNavigation';
import { Images } from '../theme/AssetsUrl';
import { DefaultStyle } from '../theme/styles/DefaultStyle';
import { getData, saveData } from '../utils/storage';
import { getVendorandMealTypes } from '../../helpers/Services/mater';
import { useDispatch } from 'react-redux';
import { setVendorData } from '../store/Slices/ventorAndMealSlice';
import { setLoginData } from '../store/Slices/loginSlice';
import { getServiceProviderDetailsByIdApi } from '../../helpers/Services/dashboard';
import {
  AuthorizationStatus,
  getMessaging,
  getToken,
  requestPermission,
} from '@react-native-firebase/messaging';
import { updateDeviceToken } from '../../helpers/Services/personal';

type SplashScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'SplashScreen'
>;

const SplashScreen: React.FC = () => {
  const progress = useRef(new Animated.Value(0)).current;

  const dispatch = useDispatch();
  const messaging = getMessaging();

  const navigation = useNavigation<SplashScreenNavigationProp>();

  useEffect(() => {
    getVendorandMealTypesFunction();
    handleFcmTokenFunction();
  }, []);

  useEffect(() => {
    Animated.timing(progress, {
      toValue: 1,
      duration: 2000,
      easing: Easing.linear,
      useNativeDriver: false,
    }).start(async () => {
      const userTokenRaw = await getData('userData');
      if (userTokenRaw) {
        await getServiceProviderDetailsById();
      } else {
        navigation.replace('AuthNavigation');
      }
    });
  }, [progress, navigation]);

  const getServiceProviderDetailsById = async () => {
    const userTokenRaw = await getData('userData');
    let payload = {
      serviceProviderId: userTokenRaw?.serviceProviderId,
    };

    await getServiceProviderDetailsByIdApi(payload).then(response => {
      if (response?.succeeded) {
        
        // response.data.isActive = true;
        if (response?.data?.isActive == false) {
          navigation.reset({
            index: 0,
            routes: [
              {
                name: 'AuthNavigation',
                params: {
                  screen: 'LoginScreen',
                },
              },
            ],
          });
          return;
        }
        userTokenRaw.serviceProviderStatus =
          response?.data?.serviceProviderStatus;
        userTokenRaw.statusReason = response?.data?.statusReason;
        dispatch(setLoginData(userTokenRaw));
        if (
          response?.data?.serviceProviderStatus === 2 ||
          response?.data?.serviceProviderStatus === 0
        ) {
          navigation.reset({
            index: 0,
            routes: [
              {
                name: 'AppNavigation',
                params: {
                  screen: 'DrawerNavigation',
                  params: {
                    screen: 'HOME',
                    params: {
                      screen: 'ACCOUNT',
                    },
                  },
                },
              },
            ],
          });
        } else if (
          JSON.stringify(userTokenRaw) &&
          response?.data?.serviceProviderStatus === 1
        ) {
          navigation.replace('AppNavigation');
        }
      } else {
         navigation.replace('AuthNavigation');
      }
    });
  };

  const progressWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  async function getVendorandMealTypesFunction() {
    const responseData = await getData('userData');

    const parseData =
      typeof responseData === 'string'
        ? JSON.parse(responseData)
        : responseData;
    dispatch(setLoginData(parseData));
    await getVendorandMealTypes().then(response => {
      if (response?.succeeded) {
        const { vendorTypes } = response?.data;
        dispatch(setVendorData(vendorTypes));
      }
    });
  }

  function handleFcmTokenFunction() {
    if (Platform.OS == 'android') {
      getFCMToken();
    } else {
      requestUserPermission();
    }
  }

  const requestUserPermission = async () => {
    const authStatus = await requestPermission(messaging);
    const enabled =
      authStatus === AuthorizationStatus.AUTHORIZED ||
      authStatus === AuthorizationStatus.PROVISIONAL;

    if (enabled) {
      getFCMToken();
    }
  };

  const getFCMToken = async () => {
    const fcmToken = await getToken(messaging);
    const userData = await getData('userData');
    console.log(fcmToken);
    saveData('fcmToken', fcmToken);
    if (userData) {
      let payload = {
        userID: userData?.userID,
        userDeviceToken: fcmToken,
        userDeviceType: Platform.OS == 'android' ? 'Android' : 'IOS',
      };
      await updateDeviceToken(payload).then(response => {
        console.log("fcm call",response);
      });
    }
  };

  return (
    <LinearGradient colors={['#264941', '#264941']} style={styles.container}>
      <ImageBackground
        source={Images.LogoBg}
        style={{
          height: heightPixel(450),
          width: widthPixel(450),
          justifyContent: 'center',
          alignItems: 'center',
          marginTop: '15%',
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
      <View style={styles.textContainer}>
        <Text style={styles.titleText}>Partner with Magic Meal</Text>
        <Text style={styles.subtitleText}>Turn surplus food into revenue</Text>
      </View>
      <View style={styles.progressContainer}>
        <View style={styles.progressBackground}>
          <Animated.View
            style={[styles.progressFill, { width: progressWidth }]}
          />
        </View>
      </View>
      <View
        style={{
          height: heightPixel(200),
          width: widthPixel(200),
          position: 'absolute',
          bottom: -40,
          right: -40,
        }}
      >
        <Image
          source={Images.BottomCircle}
          style={DefaultStyle.imageSize}
          resizeMode="contain"
        />
      </View>
    </LinearGradient>
  );
};

export default SplashScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
  },
  logoContainer: {
    width: heightPixel(335),
    height: widthPixel(335),
  },
  textContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  titleText: {
    fontSize: fontPixel(26),
    fontFamily: FONTS.tenonBoldFont,
    color: '#fff',
    marginBottom: 15,
  },
  subtitleText: {
    fontSize: fontPixel(20),
    fontFamily: FONTS.tenonRegularFont,
    color: '#fff',
    marginBottom: 10,
  },
  progressContainer: {
    alignItems: 'center',
    width: '80%',
  },
  progressBackground: {
    width: '100%',
    height: 10,
    borderRadius: 10,
    backgroundColor: '#23302A',
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: 10,
    borderRadius: 10,
    backgroundColor: '#20715E',
  },
  loadingText: {
    color: '#777777',
    fontSize: 14,
  },
});
