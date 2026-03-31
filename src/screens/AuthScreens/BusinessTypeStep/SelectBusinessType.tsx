import React, { useEffect, useRef, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Dimensions,
  StatusBar,
  Pressable,
  Image,
  ImageBackground,
  Animated,
  ActivityIndicator,
  BackHandler,
} from 'react-native';
import { Icons, Images } from '../../../theme/AssetsUrl';
import { fontPixel, heightPixel, widthPixel } from '../../../utils/responsive';
import { FONTS } from '../../../theme/FontsLink';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { getData } from '../../../utils/storage';
import { useSelector } from 'react-redux';
import { RootState } from '../../../store/rootReducer';
import { spRegistrationStep2 } from '../../../../helpers/Services/userAuth';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../navigation/MainNavigation';
import { AuthStackParamList } from '../../../types/AuthTypes';

const { height: windowHeight } = Dimensions.get('window');

export interface BusinessType {
  vendorTypeName: string;
  isActive: boolean;
  vendorOrder: number;
  createdBy: string;
  createdOn: string;
  lastModifiedBy: string;
  lastModifiedOn: string;
  deletedOn: string | null;
  deletedBy: string | null;
  id: string;
  domainEvents: any[];
}

type RegistrationScreenNavigationProp = NativeStackNavigationProp<
  AuthStackParamList,
  'SelectBusinessType'
>;

const { width } = Dimensions.get('window');

const SelectBusinessType: React.FC = ({ route }: any) => {
  const { businessType, routeId, serviceProviderId } = route.params;

  const navigation = useNavigation<RegistrationScreenNavigationProp>();

  const vendor_type_Selector = useSelector(
    (state: RootState) =>
      state.ventorAndMealSlice.vendor_types as BusinessType[],
  );

  const slideAnim = useRef(new Animated.Value(windowHeight)).current;

  const [selectedId, setSelectedId] = useState<string>('');
  const [selectedBusinessType, setSelectedBusinessType] = useState<string>('');
  const [businessTypes, setBusinessType] = useState<BusinessType[]>([]);
  const [progressBar, setProgressBar] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      const onBackPress = () => {
        navigation.reset({
          index: 0,
          routes: [
            {
              name: 'LoginScreen',
            },
          ],
        });
        return true;
      };

      const subscription = BackHandler.addEventListener(
        'hardwareBackPress',
        onBackPress,
      );

      return () => subscription.remove();
    }, [navigation]),
  );

  useEffect(() => {
    if (vendor_type_Selector?.length > 0) {
      let businessName = vendor_type_Selector?.find(
        item => item?.vendorTypeName == businessType,
      );

      setSelectedId(
        businessName ? businessName?.id : vendor_type_Selector[0]?.id,
      );
      setSelectedBusinessType(
        businessName
          ? businessName?.vendorTypeName
          : vendor_type_Selector[0]?.vendorTypeName,
      );
      setBusinessType(vendor_type_Selector);
    }
  }, [vendor_type_Selector]);

  useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 400,
      useNativeDriver: true,
    }).start();
  }, []);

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

  const handleBusinessTypeNavigation = async () => {
    const user_id = await getData('user_id');

    let payload = {
      id: serviceProviderId ? serviceProviderId : user_id?.data,
      vendorTypeID: selectedId,
    };
    setProgressBar(true);
    await spRegistrationStep2(payload)
      .then(async response => {
        if (response) {
          if (routeId == 1) {
            setProgressBar(false);
            navigation.navigate('BusinessInfo', {
              businessType: selectedBusinessType,
              businessName: '',
              tradeLicenseNumber: '',
              businessContactNo: '',
              serviceProviderId: '',
              latitudeData: null,
              longitudeData: null,
              ratingData: null,
              serviceProviderAddress: '',
              serviceProviderAddress2: '',
            });
          } else {
            await handleBusinessTypeNavigation2();
          }
        } else {
          setProgressBar(false);
        }
      })
      .catch(() => {
        setProgressBar(false);
      });
  };

  const handleBusinessTypeNavigation2 = async () => {
    const user_id = await getData('user_id');

    let payload = {
      id: serviceProviderId ? serviceProviderId : user_id?.data,
      vendorTypeID: selectedId,
    };
    await spRegistrationStep2(payload)
      .then(response => {
        setProgressBar(false);
        if (response) {
          navigation.goBack();
        }
      })
      .catch(() => {
        setProgressBar(false);
      });
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.headerSection}>
        <View style={styles.navBar}>
          <Pressable
            onPress={() => {
              if (routeId == 1) {
                navigation.reset({
                  index: 0,
                  routes: [
                    {
                      name: 'LoginScreen',
                    },
                  ],
                });
              } else {
                navigation.goBack();
              }
            }}
            style={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              zIndex: 99,
            }}
          >
            <Image
              source={Icons.ArrowIcon}
              style={{ height: heightPixel(15), width: widthPixel(15) }}
              resizeMode="contain"
            />
            <Text style={[styles.navText, { marginLeft: 8 }]}>Back</Text>
          </Pressable>
          {routeId == 1 && <Text style={styles.navText}>1/4</Text>}
        </View>
        <View
          style={{
            alignItems: 'center',
            position: 'absolute',
            top: 0,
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
      </View>

      {/* White Selection Sheet */}
      <Animated.View
        style={[styles.sheet, { transform: [{ translateY: slideAnim }] }]}
      >
        <View style={styles.indicator} />
        <Text style={styles.heading}>Select Your Business Type</Text>

        <View style={styles.grid}>
          {businessTypes.map(item => {
            const isActive = selectedId === item.id;
            return (
              <Pressable
                key={item.id}
                onPress={() => [
                  setSelectedId(item.id),
                  setSelectedBusinessType(item?.vendorTypeName),
                ]}
                style={[styles.card, isActive && styles.cardActive]}
              >
                <View style={styles.cardTop}>
                  <Image
                    source={Icons.SelectedLargeIcon}
                    style={{
                      height: heightPixel(20),
                      width: widthPixel(20),
                      opacity: isActive ? 1 : 0.1,
                    }}
                    resizeMode="contain"
                  />
                  <View style={styles.iconBox}>
                    {/* <Text style={{ fontSize: 24 }}>{item.icon}</Text> */}
                    <Image
                      source={handleIcons(item?.vendorTypeName)}
                      style={{ height: heightPixel(28), width: widthPixel(28) }}
                      resizeMode="contain"
                    />
                  </View>
                </View>
                <Text style={styles.cardLabel}>{`${item.vendorTypeName}`}</Text>
              </Pressable>
            );
          })}
        </View>
        <Pressable
          onPress={() => handleBusinessTypeNavigation()}
          style={styles.button}
          disabled={progressBar}
        >
          {progressBar ? (
            <ActivityIndicator size={'small'} />
          ) : (
            <Text style={styles.buttonText}>
              {routeId == 1 ? 'Continue' : 'Update'}
            </Text>
          )}
        </Pressable>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#233D33', // Deep Forest Green
  },
  headerSection: {
    flex: 0.45,
    paddingHorizontal: 20,
  },
  navBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  navText: {
    color: 'white',
    fontSize: fontPixel(16),
    fontFamily: FONTS.tenonMediumFont,
  },
  logoWrapper: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoCircle: {
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(255,255,255,0.08)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  logoBrandText: {
    color: '#F4D06F', // Gold color
    fontSize: 28,
    fontWeight: '900',
    textAlign: 'center',
  },

  sheet: {
    // flex: 0.55,
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderTopLeftRadius: 35,
    borderTopRightRadius: 35,
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  indicator: {
    width: '40%',
    height: 4,
    backgroundColor: '#E5E7EB',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 10,
  },
  heading: {
    fontSize: fontPixel(24),
    fontFamily: FONTS.tenonMediumFont,
    color: '#264941',
    textAlign: 'center',
    marginBottom: 30,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  card: {
    width: (width - 64) / 2, // Accurate 2-column sizing
    height: 130,
    backgroundColor: 'white',
    borderRadius: 20,
    borderTopLeftRadius: 0,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'transparent',
    // Shadow
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  cardActive: {
    borderColor: '#264941',
    borderWidth: 1.5,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 15,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioActive: {
    backgroundColor: '#4A7C6A',
    borderColor: '#4A7C6A',
  },
  radioInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'white',
  },
  iconBox: {
    backgroundColor: '#E5FB59', // The signature lime/yellow
    padding: 8,
    borderRadius: 12,
  },
  cardLabel: {
    fontSize: fontPixel(20),
    fontFamily: FONTS.tenonMediumFont,
    color: '#23302A',
    marginTop: 12,
  },
  button: {
    backgroundColor: '#2D433A',
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 'auto',
    marginBottom: 40,
  },
  buttonText: {
    color: 'white',
    fontSize: fontPixel(16),
    fontFamily: FONTS.tenonMediumFont,
  },
});

export default SelectBusinessType;
