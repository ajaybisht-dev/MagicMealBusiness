import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Text,
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  Dimensions,
  Pressable,
  Modal,
} from 'react-native';
import MainLayout from '../CustomComponent/MainLayout';
import { Icons } from '../../theme/AssetsUrl';
import { fontPixel, heightPixel, widthPixel } from '../../utils/responsive';
import { FONTS } from '../../theme/FontsLink';
import {
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { Calendar } from 'react-native-calendars';
import { getSpSettleUnsettleSummary } from '../../../helpers/Services/settlement';
import { useSelector } from 'react-redux';
import { RootState } from '../../store/rootReducer';
import OfferItemSkeleton from '../CustomComponent/Skeleton/OfferItemSkeleton';
import { DrawerNavigationProp } from '@react-navigation/drawer';
import { LedgerStackList } from '../../navigation/AppNavigation/LedgerStack/LedgerStack';

type LedgercreenNavProp = DrawerNavigationProp<LedgerStackList>;

const Ledger: React.FC = () => {
  const navigation = useNavigation<LedgercreenNavProp>();

  const loginDataStatus = useSelector(
    (state: RootState) => state?.loginSlice?.loginData as any,
  );

  const [dateFrom, setDateFrom] = useState<string | null>('');
  const [dateTo, setDateTo] = useState<string | null>('');
  const [ledgerData, setledgerData] = useState<any>([]);
  const [ledgerTotal, setledgerTotal] = useState<any>(null);
  const [loader, setLoader] = useState(true);
  const [totalPages, setTotalPages] = useState<any>(0);
  const [onScrollLoader, setOnScrollLoader] = useState(false);
  const [noDataMessage, setNoDataMessage] = useState('');
  const [activeDateType, setActiveDateType] = useState<'start' | 'end' | null>(
    null,
  );
  const [showDateModal, setShowDateModal] = useState(false);

  const pageNumberRef = useRef(1);
  const route = useRoute<any>();

  // useEffect(() => {
  //   setLoader(true);
  //   setledgerData([]);
  //   pageNumberRef.current = 1;
  //   getSpSettleUnsettleSummaryFunction();
  // }, []);

  useEffect(() => {
    if (route.params?.fromTabPress) {
      setLoader(true);
      setledgerData([]);
      pageNumberRef.current = 1;
      getSpSettleUnsettleSummaryFunction();
      navigation.setParams({ fromTabPress: undefined });
    }
  }, [route.params?.fromTabPress]);

  const getCurrentMonthToTodayRange = () => {
    const now = new Date();

    const startOfMonth = new Date(
      now.getFullYear(),
      now.getMonth(),
      1,
      0,
      0,
      0,
      0,
    );

    const today = new Date();

    return {
      fromDate: startOfMonth.toISOString(),
      toDate: today.toISOString(),
    };
  };

  useEffect(() => {
    if (dateTo) {
      setLoader(true);
      pageNumberRef.current = 1;
      setledgerData([]);
      getSpSettleUnsettleSummaryFunction();
    }
  }, [dateTo]);

  const getSpSettleUnsettleSummaryFunction = async () => {
    const { fromDate, toDate } = getCurrentMonthToTodayRange();
    const payload = {
      serviceProviderId: loginDataStatus?.serviceProviderId,
      fromDate: dateFrom ? dateFrom : fromDate,
      toDate: dateTo ? dateTo : toDate,
      pageNumber: pageNumberRef.current,
      pageSize: 15,
    };

    await getSpSettleUnsettleSummary(payload).then(response => {
      setLoader(false);
      if (response?.succeeded) {
        if (response?.data[0]?.settlementSummaryDtos == 0) {
          setNoDataMessage(
            'No settlement ledger found. Once transactions are settled, they will appear here',
          );
        }
        let obj = {
          totalOrders: response?.data[0]?.totalOrders,
          totalAmount: response?.data[0]?.totalAmount,
        };
        setledgerTotal(obj);
        setTotalPages(response?.totalPages);
        setledgerData((prev: any) => [
          ...prev,
          ...response?.data[0]?.settlementSummaryDtos,
        ]);
      }
    });
  };

  const onDayPress = (day: any) => {
    const selectedDate = day.dateString;
    if (!dateFrom || (dateFrom && dateTo)) {
      setDateFrom(selectedDate);
      setDateTo(null);
      return;
    }

    if (!dateTo) {
      if (selectedDate < dateFrom) {
        setDateTo(dateFrom);
        setDateFrom(selectedDate);
      } else {
        setDateTo(selectedDate);
      }

      setShowDateModal(false); // close after range complete
    }
  };

  const getMarkedDates = () => {
    const marked: any = {};

    // Start date only
    if (dateFrom && !dateTo) {
      marked[dateFrom] = {
        selected: true,
        selectedColor: '#264941',
        selectedTextColor: '#ffffff',
      };
    }

    // Full range
    if (dateFrom && dateTo) {
      let currentDate = new Date(dateFrom);
      const endDate = new Date(dateTo);

      while (currentDate <= endDate) {
        const date = currentDate.toISOString().split('T')[0];

        marked[date] = {
          selected: true,
          selectedColor:
            date === dateFrom || date === dateTo ? '#264941' : '#A7C7C0',
          selectedTextColor:
            date === dateFrom || date === dateTo ? '#ffffff' : '#000000',
        };

        currentDate.setDate(currentDate.getDate() + 1);
      }
    }

    return marked;
  };

  const formatDateWithSuffix = (dateString: string) => {
    const date = new Date(dateString);

    const day = date.getDate();
    const month = date.toLocaleString('en-US', { month: 'short' });
    const year = date.getFullYear();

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

  const handleScrollEndDrag = async () => {
    setOnScrollLoader(true);
    pageNumberRef.current += 1;
    await getSpSettleUnsettleSummaryFunction();
    setOnScrollLoader(false);
  };

  const renderHeader = () => (
    <View style={styles.headerContainer}>
      {/* Date Selectors */}
      <View style={styles.dateSelectorRow}>
        <View style={styles.dateInputContainer}>
          <Text style={styles.dateLabelText}>Date From</Text>
          <Pressable
            style={styles.dateInput}
            onPress={() => [setShowDateModal(true), setActiveDateType('start')]}
          >
            <Text style={styles.dateValue}>
              {dateFrom ? dateFrom : 'Start Date'}
            </Text>
            <Image source={Icons.CalendarIcon} style={styles.calendarIcon} />
          </Pressable>
        </View>
        <View style={styles.dateInputContainer}>
          <Text style={styles.dateLabelText}>Date To</Text>
          <Pressable
            style={styles.dateInput}
            onPress={() => [setShowDateModal(true), setActiveDateType('end')]}
          >
            <Text style={styles.dateValue}>{dateTo ? dateTo : 'End Date'}</Text>
            <Image source={Icons.CalendarIcon} style={styles.calendarIcon} />
          </Pressable>
        </View>
      </View>

      {/* Summary Totals */}
      <View style={styles.summaryRow}>
        <View style={styles.summaryBox}>
          <Text style={styles.summaryLabel}>TOTAL # ORDERS</Text>
          <Text style={styles.summaryValue}>
            {ledgerTotal?.totalOrders ? ledgerTotal?.totalOrders : '-'}
          </Text>
        </View>
        <View style={styles.summaryBox}>
          <Text style={styles.summaryLabel}>TOTAL AMOUNT</Text>
          <Text style={styles.summaryValue}>
            {ledgerTotal?.totalAmount ? `AED ${ledgerTotal?.totalAmount}` : '-'}
          </Text>
        </View>
      </View>
    </View>
  );

  const renderItem = ({ item }: any) => (
    <Pressable
      style={[
        styles.cardContainer,
        {
          backgroundColor:
            item.paymentStatus === 'Pending' ? 'transparent' : '#F2FDF0',
          borderColor: item.paymentStatus === 'Pending' ? '#DDDDDD' : '#C1EFB9',
        },
      ]}
      disabled={item.paymentStatus === 'Pending'}
      onPress={() =>
        navigation.navigate('LedgerDetails', {
          settlementBatchId: item?.settlementBatchId,
          period: item.period,
          totalOrders: item.totalOrders,
          totalAmount: item.totalAmount,
          paymentStatus: item.paymentStatus,
          paymentDate: item?.paymentDate,
        })
      }
    >
      <View style={styles.cardHeader}>
        <Text style={styles.periodText}>Period {item.period}</Text>
        <View
          style={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            marginRight: 5,
          }}
        >
          <Image
            source={Icons.BackIcon}
            style={styles.arrowIcon}
            tintColor="#264941"
          />
          <Image
            source={Icons.BackIcon}
            style={styles.arrowIcon}
            tintColor="#264941"
          />
        </View>
      </View>

      <View style={styles.statsRow}>
        <View
          style={[
            styles.statBox,
            {
              borderColor:
                item.paymentStatus === 'Pending' ? '#DDDDDD' : '#C1EFB9',
            },
          ]}
        >
          <Text style={styles.statLabel}># ORDERS</Text>
          <Text style={styles.statValue}>{item.totalOrders}</Text>
        </View>
        <View
          style={[
            styles.statBox,
            {
              borderColor:
                item.paymentStatus === 'Pending' ? '#DDDDDD' : '#C1EFB9',
            },
          ]}
        >
          <Text style={styles.statLabel}>AMOUNT</Text>
          <Text style={styles.statValue}>AED {item.totalAmount}</Text>
        </View>
        <View
          style={[
            styles.statBox,
            {
              borderColor:
                item.paymentStatus === 'Pending' ? '#DDDDDD' : '#C1EFB9',
            },
          ]}
        >
          <Text style={styles.statLabel}>DUE DATE</Text>
          <Text style={styles.statValue}>
            {formatDateWithSuffix(item.paymentDate)}
          </Text>
        </View>
      </View>

      <View style={styles.statusRow}>
        <Text style={styles.statusLabel}>Payment Status: </Text>
        <Text
          style={[
            styles.statusValue,
            { color: item.paymentStatus === 'Pending' ? '#FD7F00' : '#109D7D' },
          ]}
        >
          {item.paymentStatus}
        </Text>
      </View>
    </Pressable>
  );

  return (
    <MainLayout
      onMenuPress={() => console.log('Menu')}
      onNotificationPress={() => console.log('Notification')}
      title={'Ledger'}
    >
      <View style={styles.mainContainer}>
        <View style={{ padding: '3%', paddingTop: 0 }}>{renderHeader()}</View>
        <FlatList
          scrollEnabled={ledgerData?.legnth > 0 ? true : false}
          data={ledgerData}
          keyExtractor={(item, index) => index.toString()}
          // ListHeaderComponent={renderHeader}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          onEndReachedThreshold={0.4}
          contentContainerStyle={[
            styles.listPadding,
            !ledgerData?.length && { flexGrow: 1 },
          ]}
          onEndReached={() => {
            if (onScrollLoader) return;
            if (pageNumberRef.current >= totalPages) return;

            handleScrollEndDrag();
          }}
          ListEmptyComponent={() => (
            <View style={{ flex: 1 }}>
              {loader ? (
                <OfferItemSkeleton />
              ) : (
                <View
                  style={{
                    flex: 1,
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  <Text
                    style={{
                      color: '#264941',
                      fontFamily: FONTS.tenonMediumFont,
                      fontSize: fontPixel(16),
                      textAlign: 'center',
                    }}
                  >
                    {noDataMessage}
                  </Text>
                </View>
              )}
            </View>
          )}
        />
      </View>
      <Modal
        transparent
        visible={showDateModal}
        animationType="slide"
        onRequestClose={() => setShowDateModal(false)}
      >
        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            backgroundColor: '#000000aa',
          }}
        >
          <View
            style={{
              width: '80%',
              alignSelf: 'center',
              backgroundColor: '#fff',
            }}
          >
            <Pressable
              style={{
                alignSelf: 'flex-end',
                width: 50,
                height: 50,
                alignItems: 'center',
                justifyContent: 'center',
              }}
              onPress={() => setShowDateModal(false)}
            >
              <Image
                source={Icons.CrossIcon}
                resizeMode="contain"
                style={{ height: heightPixel(20), width: widthPixel(20) }}
              />
            </Pressable>
            <Calendar
              markedDates={getMarkedDates()}
              onDayPress={onDayPress}
              maxDate={new Date().toISOString().split('T')[0]}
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
  listPadding: {
    paddingHorizontal: widthPixel(15),
    paddingBottom: heightPixel(30),
  },
  headerContainer: {
    marginTop: 8,
  },
  dateSelectorRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  dateInputContainer: {
    width: '48%',
  },
  dateLabelText: {
    fontFamily: FONTS.tenonRegularFont,
    fontSize: fontPixel(16),
    color: '#666666',
    marginBottom: 5,
  },
  dateInput: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 10,
    height: heightPixel(45),
    backgroundColor: '#FFF',
  },
  dateValue: {
    fontFamily: FONTS.tenonMediumFont,
    fontSize: fontPixel(18),
    color: '#23302A',
  },
  calendarIcon: {
    width: 20,
    height: 20,
    resizeMode: 'contain',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: heightPixel(10),
  },
  summaryBox: {
    backgroundColor: '#264941',
    width: '48%',
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center',
  },
  summaryLabel: {
    color: '#F2FDF0',
    fontFamily: FONTS.tenonMediumFont,
    fontSize: fontPixel(12),
  },
  summaryValue: {
    color: '#FFF',
    fontFamily: FONTS.tenonBoldFont,
    fontSize: fontPixel(16),
    marginTop: 1,
  },
  cardContainer: {
    backgroundColor: '#FFF',
    marginBottom: 8,
    borderRadius: 20,
    borderTopLeftRadius: 0,
    padding: 5,
    paddingLeft: 10,
    paddingBottom: 8,
    marginTop: 2,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    // Shadow for iOS
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  periodText: {
    fontFamily: FONTS.tenonMediumFont,
    fontSize: fontPixel(18),
    color: '#2E2E2E',
  },
  arrowIcon: {
    width: widthPixel(8),
    height: heightPixel(12),
    resizeMode: 'contain',
    transform: [{ rotate: '180deg' }],
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  statBox: {
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    paddingVertical: 5,
    paddingHorizontal: widthPixel(22),
    // width: '31%',
    width: 'auto',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D5D5D5',
  },
  statLabel: {
    fontFamily: FONTS.tenonRegularFont,
    fontSize: fontPixel(12),
    color: '#9CA3AF',
    marginBottom: 0,
  },
  statValue: {
    fontFamily: FONTS.tenonBoldFont,
    fontSize: fontPixel(14),
    color: '#1F2937',
  },
  statusRow: {
    flexDirection: 'row',
    borderTopWidth: 0,
    borderTopColor: '#F3F4F6',
    paddingTop: 0,
    marginBottom: 1,
  },
  statusLabel: {
    fontFamily: FONTS.tenonMediumFont,
    fontSize: fontPixel(14),
    color: '#23302A',
  },
  statusValue: {
    fontFamily: FONTS.tenonMediumFont,
    fontSize: fontPixel(14),
  },
});

export default Ledger;
