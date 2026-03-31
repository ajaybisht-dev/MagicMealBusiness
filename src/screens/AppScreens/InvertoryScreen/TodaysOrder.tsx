import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Platform,
  UIManager,
  ScrollView,
  Image,
  Pressable,
  NativeScrollEvent,
  Modal,
  TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { fontPixel, heightPixel, widthPixel } from '../../../utils/responsive';
import { FONTS } from '../../../theme/FontsLink';
import MainLayoutNoTab from '../../CustomComponent/MainLayoutNoTab';
import { Icons } from '../../../theme/AssetsUrl';
import { getData } from '../../../utils/storage';
import {
  getTodayOrderBySPId,
  updateOrderItemstatus,
} from '../../../../helpers/Services/order';
import OfferItemSkeleton from '../../CustomComponent/Skeleton/OfferItemSkeleton';
import { useSelector } from 'react-redux';
import { RootState } from '../../../store/rootReducer';

if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const TodaysOrder: React.FC = ({ route }: any) => {
  const { tabName } = route.params;
  const navigation = useNavigation();

  const inventoryData = useSelector(
    (state: RootState) => state?.loginSlice?.inventoryData as any,
  );

  const [activeTab, setActiveTab] = useState<
    'New Orders' | 'Completed' | 'Cancelled'
  >(tabName);

  const [activeTabValue, setActiveTabValue] = useState(
    tabName == 'New Orders' ? 'Pending' : 'Completed',
  );
  const [loader, setLoader] = useState(true);
  const [totalPages, setTotalPages] = useState<any>(0);
  const [onScrollLoader, setOnScrollLoader] = useState(false);
  const [orderListingData, setOrderListing] = useState<any[]>([]);

  // Modal States
  const [isConfirmVisible, setIsConfirmVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);

  const pageNumberRef = useRef(1);
  const scrollRef = useRef(null);

  useEffect(() => {
    setLoader(true);
    const emptArr = orderListingData.splice(0, orderListingData?.length);
    setOrderListing(emptArr);
    pageNumberRef.current = 1;
    getTodayOrderList();
  }, [activeTabValue]);

  const getTodayOrderList = async () => {
    const serviceproviderId = await getData('userData');

    let payload = {
      serviceProviderID: serviceproviderId?.serviceProviderId,
      orderStatus: activeTabValue,
      pageNumber: pageNumberRef.current,
      pageSize: 10,
    };
    await getTodayOrderBySPId(payload)
      .then(response => {
        setLoader(false);
        if (response?.succeeded && Array.isArray(response.data)) {
          let filteredData = response?.data?.map((item: any) => ({
            ...item,
            items: item?.items?.filter(
              (itm: any) =>
                itm?.serviceProviderName == inventoryData?.serviceProviderName,
            ),
          }));
          const updatedOrders = filteredData?.map((order: any) => {
            const grouped: Record<string, any> = {};

            for (const item of order.items || []) {
              const key = item.serviceProviderId;

              if (!grouped[key]) {
                grouped[key] = {
                  serviceProviderId: key,
                  serviceProviderName: item.serviceProviderName,
                  latitude: item.latitude,
                  longitude: item.longitude,
                  deliveryStatus: item.deliveryStatus,
                  items: [],
                };
              }

              grouped[key].items.push(item);
            }

            return {
              ...order,
              groupedItems: Object.values(grouped),
            };
          });

          setTotalPages(response.totalPages);
          setOnScrollLoader(false);
          let data = [...orderListingData, ...updatedOrders];
          setOrderListing(data);
        } else {
          setOnScrollLoader(false);
          setLoader(false);
        }
      })
      .catch(() => {
        setLoader(false);
      });
  };

  const handleSelectedTab = (tab: any) => {
    setActiveTab(tab);
    if (tab == 'New Orders') setActiveTabValue('Pending');
    else if (tab == 'Completed') setActiveTabValue('Completed');
    else if (tab == 'Cancelled') setActiveTabValue('Cancelled');
  };

  const isCloseToBottom = ({
    layoutMeasurement,
    contentOffset,
    contentSize,
  }: NativeScrollEvent) => {
    const distanceFromEnd =
      contentSize.height - (contentOffset.y + layoutMeasurement.height);
    return distanceFromEnd < 100;
  };

  const handleScrollEndDrag = () => {
    if (scrollRef.current) {
      if (pageNumberRef.current < totalPages) {
        setOnScrollLoader(true);
        pageNumberRef.current += 1;
        getTodayOrderList();
      }
    }
  };

  // Triggers the Model
  const handleOnPressPicked = (item: any, order: any) => {
    if (item?.deliveryStatus === 'Ready For Pickup') return;
    setSelectedItem(item);
    setSelectedOrder(order);
    setIsConfirmVisible(true);
  };

  const handleConfirmPickup = async () => {
    setIsConfirmVisible(false);
    if (!selectedItem || !selectedOrder) return;

    let orderIds = selectedItem?.items?.map((item_id: any) => item_id?.id);
    let idQueryString = orderIds.join(',');
    let payload = {
      orderID: selectedOrder?.id,
      orderItemIDs: idQueryString,
      pickStatus: 'Ready',
    };
    console.log(JSON.stringify(payload));
    
    await updateOrderItemstatus(payload).then((response: any) => {
      if (response?.succeeded) {
        const updatedOrderListingData = orderListingData?.map(
          (orderItem: any) => {
            if (orderItem?.id === selectedOrder?.id) {
              return {
                ...orderItem,
                deliveryStatus: 'Ready',
                groupedItems: Array.isArray(orderItem?.groupedItems)
                  ? orderItem.groupedItems.map((gi: any) => ({
                      ...gi,
                      deliveryStatus: 'Ready',
                    }))
                  : [],
              };
            }
            return orderItem;
          },
        );
        setOrderListing(updatedOrderListingData);
      }
    });
  };

  const Checkmark = (item: any) => {
    const isCompleted = ['Ready', 'Picked Up'].includes(item?.orderData);

    return (
      <>
        {isCompleted ? (
          <Image
            source={Icons.CheckFilledIcon}
            style={{ height: heightPixel(14), width: widthPixel(14) }}
            resizeMode="contain"
          />
        ) : (
          <Image
            source={Icons.UncheckFilledIcon}
            style={{ height: heightPixel(14), width: widthPixel(14) }}
            resizeMode="contain"
          />
        )}
      </>
    );
  };

  return (
    <MainLayoutNoTab
      onBackPress={() => navigation.goBack()}
      onNotificationPress={() => console.log('Notification')}
      title={'Today’s Orders'}
    >
      <View style={styles.container}>
        <View style={styles.tabContainer}>
          {(['New Orders', 'Completed', 'Cancelled'] as const).map(tab => (
            <Pressable
              key={tab}
              onPress={() => handleSelectedTab(tab)}
              style={[styles.tab, activeTab === tab && styles.activeTab]}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === tab && styles.activeTabText,
                ]}
              >
                {tab}
              </Text>
            </Pressable>
          ))}
        </View>
        {!loader ? (
          orderListingData.length > 0 ? (
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.scrollContent}
              ref={scrollRef}
              onScroll={({ nativeEvent }) => {
                if (onScrollLoader == false) {
                  if (isCloseToBottom(nativeEvent)) {
                    handleScrollEndDrag();
                  }
                }
              }}
            >
              {orderListingData.map((order, ind) => (
                <View key={ind}>
                  <View style={styles.orderCard}>
                    <Text style={styles.orderId}>Order #: {order.orderID}</Text>

                    {order.groupedItems.map((item: any, idx: any) => (
                      <View key={idx}>
                        {item?.items?.map((itm: any, index: any) => {
                          return (
                            <View style={styles.itemRow} key={index}>
                              <View>
                                <Text style={styles.itemName}>
                                  {itm.surpriseBoxName}
                                </Text>
                                <View style={styles.priceRow}>
                                  <Text style={styles.oldPrice}>
                                    AED {itm.actualPrice * itm.quantity}
                                  </Text>
                                  <Text style={styles.newPrice}>
                                    AED {itm.discountedPrice * itm.quantity}
                                  </Text>
                                </View>
                              </View>
                              <Text style={styles.qtyText}>
                                QTY: {itm.quantity}
                              </Text>
                            </View>
                          );
                        })}
                        {idx == order.groupedItems?.length - 1 && (
                          <Pressable
                            style={styles.footer}
                            onPress={() => handleOnPressPicked(item, order)}
                            disabled={
                              activeTab != 'New Orders' ||
                              item?.deliveryStatus == 'Ready'
                            }
                          >
                            <Checkmark orderData={item?.deliveryStatus} />
                            <Text
                              style={[
                                styles.statusText,
                                ['Ready', 'Picked Up'].includes(
                                  item?.deliveryStatus,
                                ) && {
                                  color: '#438945',
                                },
                              ]}
                            >
                              {item?.deliveryStatus == 'Pending' ||
                              item?.deliveryStatus == 'Ready'
                                ? 'Ready For Pickup'
                                : item?.deliveryStatus}
                            </Text>
                          </Pressable>
                        )}
                      </View>
                    ))}
                  </View>
                  {order?.remarks && (
                    <View style = {{ marginBottom : 10}}>
                      <Text
                        style={{
                          fontFamily: FONTS.tenonBoldFont,
                          fontSize: fontPixel(18),
                          color: '#000',
                        }}
                      >
                        Special Instruction
                      </Text>
                      <Text
                        style={{
                          fontFamily: FONTS.tenonMediumFont,
                          fontSize: fontPixel(16),
                          color: '#000',
                        }}
                      >
                        {order?.remarks}
                      </Text>
                    </View>
                  )}
                </View>
              ))}
            </ScrollView>
          ) : (
            <View style={styles.placeholderContainer}>
              <Text style={styles.emptyText}>No Order available</Text>
            </View>
          )
        ) : (
          <OfferItemSkeleton />
        )}
      </View>

      <Modal
        visible={isConfirmVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setIsConfirmVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Confirm Action</Text>
            <Text style={styles.modalMessage}>
              Are you sure you want to change the Order Status to "Ready For
              Pickup"?
            </Text>
            <View style={styles.modalButtonContainer}>
              <Pressable
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setIsConfirmVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[styles.modalButton, styles.confirmButton]}
                onPress={handleConfirmPickup}
              >
                <Text style={styles.confirmButtonText}>Confirm</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </MainLayoutNoTab>
  );
};

const styles = StyleSheet.create({
  container: {
    height: '100%',
    backgroundColor: '#FBFBFB',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 16,
  },
  tabContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 15,
  },
  tab: {
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: '#354D42',
    minWidth: 100,
    alignItems: 'center',
  },
  activeTab: { backgroundColor: '#354D42' },
  tabText: {
    color: '#354D42',
    fontFamily: FONTS.tenonMediumFont,
    fontSize: fontPixel(16),
  },
  activeTabText: { color: '#FFF' },
  scrollContent: { paddingBottom: 30 },
  orderCard: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    borderTopLeftRadius: 0,
    padding: 10,
    paddingTop: 5,
    marginBottom: 10,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    borderWidth: 1,
    borderColor: '#DDDDDD',
  },
  orderId: {
    fontSize: fontPixel(18),
    fontFamily: FONTS.tenonMediumFont,
    color: '#2E2E2E',
    marginBottom: 0,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#DDDDDD',
    paddingVertical: 5,
  },
  itemName: {
    fontSize: fontPixel(18),
    fontFamily: FONTS.tenonMediumFont,
    color: '#2E2E2E',
  },
  priceRow: { flexDirection: 'row', marginTop: 2, marginBottom: 2 },
  oldPrice: {
    color: '#9D9D9D',
    textDecorationLine: 'line-through',
    marginRight: 8,
    fontSize: fontPixel(16),
    fontFamily: FONTS.tenonMediumFont,
  },
  newPrice: {
    fontFamily: FONTS.tenonBoldFont,
    color: '#2E2E2E',
    fontSize: fontPixel(16),
  },
  qtyText: {
    fontSize: fontPixel(18),
    fontFamily: FONTS.tenonBoldFont,
    color: '#2E2E2E',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginTop: 10,
  },
  statusText: {
    marginLeft: 8,
    color: '#A8A8A8',
    fontFamily: FONTS.tenonMediumFont,
    fontSize: fontPixel(14),
    top: Platform.OS == 'ios' ? -1 : 0,
  },
  placeholderContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
  },
  emptyText: {
    color: '#264941',
    fontFamily: FONTS.tenonMediumFont,
    fontSize: fontPixel(16),
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '85%',
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: fontPixel(20),
    fontFamily: FONTS.tenonBoldFont,
    color: '#2E2E2E',
    marginBottom: 10,
  },
  modalMessage: {
    fontSize: fontPixel(16),
    fontFamily: FONTS.tenonMediumFont,
    color: '#555',
    textAlign: 'center',
    marginBottom: 20,
  },
  modalButtonContainer: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
  },
  modalButton: {
    flex: 0.48,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#DDD',
  },
  confirmButton: {
    backgroundColor: '#354D42',
  },
  cancelButtonText: {
    color: '#555',
    fontFamily: FONTS.tenonMediumFont,
  },
  confirmButtonText: {
    color: '#FFF',
    fontFamily: FONTS.tenonMediumFont,
  },
});

export default TodaysOrder;
