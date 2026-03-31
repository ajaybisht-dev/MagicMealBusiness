import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  TextInput,
  Image,
  LayoutAnimation,
  Platform,
  UIManager,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import MainLayoutNoTab from '../../CustomComponent/MainLayoutNoTab';
import { useNavigation } from '@react-navigation/native';
import { Icons } from '../../../theme/AssetsUrl';
import { fontPixel, heightPixel, widthPixel } from '../../../utils/responsive';
import { FONTS } from '../../../theme/FontsLink';
import { useSelector } from 'react-redux';
import { RootState } from '../../../store/rootReducer';
import DateTimePicker from '@react-native-community/datetimepicker';
import {
  bulkInsertUpdatebox,
  deleteSurpriseBox,
  ServiceProviderSurpriseBoxes,
} from '../../../../helpers/Services/surprise_box';
import CustomToast from '../../CustomComponent/CustomToast';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getData } from '../../../utils/storage';
import { getServiceProviderDetailsByIdApi } from '../../../../helpers/Services/dashboard';
import OfferItemSkeleton from '../../CustomComponent/Skeleton/OfferItemSkeleton';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const PRICE_OPTIONS = [
  { label: 'AED 5', value: '5', actual: '15' },
  { label: 'AED 10', value: '10', actual: '30' },
  { label: 'AED 20', value: '20', actual: '60' },
];

interface InventoryItem {
  id: string;
  baseId: string;
  mealType: string;
  selected: boolean;
  price: string;
  actualPrice: string;
  quantity: string;
  isExtra?: boolean;
  surpriseBoxId: string;
  mealTypeId: string;
  mealID: string;
}

export interface BusinessType {
  vendorTypeName: string;
  isActive: boolean;
  vendorOrder: number;
  id: string;
}

const Inventory: React.FC = ({ route }: any) => {
  const { inventoryLeft } = route.params;

  const navigation = useNavigation();
  const inventoryData = useSelector(
    (state: RootState) => state?.loginSlice?.inventoryData as any,
  );
  const vendor_type_Selector = useSelector(
    (state: RootState) =>
      state.ventorAndMealSlice.vendor_types as BusinessType[],
  );
  const [inventoryDataList, setInventoryDataList] = useState<any>(null);
  const [vendorType, setVendorType] = useState<any>(null);
  const [toastMessage, setToastMessage] = useState('');
  const [showToast, setShowToast] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [progressBar, setProgressBar] = useState(false);
  const [inventoryLeftData, setIventoryLeftData] = useState(0);

  const [showPicker, setShowPicker] = useState(false);
  const [pickerType, setPickerType] = useState<'start' | 'end'>('start');
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [endTime, setEndTime] = useState<Date | null>(null);
  const [timeSetModal, setTimeSetModal] = useState(false);
  const [loader, setLoader] = useState(false);
  const [val, setVal] = useState<any>(null);
  const [showConfirmationModal, setShowConfirmationModal] =
    useState<any>(false);

  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([]);
  const [showRemoveConfirmModal, setShowRemoveConfirmModal] = useState(false);
  const [pendingRemoveItem, setPendingRemoveItem] = useState<any>(null);

  useEffect(() => {
    console.log(JSON.stringify(inventoryDataList));
    
// const allUnselected = updated.every(
          //   item => item.quantity == "0",
          // );

          // if (allUnselected) {
          //   setIventoryLeftData(0);
          // }
  },[inventoryDataList])

  useEffect(() => {
    if (inventoryLeft) {
      setIventoryLeftData(inventoryLeft);
    }
  }, [inventoryLeft]);

  useEffect(() => {
    if (inventoryData) {
      const data = vendor_type_Selector?.find(
        item => item?.id === inventoryData?.vendorTypeID,
      );
      setVendorType(data);
    }
  }, [inventoryData]);

  useEffect(() => {
    setLoader(true);
    ServiceProviderSurpriseBoxesFunction();
  }, []);

  const normalizeName = (name = '') =>
    name
      .toLowerCase()
      .replace(/box\s*\d*/g, '')
      .replace(/\s+/g, ' ')
      .trim();

  const ServiceProviderSurpriseBoxesFunction = async () => {
    let payload = {
      serviceProviderID: inventoryData?.id,
      boxDate: new Date().toISOString(),
    };
    await ServiceProviderSurpriseBoxes(payload)
      .then(response => {
        if (response?.succeeded) {
          setInventoryDataList(response?.data);
          const data = vendor_type_Selector?.find(
            item => item?.id === inventoryData?.vendorTypeID,
          );

          if (response?.data?.mealBoxes?.length > 0) {
            setLoader(false);
            if (data?.vendorTypeName != 'Restaurant') {
              const modifiedData = response?.data?.mealBoxes?.map(
                (item: any, index: any) => ({
                  ...item,
                  selected: true,
                  quantity: item?.noOfBoxes?.toString() || '0',
                  baseId: '1',
                  price: item?.discountedPrice?.toString() || '5',
                  actualPrice: item?.actualPrice?.toString() || '15',
                  mealType: item?.surpriseBoxName,
                  mealTypeId: item?.id,
                  id: item?.surpriseBoxId || `db_${index}`,
                }),
              );
              setInventoryItems(modifiedData);
            } else {
              let modifiedData: any[] = [];
              let isFirstSelected = false;

              inventoryData?.serviceProviderMealType.forEach(
                (item: any, index: number) => {
                  const relatedBoxes =
                    response?.data?.mealBoxes.filter(
                      (box: any) =>
                        normalizeName(box.surpriseBoxName) ===
                          normalizeName(item.mealType) &&
                        box.mealTypeId === item.mealTypeId,
                    ) || [];

                  if (!relatedBoxes.length) {
                    modifiedData.push({
                      ...item,
                      id: `base_${index}`,
                      baseId: (index + 1).toString(),
                      selected: false,
                      surpriseBoxId: '',
                      quantity: '0',
                      price: '5',
                      actualPrice: '15',
                      mealType:
                        item.mealType === 'Others'
                          ? 'Surprise Bag'
                          : item.mealType + ' Box',
                    });
                    isFirstSelected = true;
                    return;
                  }
                  relatedBoxes.forEach((box: any, boxIndex: number) => {
                    modifiedData.push({
                      ...item,
                      id: box.surpriseBoxId || `box_${index}_${boxIndex}`,
                      baseId: (index + 1).toString(),
                      mealType: box.surpriseBoxName,
                      selected: true,
                      surpriseBoxId: box.surpriseBoxId,
                      quantity: String(box.noOfBoxes),
                      price: String(box.discountedPrice),
                      actualPrice: String(box.actualPrice),
                    });
                    isFirstSelected = true;
                  });
                },
              );
              console.log('call 2');
              setInventoryItems(modifiedData);
            }
          } else {
            console.log('call 3');
            getServiceProviderDetailsById();
          }
        }
      })
      .catch(() => {
        setLoader(false);
      });
  };

  const getServiceProviderDetailsById = async () => {
    const userTokenRaw = await getData('userData');
    let payload = {
      serviceProviderId: userTokenRaw?.serviceProviderId,
    };
    // setLoader(true);
    await getServiceProviderDetailsByIdApi(payload).then(response => {
      if (response?.succeeded) {
        const data = vendor_type_Selector?.find(
          item => item?.id === inventoryData?.vendorTypeID,
        );

        const modifiedData = response?.data?.serviceProviderMealType?.map(
          (item: any, index: any) => ({
            ...item,
            selected: false,
            quantity: '0',
            baseId: (index + 1).toString(),
            price: '5',
            actualPrice: '15',
            mealType:
              item.mealType === 'Others'
                ? 'Surprise Bag'
                : item.mealType + ' Box',
            id: `init_${index}`,
          }),
        );
        setLoader(false);
        setVal(null);
        setInventoryItems(modifiedData);
      }
    });
  };

  const handleImageData = (baseId: string) => {
    const map: any = {
      Veg: Icons.VegIcon,
      'Veg Box': Icons.VegIcon,
      'Veg Box 2': Icons.VegIcon,
      'Veg Box 3': Icons.VegIcon,
      Vegan: Icons.VeganIcon,
      'Vegan Box': Icons.VeganIcon,
      'Vegan Box 2': Icons.VeganIcon,
      'Vegan Box 3': Icons.VeganIcon,
      'Non Veg': Icons.NonVegIcon,
      'Non Veg Box': Icons.NonVegIcon,
      'Non Veg Box 2': Icons.NonVegIcon,
      'Non Veg Box 3': Icons.NonVegIcon,
      'Sea Food': Icons.SeaFoodIcon,
      'Sea Food Box': Icons.SeaFoodIcon,
      'Sea Food Box 2': Icons.SeaFoodIcon,
      'Sea Food Box 3': Icons.SeaFoodIcon,
    };
    return map[baseId] || Icons.VegIcon;
  };

  const handleOthersImageData = (vendorType: string) => {
    const map: any = {
      Grocery: Icons.GroceryBigIcon,
      Bakery: Icons.BakeryBigIcon,
      Butcher: Icons.ButcherBigIcon,
    };
    return map[vendorType] || Icons.GroceryBigIcon;
  };

  const handleBgColorData = (baseId: string) => {
    const map: any = {
      Veg: '#62A157',
      'Veg Box': '#62A157',
      'Veg Box 2': '#62A157',
      'Veg Box 3': '#62A157',
      Vegan: '#3E6D3A',
      'Vegan Box': '#3E6D3A',
      'Vegan Box 2': '#3E6D3A',
      'Vegan Box 3': '#3E6D3A',
      'Non Veg': '#C65B4A',
      'Non Veg Box': '#C65B4A',
      'Non Veg Box 2': '#C65B4A',
      'Non Veg Box 3': '#C65B4A',
      'Sea Food': '#56B1C9',
      'Sea Food Box': '#56B1C9',
      'Sea Food Box 2': '#56B1C9',
      'Sea Food Box 3': '#56B1C9',
    };
    return map[baseId] || '#62A157';
  };

  const reindexItems = (list: InventoryItem[], baseId: string) => {
    const priceTiers = ['5', '10', '20'];
    const actualPriceTiers = ['15', '30', '60'];
    const usedPrices: string[] = [];

    return list.map(item => {
      if (item.baseId !== baseId) return item;

      let finalPrice = item.price;
      let finalActual = item.actualPrice;

      if (!finalPrice || usedPrices.includes(finalPrice)) {
        const availableIdx = priceTiers.findIndex(p => !usedPrices.includes(p));
        const index = availableIdx !== -1 ? availableIdx : 0;
        finalPrice = priceTiers[index];
        finalActual = actualPriceTiers[index];
      }

      usedPrices.push(finalPrice);
      return { ...item, price: finalPrice, actualPrice: finalActual };
    });
  };

  const handleAddMeals = (item: InventoryItem) => {
    const categoryItems = inventoryItems.filter(i => i.baseId === item.baseId);

    if (categoryItems.length >= 3) {
      setIsSuccess(false);
      setToastMessage('Maximum 3 items allowed');
      setShowToast(true);
      setTimeout(() => setShowToast(false), 2000);
      return;
    }

    if (Number(item.quantity) <= 0 || item.quantity === '') {
      setIsSuccess(false);
      setToastMessage('Please enter a quantity for the current box first');
      setShowToast(true);
      setTimeout(() => setShowToast(false), 2000);
      return;
    }

    const isRestaurant = vendorType?.vendorTypeName === 'Restaurant';
    const suffix = isRestaurant ? 'Box' : 'Bag';

    const baseName = item.mealType
      .replace(new RegExp(`\\s${suffix}.*`, 'g'), '')
      .trim();

    const possibleNames = [
      `${baseName} ${suffix}`,
      `${baseName} ${suffix} 2`,
      `${baseName} ${suffix} 3`,
    ];

    const currentNames = categoryItems.map(i => {
      if (i.mealType === baseName) return `${baseName} ${suffix}`;
      return i.mealType;
    });

    const nextAvailableName =
      possibleNames.find(name => !currentNames.includes(name)) ||
      possibleNames[0];

    const newItem: InventoryItem = {
      ...item,
      id: `new_${Date.now()}`,
      isExtra: true,
      selected: true,
      quantity: '0',
      price: '',
      actualPrice: '',
      surpriseBoxId: '',
      mealType: nextAvailableName,
    };

    let newList = inventoryItems.map(i => {
      if (i.id === categoryItems[0].id && i.mealType === baseName) {
        return { ...i, mealType: `${baseName} ${suffix}` };
      }
      return i;
    });

    const lastItemIndex = newList.map(i => i.baseId).lastIndexOf(item.baseId);

    newList.splice(lastItemIndex + 1, 0, newItem);

    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setInventoryItems(reindexItems(newList, item.baseId));
  };

  // const handleRemoveMeals = async (id: string, itemData: any, index: any) => {
  //   LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
  //   if (itemData?.surpriseBoxId) {
  //     handleDeleteSurpriseBoxApi(itemData);
  //   } else {
  //     setInventoryItems(prev => {
  //       const targetItem = prev.find(item => item.id === id);
  //       if (!targetItem) return prev;

  //       const categoryItems = prev.filter(i => i.baseId === targetItem.baseId);
  //       // if (targetItem.isExtra || categoryItems.length > 1) {
  //       if (categoryItems.length > 1) {
  //         const remainingItems = prev.filter(item => item.id !== id);
  //         console.log('call 1');

  //         return reindexItems(remainingItems, targetItem.baseId);
  //       }
  //       let d = prev.map(item =>
  //         // item.id === id ? { ...item, selected: false, quantity: '0' } : item,
  //         item.id === id
  //           ? {
  //               ...item,
  //               selected:
  //                 item.mealType.replace(/\s*\d+$/, '') == 'Vegan Box' ||
  //                 item.mealType.replace(/\s*\d+$/, '') == 'Surprise Bag'
  //                   ? true
  //                   : false,
  //               quantity: '0',
  //               mealType: item.mealType.replace(/\s*\d+$/, ''),
  //               price: '5',
  //               actualPrice: '15',
  //             }
  //           : item,
  //       );

  //       setVal(null);
  //       return d;
  //     });
  //   }
  // };

  const handleRemoveMeals = async (id: string, itemData: any, index: any) => {
    if (Number(itemData?.quantity) > 0) {
      setPendingRemoveItem({ id, itemData, index });
      setShowRemoveConfirmModal(true);
      return;
    }
    removeItemNow(id, itemData);
  };

  const removeItemNow = (id: string, itemData: any) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);

    if (itemData?.surpriseBoxId) {
      handleDeleteSurpriseBoxApi(itemData);
      return;
    }

    setInventoryItems(prev => {
      const targetItem = prev.find(item => item.id === id);
      if (!targetItem) return prev;

      const categoryItems = prev.filter(i => i.baseId === targetItem.baseId);

      if (categoryItems.length > 1) {
        const remainingItems = prev.filter(item => item.id !== id);
        return reindexItems(remainingItems, targetItem.baseId);
      }

      const updated = prev.map(item =>
        item.id === id
          ? {
              ...item,
              selected:
                item.mealType.replace(/\s*\d+$/, '') === 'Vegan Box' ||
                item.mealType.replace(/\s*\d+$/, '') === 'Surprise Bag',
              quantity: '0',
              mealType: item.mealType.replace(/\s*\d+$/, ''),
              price: '5',
              actualPrice: '15',
            }
          : item,
      );

      setVal(null);
      return updated;
    });
  };

  const toggleSelect = (id: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setInventoryItems(prev =>
      prev.map(item =>
        item.id === id ? { ...item, selected: !item.selected } : item,
      ),
    );
  };

  const validatePickupLocation = () => {
    let errors: any = {};
    let isValid = true;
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
    setIsSuccess(false);
    setShowToast(true);
    setToastMessage(errors);
    setTimeout(() => {
      setShowToast(false);
      setProgressBar(false);
    }, 2000);
    return isValid;
  };

  const getMinutes = (timeStr: any, ampm: any) => {
    const [h, m] = timeStr.split(':').map(Number);
    let hours = h;

    if (ampm === 'PM' && hours < 12) hours += 12;
    if (ampm === 'AM' && hours === 12) hours = 0;

    return hours * 60 + m;
  };

  const handleBulkUpdateData = async () => {
    const hasInvalidSelection = inventoryItems.some(
      (item: any) => item.selected && Number(item.quantity) === 0,
    );

    if (hasInvalidSelection) {
      setIsSuccess(false);
      setShowToast(true);
      setToastMessage('Quantity must be greater than 0');
      setTimeout(() => {
        setShowToast(false);
        setProgressBar(false);
      }, 2000);
      return;
    }

    const transformedData = inventoryItems
      .filter(item => item.selected && Number(item.quantity) > 0)
      .map(item => ({
        ...(item?.surpriseBoxId && { surpriseBoxId: item.surpriseBoxId }),
        surpriseBoxName: item.mealType,
        mealTypeId: item.mealTypeId || item?.mealID,
        noOfBoxes: Number(item.quantity),
        quantity: Number(item.quantity),
        discountedPrice: Number(item.price) || 0,
        actualPrice: Number(item.actualPrice) || 0,
        isActive: true,
      }));
    if (!transformedData.length) {
      setIsSuccess(false);
      setShowToast(true);
      setToastMessage('Please select at least one item');
      setTimeout(() => {
        setShowToast(false);
        setProgressBar(false);
      }, 2000);
      return;
    }

    const payload = {
      serviceProviderId: inventoryData?.id,
      collectionFromTime: startTime
        ? formatTime(startTime)
        : inventoryData?.collectionFromTime,
      collectionToTime: endTime
        ? formatTime(endTime)
        : inventoryData?.collectionToTime,
      timeFromAMPM: startTime
        ? formatTimeAMPM(startTime)
        : inventoryData?.timeFromAMPM,
      timeToAMPM: endTime ? formatTimeAMPM(endTime) : inventoryData?.timeToAMPM,
      mealBoxes: transformedData,
    };

    let errors: any = {};
    let isValid = true;
    if (!payload?.collectionFromTime || !payload?.collectionToTime) {
      errors.timeError = 'Select both start and end times';
      isValid = false;
    } else {
      const startTotal = getMinutes(
        payload.collectionFromTime,
        payload.timeFromAMPM,
      );
      const endTotal = getMinutes(payload.collectionToTime, payload.timeToAMPM);

      if (endTotal <= startTotal) {
        errors.timeError = 'End time must be greater than start time';
        isValid = false;
      }
    }

    if (!isValid) {
      setIsSuccess(false);
      setShowToast(true);
      setToastMessage(errors?.timeError);
      setTimeout(() => {
        setShowToast(false);
        setProgressBar(false);
      }, 2000);
      return;
    }

    setProgressBar(true);
    await bulkInsertUpdatebox(payload)
      .then(async response => {
        if (response?.succeeded) {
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
      })
      .catch(error => {
        console.log(JSON.stringify(error));

        setProgressBar(false);
      });
  };

  const handleDate = () => {
    const date = new Date();
    const day = date.getDate();
    const months = [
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
    return `${day} ${months[date.getMonth()]} ${date.getFullYear()}`;
  };

  const formatTime = (date: Date | null) => {
    if (!date) return 'Select';
    const hours = date.getHours();
    return `${(((hours + 11) % 12) + 1).toString().padStart(2, '0')}:${date
      .getMinutes()
      .toString()
      .padStart(2, '0')}`;
  };

  const formatTimeAMPM = (date: Date | null) =>
    !date ? 'Select' : date.getHours() >= 12 ? 'PM' : 'AM';

  const handleDeleteSurpriseBoxApi = async (itemData: any) => {
    let payload = {
      surpriseBoxID: itemData?.surpriseBoxId,
    };
    console.log('delete payload', JSON.stringify(payload));

    try {
      const response = await deleteSurpriseBox(payload);

      if (response?.succeeded) {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setInventoryItems(prev => {
          const categoryItems = prev.filter(i => i.baseId === itemData.baseId);
          if (!categoryItems.find(i => i.id === itemData.id)) {
            return prev;
          }
          if (categoryItems.length > 1) {
            const filtered = prev.filter(item => item.id !== itemData.id);
            return reindexItems(filtered, itemData.baseId);
          }

          const updated = prev.map(item =>
            item.id === itemData.id
              ? {
                  ...item,
                  quantity: '0',
                  selected:
                    item.mealType.replace(/\s*\d+$/, '') == 'Vegan Box' ||
                    item.mealType.replace(/\s*\d+$/, '') == 'Surprise Bag'
                      ? true
                      : false,
                  mealType: item.mealType.replace(/\s*\d+$/, ''),
                  price: '5',
                  actualPrice: '15',
                }
              : item,
          );
          return updated;
        });

        setShowToast(true);
        setIsSuccess(true);
        setToastMessage(response?.messages[0] || 'Deleted successfully');
      } else {
        setShowToast(true);
        setIsSuccess(false);
        setToastMessage(response?.messages[0] || 'Deletion failed');
      }
    } catch (error) {
      setShowToast(true);
      setIsSuccess(false);
      setToastMessage('An error occurred during deletion');
    } finally {
      setTimeout(() => {
        setShowToast(false);
      }, 2000);
    }
  };

  const isAtLeastOneSelected = useMemo(
    () => inventoryItems.some(item => item.selected),
    [inventoryItems],
  );

  const handleDateSelection = (date: any) => {
    if (!date) return;
    if (pickerType === 'start') {
      setInventoryDataList((prev: any) => ({
        ...prev,
        collectionFromTime: formatTime(date),
        timeFromAMPM: formatTimeAMPM(date),
      }));
      setStartTime(date);
    } else {
      setInventoryDataList((prev: any) => ({
        ...prev,
        collectionToTime: formatTime(date),
        timeToAMPM: formatTimeAMPM(date),
      }));
      setEndTime(date);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      {showToast && (
        <CustomToast message={toastMessage} isSuccess={isSuccess} />
      )}
      <MainLayoutNoTab
        onBackPress={() => navigation.goBack()}
        title={'Add Inventory'}
      >
        <View style={styles.container}>
          {loader ? (
            <View style={{ padding: 10 }}>
              <OfferItemSkeleton />
            </View>
          ) : (
            <View style={{ flex: 1 }}>
              <KeyboardAwareScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
                enableOnAndroid
              >
                <Text style={styles.dateHeader}>{handleDate()}</Text>
                <View style={styles.timingBanner}>
                  {(startTime || endTime) && (
                    <Pressable
                      onPress={() => setShowConfirmationModal(true)}
                      style={{
                        alignSelf: 'flex-end',
                        marginRight: 5,
                        marginTop: 5,
                        height: heightPixel(25),
                        width: widthPixel(25),
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Image
                        source={Icons.CrossIcon}
                        style={{
                          height: heightPixel(15),
                          width: widthPixel(15),
                        }}
                        resizeMode="contain"
                      />
                    </Pressable>
                  )}
                  <View
                    style={[
                      styles.timingBanner1,
                      (startTime || endTime) && { paddingTop: 0 },
                    ]}
                  >
                    <Text style={styles.timingText}>
                      Pickup Timings: {inventoryDataList?.collectionFromTime}
                      {inventoryDataList?.timeFromAMPM !==
                      inventoryDataList?.timeToAMPM
                        ? ` ${inventoryDataList?.timeFromAMPM}`
                        : ''}
                      {` – `}
                      {inventoryDataList?.collectionToTime}{' '}
                      {inventoryDataList?.timeToAMPM}
                    </Text>
                    <Pressable onPress={() => setTimeSetModal(true)}>
                      <Text style={styles.changeBtn}>Change</Text>
                    </Pressable>
                  </View>
                </View>

                {inventoryItems.map((item, index) => {
                  const categoryItems = inventoryItems.filter(
                    i => i.baseId === item.baseId,
                  );
                  const totalInCategory = categoryItems.length;
                  const itemIndexInCategory = categoryItems.findIndex(
                    i => i.id === item.id,
                  );
                  const isLastInCategory =
                    itemIndexInCategory === totalInCategory - 1;

                  const filteredPriceOptions = PRICE_OPTIONS.filter(opt => {
                    if (opt.value === item.price) return true;
                    return !categoryItems.some(
                      other =>
                        other.id !== item.id && other.price === opt.value,
                    );
                  });

                  const showPlus = isLastInCategory && totalInCategory < 3;

                  const showMinus =
                    index == 0
                      ? item?.mealType.includes('2') ||
                        item?.mealType.includes('3')
                        ? true
                        : item?.quantity > '0'
                        ? true
                        : val == 'true'
                        ? true
                        : false
                      : totalInCategory >= 1;

                  return (
                    <View key={index} style={styles.row}>
                      <View style={styles.leftColumn}>
                        <Pressable onPress={() => toggleSelect(item.id)}>
                          <View
                            style={[
                              styles.checkbox,
                              item.selected && styles.checkboxActive,
                            ]}
                          >
                            {item.selected && (
                              <Image
                                source={Icons.CheckIconBig}
                                style={styles.checkIconStyle}
                                resizeMode="contain"
                              />
                            )}
                          </View>
                        </Pressable>
                        {item.selected && (
                          <View style={{}}>
                            {showMinus && (
                              <Pressable
                                style={[
                                  styles.actionIndicator,
                                  styles.minusIndicator,
                                ]}
                                onPress={() =>
                                  handleRemoveMeals(item.id, item, index)
                                }
                              >
                                <View style={styles.minusLine} />
                              </Pressable>
                            )}

                            {showPlus && (
                              <Pressable
                                style={styles.actionIndicator}
                                onPress={() => handleAddMeals(item)}
                              >
                                <Image
                                  style={{ height: 22, width: 22 }}
                                  source={Icons.AddIcon}
                                  tintColor={'#AFAFAF'}
                                />
                              </Pressable>
                            )}
                          </View>
                        )}
                      </View>

                      <View
                        style={[
                          styles.itemCard,
                          item.selected
                            ? styles.cardActive
                            : styles.cardInactive,
                        ]}
                      >
                        <View style={styles.cardHeader}>
                          <View
                            style={[
                              vendorType?.vendorTypeName === 'Restaurant'
                                ? styles.iconBox
                                : styles.iconBox1,
                              vendorType?.vendorTypeName === 'Restaurant' && {
                                backgroundColor: handleBgColorData(
                                  item.mealType,
                                ),
                              },
                            ]}
                          >
                            <Image
                              source={
                                vendorType?.vendorTypeName === 'Restaurant'
                                  ? handleImageData(item.mealType)
                                  : handleOthersImageData(
                                      vendorType?.vendorTypeName,
                                    )
                              }
                              style={
                                vendorType?.vendorTypeName === 'Restaurant'
                                  ? styles.cardIcon
                                  : styles.cardIcon1
                              }
                              resizeMode="contain"
                            />
                          </View>
                          <Text style={styles.itemName}>{item.mealType}</Text>
                        </View>

                        {item.selected && (
                          <View style={styles.cardExpandedContent}>
                            <View style={styles.inputBox}>
                              <Text style={styles.inputLabel}>
                                Selling Price
                              </Text>
                              <Dropdown
                                style={[
                                  styles.dropdownTrigger,
                                  (totalInCategory === 3 ||
                                    !isLastInCategory) && {
                                    backgroundColor: '#F5F5F5',
                                  },
                                ]}
                                selectedTextStyle={[
                                  styles.inputText,
                                  { color: 'transparent' },
                                ]}
                                itemTextStyle={{
                                  fontFamily: FONTS.tenonRegularFont,
                                  fontSize: fontPixel(18),
                                  color: '#000',
                                }}
                                data={filteredPriceOptions}
                                disable={
                                  totalInCategory === 3 || !isLastInCategory
                                }
                                labelField="label"
                                valueField="value"
                                value={item.price}
                                onChange={val => {
                                  setInventoryItems(prev =>
                                    prev.map(i =>
                                      i.id === item.id
                                        ? {
                                            ...i,
                                            price: val.value,
                                            actualPrice: val.actual,
                                          }
                                        : i,
                                    ),
                                  );
                                }}
                                renderLeftIcon={() => (
                                  <View
                                    style={{
                                      flexDirection: 'row',
                                      alignItems: 'center',
                                    }}
                                  >
                                    <Text style={styles.strikethroughText}>
                                      AED {item.actualPrice}{' '}
                                    </Text>
                                    {Platform.OS == 'ios' && (
                                      <Text style={styles.inputText}>
                                        AED {item.price}
                                      </Text>
                                    )}
                                  </View>
                                )}
                                renderRightIcon={() =>
                                  !isLastInCategory ||
                                  totalInCategory === 3 ? null : (
                                    <Image
                                      source={Icons.BackIcon}
                                      style={styles.dropdownArrow}
                                      tintColor={'#A8A8A8'}
                                      resizeMode="contain"
                                    />
                                  )
                                }
                                renderItem={pItem => (
                                  <View
                                    style={{
                                      flexDirection: 'row',
                                      alignItems: 'center',
                                      padding: 12,
                                    }}
                                  >
                                    <Text style={styles.strikethroughText}>
                                      AED {pItem.actual}{' '}
                                    </Text>
                                    <Text
                                      style={[
                                        styles.inputText,
                                        {
                                          fontFamily: FONTS.tenonRegularFont,
                                          fontSize: fontPixel(16),
                                        },
                                      ]}
                                    >
                                      AED {pItem.value}
                                    </Text>
                                  </View>
                                )}
                              />
                              {inventoryLeftData > 0 && (
                                <Text
                                  style={[
                                    [
                                      styles.inputLabel,
                                      {
                                        color: 'red',
                                        fontStyle: 'italic',
                                        fontSize: fontPixel(14),
                                        fontWeight: 'bold',
                                      },
                                    ],
                                    { marginTop: 5, marginBottom: 0 },
                                  ]}
                                >
                                  {`Inventory Left : ${inventoryLeftData}`}
                                </Text>
                              )}
                            </View>
                            <View style={styles.quantityBox}>
                              <Text style={styles.inputLabel}>Quantity</Text>
                              <TextInput
                                style={styles.quantityInput}
                                value={item.quantity}
                                maxLength={3}
                                keyboardType="numeric"
                                onChangeText={val => {
                                  if (index == 0) {
                                    setVal('true');
                                  }
                                  setInventoryItems(prev =>
                                    prev.map(i =>
                                      i.id === item.id
                                        ? { ...i, quantity: val }
                                        : i,
                                    ),
                                  );
                                }}
                              />
                            </View>
                          </View>
                        )}
                      </View>
                    </View>
                  );
                })}
                <View style={{ height: 120 }} />
              </KeyboardAwareScrollView>
              <View style={styles.footer}>
                <Pressable
                  disabled={!isAtLeastOneSelected || progressBar}
                  style={[
                    styles.submitButton,
                    { opacity: isAtLeastOneSelected ? 1 : 0.5 },
                  ]}
                  onPress={handleBulkUpdateData}
                >
                  {progressBar ? (
                    <ActivityIndicator size={'small'} color="#FFF" />
                  ) : (
                    <Text style={styles.submitText}>Submit Inventory</Text>
                  )}
                </Pressable>
              </View>
            </View>
          )}
        </View>
      </MainLayoutNoTab>

      <Modal
        visible={showConfirmationModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowConfirmationModal(false)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: '#00000088',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <View
            style={{
              width: '85%',
              backgroundColor: '#FFF',
              borderRadius: 20,
              padding: 20,
              alignItems: 'center',
            }}
          >
            <Text
              style={{
                fontSize: 18,
                fontFamily: FONTS.tenonMediumFont,
                color: '#23302A',
                textAlign: 'center',
                marginBottom: 10,
              }}
            >
              Confirmation
            </Text>

            <Text
              style={{
                fontSize: 16,
                fontFamily: FONTS.tenonRegularFont,
                color: '#555',
                textAlign: 'center',
                marginBottom: 25,
              }}
            >
              Removing this pickup time will restore the previous one. Do you
              want to continue?
            </Text>

            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                width: '100%',
              }}
            >
              <Pressable
                onPress={() => setShowConfirmationModal(false)}
                style={{
                  flex: 1,
                  paddingVertical: 12,
                  borderRadius: 10,
                  borderWidth: 1,
                  borderColor: '#D1D1D1',
                  marginRight: 10,
                  alignItems: 'center',
                }}
              >
                <Text
                  style={{
                    fontSize: 16,
                    fontFamily: FONTS.tenonMediumFont,
                    color: '#666',
                  }}
                >
                  Cancel
                </Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  setInventoryDataList((prev: any) => ({
                    ...prev,
                    collectionFromTime: inventoryData?.collectionFromTime,
                    collectionToTime: inventoryData?.collectionToTime,
                    timeFromAMPM: inventoryData?.timeFromAMPM,
                    timeToAMPM: inventoryData?.timeToAMPM,
                  }));
                  setShowConfirmationModal(false);
                  setStartTime(null);
                  setEndTime(null);
                  setTimeSetModal(false);
                }}
                style={{
                  flex: 1,
                  paddingVertical: 12,
                  borderRadius: 10,
                  backgroundColor: '#264941',
                  alignItems: 'center',
                }}
              >
                <Text
                  style={{
                    fontSize: 16,
                    fontFamily: FONTS.tenonMediumFont,
                    color: '#FFF',
                  }}
                >
                  Proceed
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={showRemoveConfirmModal} transparent animationType="fade">
        <View
          style={{
            flex: 1,
            backgroundColor: '#00000088',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <View
            style={{
              width: '85%',
              backgroundColor: '#FFF',
              borderRadius: 20,
              padding: 20,
            }}
          >
            <Text
              style={{
                fontSize: fontPixel(18),
                fontFamily: FONTS.tenonMediumFont,
                color: '#23302A',
                textAlign: 'center',
                marginBottom: 10,
              }}
            >
              Confirm Removal
            </Text>

            <Text
              style={{
                fontSize: fontPixel(16),
                fontFamily: FONTS.tenonRegularFont,
                color: '#555',
                textAlign: 'center',
                marginBottom: 25,
              }}
            >
              Are you sure you want to delete this?
            </Text>

            <View style={{ flexDirection: 'row' }}>
              <Pressable
                onPress={() => {
                  setShowRemoveConfirmModal(false);
                  setPendingRemoveItem(null);
                }}
                style={{
                  flex: 1,
                  paddingVertical: 12,
                  borderRadius: 10,
                  borderWidth: 1,
                  borderColor: '#D1D1D1',
                  marginRight: 10,
                  alignItems: 'center',
                }}
              >
                <Text
                  style={{
                    fontFamily: FONTS.tenonMediumFont,
                    color: '#666',
                    fontSize: fontPixel(18),
                  }}
                >
                  Cancel
                </Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  setShowRemoveConfirmModal(false);
                  if (pendingRemoveItem) {
                    removeItemNow(
                      pendingRemoveItem.id,
                      pendingRemoveItem.itemData,
                    );
                  }
                  setPendingRemoveItem(null);
                }}
                style={{
                  flex: 1,
                  paddingVertical: 12,
                  borderRadius: 10,
                  backgroundColor: '#C65B4A',
                  alignItems: 'center',
                }}
              >
                <Text
                  style={{
                    fontFamily: FONTS.tenonMediumFont,
                    color: '#FFF',
                    fontSize: fontPixel(18),
                  }}
                >
                  Proceed
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {Platform.OS === 'ios' && (
        <Modal
          visible={showPicker}
          transparent
          animationType="fade"
          onRequestClose={() => setShowPicker(false)}
        >
          <View
            style={{
              flex: 1,
              backgroundColor: '#000000aa',
              justifyContent: 'flex-end',
            }}
          >
            <View
              style={{
                backgroundColor: 'white',
                borderTopLeftRadius: 20,
                borderTopRightRadius: 20,
                paddingBottom: 20,
              }}
            >
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  padding: 15,
                  borderBottomWidth: 0.5,
                  borderColor: '#EEE',
                }}
              >
                <Pressable onPress={() => setShowPicker(false)}>
                  <Text style={[styles.changeBtn, { color: 'gray' }]}>
                    Cancel
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    setShowPicker(false);
                    setTimeSetModal(true);
                  }}
                >
                  <Text style={styles.changeBtn}>Done</Text>
                </Pressable>
              </View>
              <View style={{ alignItems: 'center' }}>
                <DateTimePicker
                  value={
                    pickerType === 'start'
                      ? startTime ?? new Date()
                      : endTime ?? startTime ?? new Date()
                  }
                  mode="time"
                  display="spinner"
                  textColor="black"
                  onChange={(_: any, date?: Date) => handleDateSelection(date)}
                />
              </View>
            </View>
          </View>
        </Modal>
      )}

      {/* Android Picker */}
      {Platform.OS === 'android' && showPicker && (
        <DateTimePicker
          value={
            pickerType === 'start'
              ? startTime ?? new Date()
              : endTime ?? startTime ?? new Date()
          }
          mode="time"
          display="default"
          onChange={(_: any, date?: Date) => {
            setShowPicker(false);
            if (!date) return;
            if (pickerType === 'start') {
              setInventoryDataList((prev: any) => ({
                ...prev,
                collectionFromTime: formatTime(date),
                timeFromAMPM: formatTimeAMPM(date),
              }));
              setStartTime(date);
            } else {
              setInventoryDataList((prev: any) => ({
                ...prev,
                collectionToTime: formatTime(date),
                timeToAMPM: formatTimeAMPM(date),
              }));
              setEndTime(date);
            }
            setTimeSetModal(true);
          }}
        />
      )}

      {/* Time Summary Modal */}
      <Modal visible={timeSetModal} transparent animationType="slide">
        <Pressable
          onPress={() => setTimeSetModal(false)}
          style={{ flex: 1, backgroundColor: '#000000aa' }}
        >
          <SafeAreaView style={{ justifyContent: 'flex-end', flex: 1 }}>
            <View
              style={{
                backgroundColor: '#fff',
                borderTopLeftRadius: 40,
                borderTopRightRadius: 40,
                paddingBottom: 40,
                padding: 20,
              }}
            >
              <Text style={styles.label}>Pickup Timings</Text>
              <View style={styles.timingRow}>
                <Pressable
                  style={styles.timeInput}
                  onPress={() => {
                    setTimeSetModal(false);
                    setPickerType('start');
                    setShowPicker(true);
                  }}
                >
                  <Text style={styles.inputText}>
                    {startTime
                      ? formatTime(startTime)
                      : inventoryData?.collectionFromTime}
                  </Text>
                  <View style={styles.vDivider} />
                  <Text style={styles.inputText}>
                    {startTime
                      ? formatTimeAMPM(startTime)
                      : inventoryData?.timeFromAMPM}
                  </Text>
                </Pressable>
                <Text style={styles.toText}>TO</Text>
                <Pressable
                  style={styles.timeInput}
                  onPress={() => {
                    setTimeSetModal(false);
                    setPickerType('end');
                    setShowPicker(true);
                  }}
                  // disabled={!startTime}
                >
                  <Text style={styles.inputText}>
                    {endTime
                      ? formatTime(endTime)
                      : inventoryData?.collectionToTime}
                  </Text>
                  <View style={styles.vDivider} />
                  <Text style={styles.inputText}>
                    {endTime
                      ? formatTimeAMPM(endTime)
                      : inventoryData?.timeToAMPM}
                  </Text>
                </Pressable>
              </View>
            </View>
          </SafeAreaView>
        </Pressable>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FBFBFB',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  scrollContent: { paddingHorizontal: 15 },
  dateHeader: {
    fontSize: fontPixel(24),
    fontFamily: FONTS.tenonMediumFont,
    color: '#264941',
    textAlign: 'center',
    marginTop: heightPixel(15),
  },
  timingBanner: {
    backgroundColor: '#E5FB59',
    borderRadius: 20,
    marginTop: 20,
    marginBottom: 25,
  },
  timingBanner1: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
  },
  timingText: {
    fontSize: fontPixel(16),
    color: '#2E2E2E',
    fontFamily: FONTS.tenonBoldFont,
  },
  changeBtn: {
    color: '#264941',
    fontFamily: FONTS.tenonBoldFont,
    textDecorationLine: 'underline',
    fontSize: fontPixel(16),
  },
  row: {
    flexDirection: 'row',
    marginBottom: 18,
    justifyContent: 'space-between',
  },
  leftColumn: { width: widthPixel(40), alignItems: 'center', paddingTop: 10 },
  checkbox: {
    width: widthPixel(40),
    height: widthPixel(40),
    borderRadius: 20,
    borderWidth: 4,
    borderColor: '#D1D1D1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxActive: { backgroundColor: '#109D7D', borderColor: '#109D7D' },
  checkIconStyle: { height: '100%', width: '100%' },
  actionIndicator: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1.5,
    borderColor: '#D1D1D1',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 15,
  },
  minusIndicator: { backgroundColor: '#C65B4A', borderColor: '#C65B4A' },
  minusLine: { width: 14, height: 2, backgroundColor: '#FFF' },
  itemCard: {
    flex: 0.97,
    backgroundColor: '#FFF',
    borderRadius: 15,
    borderTopLeftRadius: 0,
    borderWidth: 1,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },
  cardActive: { borderColor: '#264941', borderWidth: 1.5 },
  cardInactive: { borderColor: '#F0F0F0', paddingBottom: 5 },
  cardHeader: { flexDirection: 'row', alignItems: 'center' },
  iconBox: {
    width: 50,
    height: 50,
    borderRadius: 80,
    borderTopLeftRadius: 0,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
    marginTop: 1,
    marginLeft: 1,
  },
  iconBox1: {
    width: 60,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 20,
    paddingLeft: 10,
  },
  cardIcon: { width: '55%', height: '50%' },
  cardIcon1: { width: '100%', height: '100%' },
  itemName: {
    fontSize: fontPixel(24),
    fontFamily: FONTS.tenonMediumFont,
    color: '#23302A',
  },
  cardExpandedContent: {
    flexDirection: 'row',
    marginTop: 15,
    paddingHorizontal: 10,
    paddingBottom: 10,
    justifyContent: 'space-between',
  },
  inputBox: { flex: 1, marginRight: 15 },
  strikethroughText: {
    fontSize: fontPixel(18),
    color: '#A8A8A8',
    textDecorationLine: 'line-through',
    fontFamily: FONTS.tenonRegularFont,
  },
  inputText: {
    fontSize: fontPixel(18),
    color: '#000',
    fontFamily: FONTS.tenonMediumFont,
  },
  dropdownArrow: { height: 12, width: 12, transform: [{ rotate: '270deg' }] },
  quantityBox: { width: widthPixel(60) },
  inputLabel: {
    fontSize: fontPixel(14),
    color: '#666',
    marginBottom: 5,
    fontFamily: FONTS.tenonRegularFont,
  },
  dropdownTrigger: {
    height: 45,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  quantityInput: {
    height: 45,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    textAlign: 'center',
    fontSize: fontPixel(20),
    color: '#000',
    fontFamily: FONTS.tenonRegularFont,
  },
  footer: {
    position: 'absolute',
    bottom: 20,
    width: '100%',
    paddingHorizontal: 20,
  },
  submitButton: {
    backgroundColor: '#264941',
    borderRadius: 70,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 15,
  },
  submitText: {
    color: '#FFF',
    fontSize: 18,
    fontFamily: FONTS.tenonMediumFont,
  },
  label: { color: '#666', fontSize: 16, marginBottom: 5, alignSelf: 'center' },
  timingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 20,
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
  toText: { marginHorizontal: 10, fontSize: 16, color: '#000' },
});

export default Inventory;
