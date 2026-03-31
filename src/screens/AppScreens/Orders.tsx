import React, { useEffect, useRef, useState } from 'react';
import {
  Text,
  View,
  StyleSheet,
  Platform,
  UIManager,
  FlatList,
  TouchableOpacity,
  Dimensions,
  Image,
  Pressable,
  Modal,
  Alert,
} from 'react-native';
import MainLayout from '../CustomComponent/MainLayout';
import { Icons } from '../../theme/AssetsUrl';
import { fontPixel, heightPixel, widthPixel } from '../../utils/responsive';
import { FONTS } from '../../theme/FontsLink';
import { getOrderSummaryByServiceProvider } from '../../../helpers/Services/order';
import { getData } from '../../utils/storage';
import { Calendar } from 'react-native-calendars';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import OfferItemSkeleton from '../CustomComponent/Skeleton/OfferItemSkeleton';

const { width } = Dimensions.get('window');

if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

interface OrderItem {
  orderId: any;
  orderNumber: any;
  orderDate: any;
  itemCount: any;
  amount: any;
}

const Orders: React.FC = () => {
  const isFocused = useIsFocused();
  const navigation = useNavigation<any>();

  const [openSelectDateTypeModal, setOpenSelectDateTypeModal] = useState(false);
  const [openRangeModal, setOpenRangeModal] = useState(false);
  const [isValid, setIsValid] = useState(false);
  const [range, setRange] = useState({ start: '', end: '' });
  const [totalOrdersData, setTotalOrdersData] = useState<any>(null);
  const [orderList, setOrderList] = useState<any[]>([]);
  const [loader, setLoader] = useState(true);
  const [totalPages, setTotalPages] = useState<any>(0);
  const [onScrollLoader, setOnScrollLoader] = useState(false);
  const [noDataMessage, setNoDataMessage] = useState('');

  const pageNumberRef = useRef(1);

  useEffect(() => {
    setLoader(true);
    setThisMonthRange();
    setIsValid(false);
  }, []);

  useEffect(() => {
    if (range.start && range.end) {
      pageNumberRef.current = 1;
      setOrderList([]);
      handleSelection();
    }
  }, [range]);

  const handleSelection = async () => {
    await getOrderSummaryByServiceProviderFunction();
  };

  const getOrderSummaryByServiceProviderFunction = async () => {
    // 1. Guard against invalid/empty range to prevent RangeError
    if (!range.start || !range.end) return;

    const sDate = new Date(range.start);
    const eDate = new Date(range.end);

    if (isNaN(sDate.getTime()) || isNaN(eDate.getTime())) return;

    const serviceproviderId = await getData('userData');
    let startDateISO = sDate.toISOString().split('T')[0];
    let endDateISO = eDate.toISOString().split('T')[0];

    let startDate = startDateISO + 'T00:00:00.000Z';
    let endDate = endDateISO + 'T23:59:59.999Z';

    let payload = {
      serviceProviderID: serviceproviderId?.serviceProviderId,
      fromDate: startDate,
      toDate: endDate,
      pageNumber: pageNumberRef.current,
      pageSize: 10,
    };

    await getOrderSummaryByServiceProvider(payload)
      .then(response => {
        setLoader(false);

        if (response?.succeeded) {
          setTotalOrdersData(response?.data?.header);
          setTotalPages(response?.data?.orders?.totalPages);
          if (
            response?.data?.orders?.data?.length === 0 &&
            pageNumberRef.current === 1
          ) {
            setNoDataMessage('No Order Found');
          } else {
            setNoDataMessage('');
          }
          setOrderList(prev =>
            pageNumberRef.current === 1
              ? response?.data?.orders?.data
              : [...prev, ...response?.data?.orders?.data],
          );
        }
        setOnScrollLoader(false);
      })
      .catch(() => {
        setLoader(false);
        setOnScrollLoader(false);
      });
  };

  const onDayPress = (day: any) => {
    const selected = day.dateString;
    // Reset range if it's already complete or if selecting a date before the start
    if (
      !range.start ||
      range.end ||
      new Date(selected) < new Date(range.start)
    ) {
      setRange({ start: selected, end: '' });
      return;
    }

    setRange({ start: range.start, end: selected });
    setIsValid(true);
    setOpenRangeModal(false);
    setLoader(true);
  };

  const getMarkedDates = () => {
    let marked: any = {};
    if (!range.start) return marked;

    marked[range.start] = {
      startingDay: true,
      color: '#264941',
      textColor: 'white',
    };

    if (range.start && range.end) {
      let curr = new Date(range.start);
      let end = new Date(range.end);

      // Loop safely without mutating state objects
      while (curr <= end) {
        let dateString = curr.toISOString().split('T')[0];
        marked[dateString] = { color: '#264941', textColor: 'white' };
        curr.setDate(curr.getDate() + 1);
      }

      marked[range.start] = { ...marked[range.start], startingDay: true };
      marked[range.end] = { ...marked[range.end], endingDay: true };
    }
    return marked;
  };

  const setThisMonthRange = () => {
    const today = new Date();
    const day = today.getDay();
    const diff = today.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(new Date().setDate(diff));

    setRange({
      start: monday.toISOString().split('T')[0],
      end: new Date().toISOString().split('T')[0],
    });
  };

  const handleScrollEndDrag = async () => {
    if (onScrollLoader || pageNumberRef.current >= totalPages) return;
    setOnScrollLoader(true);
    pageNumberRef.current += 1;
    await handleSelection();
  };

  const DoubleChevron = () => (
    <View style={styles.chevronContainer}>
      {[0, 1].map(i => (
        <View
          key={i}
          style={[styles.chevronPart, { marginLeft: i === 1 ? -4 : 0 }]}
        >
          <Image
            source={Icons.BackIcon}
            resizeMode="contain"
            style={styles.chevronIcon}
            tintColor={'#264941'}
          />
        </View>
      ))}
    </View>
  );

  const ListHeader = () => (
    <View style={styles.headerWrapper}>
      <Pressable
        style={styles.dropdown}
        onPress={() => setOpenSelectDateTypeModal(true)}
      >
        <Text style={styles.dropdownText}>
          {
            // isValid &&
            range.start && range.end
              ? `${range.start} - ${range.end}`
              : 'Select Date'
          }
        </Text>
        <Image
          source={Icons.ArrowGreenIcon}
          resizeMode="contain"
          style={styles.arrowIcon}
          tintColor={'#A8A8A8'}
        />
      </Pressable>
      <View style={styles.summaryRow}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>TOTAL # ORDERS</Text>
          <Text style={styles.summaryValue}>
            {totalOrdersData?.totalOrders || 0}
          </Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>TOTAL AMOUNT</Text>
          <Text style={styles.summaryValue}>{`AED ${
            totalOrdersData?.totalAmount || 0
          }`}</Text>
        </View>
      </View>
    </View>
  );

  const renderItem = ({ item }: { item: OrderItem }) => (
    <Pressable
      style={styles.orderCard}
      onPress={() =>
        navigation.navigate('OrderDetails', {
          orderDetailsData: item,
        })
      }
    >
      <View style={styles.orderInfo}>
        <Text style={styles.orderNumber}>
          Order #:{' '}
          {item.orderNumber?.length > 20
            ? item.orderNumber.slice(0, 20) + '...'
            : item.orderNumber}
        </Text>
        <View style={styles.orderDetailsRow}>
          <Text style={styles.itemText}>Item: {item.itemCount}</Text>
          <Text style={styles.amountText}>Amount: AED {item.amount}</Text>
        </View>
      </View>
      <DoubleChevron />
    </Pressable>
  );

  return (
    <MainLayout title={'Orders'}>
      <View style={styles.mainContainer}>
        <FlatList
          data={orderList}
          renderItem={renderItem}
          keyExtractor={(item, index) => index.toString()}
          ListHeaderComponent={<ListHeader />}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.listContent,
            !orderList?.length && { flexGrow: 1 },
          ]}
          onEndReached={handleScrollEndDrag}
          onEndReachedThreshold={0.4}
          ListEmptyComponent={() => (
            <View style={styles.emptyContainer}>
              {loader ? (
                <OfferItemSkeleton />
              ) : (
                <Text style={styles.emptyText}>{noDataMessage}</Text>
              )}
            </View>
          )}
        />
      </View>

      {/* Select Date Type Modal */}
      <Modal
        transparent
        visible={openSelectDateTypeModal}
        animationType="slide"
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setOpenSelectDateTypeModal(false)}
        />
        <View style={styles.bottomSheet}>
          <Pressable
            onPress={() => {
              setOpenSelectDateTypeModal(false);
              setThisMonthRange();
              setIsValid(true);
              setLoader(true);
            }}
            style={styles.modalOption}
          >
            <Text style={styles.optionText}>This Week</Text>
          </Pressable>
          <Pressable
            onPress={() => {
              setOpenRangeModal(true);
              setOpenSelectDateTypeModal(false);
            }}
            style={[styles.modalOption, { borderBottomWidth: 0 }]}
          >
            <Text style={styles.optionText}>Custom Date</Text>
          </Pressable>
        </View>
      </Modal>

      {/* Calendar Range Modal */}
      <Modal transparent visible={openRangeModal} animationType="slide">
        <View style={styles.calendarModalOverlay}>
          <View style={styles.calendarContainer}>
            <Pressable
              style={styles.closeBtn}
              onPress={() => setOpenRangeModal(false)}
            >
              <Image
                source={Icons.CrossIcon}
                resizeMode="contain"
                style={styles.crossIcon}
              />
            </Pressable>
            <Calendar
              markingType="period"
              markedDates={getMarkedDates()}
              onDayPress={onDayPress}
              maxDate={new Date().toISOString().split('T')[0]}
              theme={{
                selectedDayBackgroundColor: '#264941',
                todayTextColor: '#264941',
                arrowColor: '#264941',
              }}
            />
          </View>
        </View>
      </Modal>
    </MainLayout>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#F6F6F6',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  listContent: {
    padding: 10,
    paddingBottom: 100,
  },
  headerWrapper: {
    marginBottom: 10,
  },
  dropdown: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#DDD',
    marginBottom: 10,
  },
  dropdownText: {
    fontSize: fontPixel(16),
    fontFamily: FONTS.tenonRegularFont,
    color: '#000000',
  },
  arrowIcon: {
    height: heightPixel(12),
    width: widthPixel(12),
    transform: [{ rotate: '90deg' }],
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  summaryCard: {
    backgroundColor: '#2E473E',
    width: (width - 45) / 2,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  summaryLabel: {
    color: '#F2FDF0',
    fontSize: fontPixel(12),
    fontFamily: FONTS.tenonMediumFont,
    marginBottom: 4,
  },
  summaryValue: {
    color: '#FFF',
    fontSize: fontPixel(16),
    fontFamily: FONTS.tenonBoldFont,
  },
  orderCard: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    borderTopLeftRadius: 0,
    paddingVertical: 15,
    paddingHorizontal: 15,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    borderWidth: 1,
    borderColor: '#DDDDDD',
  },
  orderInfo: {
    flex: 1,
  },
  orderNumber: {
    fontSize: fontPixel(18),
    fontFamily: FONTS.tenonMediumFont,
    color: '#2E2E2E',
    marginBottom: 6,
  },
  orderDetailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemText: {
    fontSize: fontPixel(16),
    color: '#2E2E2E',
    fontFamily: FONTS.tenonMediumFont,
    width: 90,
  },
  amountText: {
    fontSize: fontPixel(16),
    color: '#2E2E2E',
    fontFamily: FONTS.tenonMediumFont,
  },
  chevronContainer: {
    flexDirection: 'row',
  },
  chevronPart: {
    width: 10,
    height: 14,
    justifyContent: 'center',
  },
  chevronIcon: {
    height: heightPixel(12),
    width: widthPixel(12),
    transform: [{ rotate: '180deg' }],
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  emptyText: {
    color: '#264941',
    fontFamily: FONTS.tenonMediumFont,
    fontSize: fontPixel(16),
    alignSelf: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  bottomSheet: {
    backgroundColor: '#fff',
    position: 'absolute',
    bottom: 0,
    width: '100%',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingBottom: 0,
  },
  modalOption: {
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderColor: '#eee',
    alignItems: 'center',
  },
  optionText: {
    fontSize: fontPixel(18),
    color: '#000',
    fontFamily: FONTS.tenonMediumFont,
  },
  calendarModalOverlay: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  calendarContainer: {
    width: '90%',
    alignSelf: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingBottom: 15,
    overflow: 'hidden',
  },
  closeBtn: {
    alignSelf: 'flex-end',
    padding: 15,
  },
  crossIcon: {
    height: heightPixel(20),
    width: widthPixel(20),
  },
});

export default Orders;
