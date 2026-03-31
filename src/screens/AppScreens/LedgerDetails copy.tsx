import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  FlatList, // Changed from ScrollView
  StyleSheet,
  Image,
  Platform,
  UIManager,
  Pressable,
  Animated, // For height animation
  ActivityIndicator, // For pagination loader
} from 'react-native';
import MainLayoutNoTab from '../CustomComponent/MainLayoutNoTab';
import { useNavigation } from '@react-navigation/native';
import { Icons } from '../../theme/AssetsUrl';
import { fontPixel, heightPixel, widthPixel } from '../../utils/responsive';
import { FONTS } from '../../theme/FontsLink';
import { useSelector } from 'react-redux';
import { RootState } from '../../store/rootReducer';
import { getSpSettleOrderSummary } from '../../../helpers/Services/settlement';

if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const dataArray = [
  { date: '01st October 2025', count: 3 },
  { date: '02nd October 2025', count: 3 },
  { date: '03rd October 2025', count: 6 },
  { date: '04th October 2025', count: 8 },
  { date: '05th October 2025', count: 10 },
];

/**
 * Sub-component for Accordion to handle Animated API logic
 */
const AccordionItem = ({ item, isExpanded, onToggle, handleOrderDate, renderOrderCard, styles, isLast }: any) => {
  const animatedValue = useRef(new Animated.Value(isExpanded ? 1 : 0)).current;
  const [contentHeight, setContentHeight] = useState(0);

  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: isExpanded ? 1 : 0,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [isExpanded]);

  const bodyHeight = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0, contentHeight],
  });

  const iconRotation = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['270deg', '90deg'],
  });

  return (
    <View style={[styles.accordionSection, { borderBottomWidth: isLast ? 0 : 1 }]}>
      <Pressable style={styles.accordionHeader} onPress={onToggle}>
        <Text style={styles.dateLabel}>{handleOrderDate(item.orderDate)}</Text>
        <View style={styles.divider} />
        <Text style={styles.orderCount}>{item.itemCount} Orders</Text>
        <View style={styles.divider} />
        <Animated.Image
          source={Icons.BackIcon}
          style={[styles.chevron, { transform: [{ rotate: iconRotation }], marginRight: 10 }]}
          tintColor="#264941"
        />
      </Pressable>

      <Animated.View style={{ height: bodyHeight, overflow: 'hidden' }}>
        <View
          style={{ position: 'absolute', width: '100%' }}
          onLayout={(e) => setContentHeight(e.nativeEvent.layout.height)}
        >
          <View style={styles.expandedContent}>
            {renderOrderCard(item?.referenceNumber || 'MM878110123', item?.itemCount, item?.orderAmount)}
          </View>
        </View>
      </Animated.View>
    </View>
  );
};

const LedgerDetails: React.FC = ({ route }: any) => {
  const {
    settlementBatchId,
    period,
    totalOrders,
    totalAmount,
    paymentStatus,
    paymentDate,
  } = route.params;

  const navigation = useNavigation();

  const loginDataStatus = useSelector(
    (state: RootState) => state?.loginSlice?.loginData as any,
  );

  const [expandedDate, setExpandedDate] = useState<string | null>(
    '01st October 2025',
  );

  const [ledgerDetails, setLedgerDetails] = useState<any>([]);
  const [transactionId, setTransactionId] = useState<any>(null);

  // Pagination States
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMoreData, setHasMoreData] = useState(true);
  const pageNumberRef = useRef(1);

  useEffect(() => {
    getSpSettleOrderSummaryFunction(1);
  }, []);

  const getSpSettleOrderSummaryFunction = async (page: number) => {
    if (page > 1) setLoadingMore(true);
    
    let payload = {
      //   serviceProviderId: loginDataStatus?.serviceProviderId,
      serviceProviderId: '8EA0F235-7DB9-4735-183A-08DE160592A3',
      settlementBatchId: settlementBatchId,
      pageNumber: page,
      pageSize: 10,
    };

    await getSpSettleOrderSummary(payload).then(response => {
      if (response?.succeeded) {
        const newData = response?.data || [];
        if (page === 1) {
          setTransactionId(newData[0]?.referenceNumber);
          setLedgerDetails(newData);
        } else {
          setLedgerDetails((prev: any) => [...prev, ...newData]);
        }
        
        // Stop pagination if less than pageSize returned
        if (newData.length < 10) {
          setHasMoreData(false);
        }
      }
    }).finally(() => {
      setLoadingMore(false);
    });
  };

  const handleLoadMore = () => {
    if (!loadingMore && hasMoreData) {
      pageNumberRef.current += 1;
      getSpSettleOrderSummaryFunction(pageNumberRef.current);
    }
  };

  const handlePaymentDate = (dateString: any) => {
    const date = new Date(dateString);

    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();

    return `${day}/${month}/${year}`;
  };

  const handleOrderDate = (dateString: any) => {
    const date = new Date(dateString);
    const day = date.getDate();
    const year = date.getFullYear();
    const month = date.toLocaleString('en-GB', { month: 'long' });

    const getOrdinal = (n: any) => {
      if (n > 3 && n < 21) return 'th';
      switch (n % 10) {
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

    const paddedDay = day.toString().padStart(2, '0');
    const suffix = getOrdinal(day);

    return `${paddedDay}${suffix} ${month} ${year}`;
  };

  // Keep toggleExpand for logic
  const toggleExpand = (date: string) => {
    // LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut); // Replaced by Animated API
    setExpandedDate(expandedDate === date ? null : date);
  };

  const renderOrderCard = (orderNo: string, items: number, amount: string) => (
    <Pressable
      style={styles.orderCard}
      onPress={() => navigation.navigate('OrderDetails' as never)}
    >
      <View style={styles.orderInfo}>
        <Text style={styles.orderNoText}>Order #: {orderNo}</Text>
        <View style={styles.orderSubInfo}>
          <Text style={styles.itemText}>Item: {items}</Text>
          <Text style={styles.amountText}>Amount: AED {amount}</Text>
        </View>
      </View>
      <View
        style={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}
      >
        <Image
          source={Icons.BackIcon}
          style={styles.chevronRight}
          tintColor="#264941"
        />
        <Image
          source={Icons.BackIcon}
          style={styles.chevronRight}
          tintColor="#264941"
        />
      </View>
    </Pressable>
  );

  return (
    <MainLayoutNoTab
      onBackPress={() => navigation.goBack()}
      onNotificationPress={() => console.log('Notification')}
      title={period}
    >
      {/* FIXED HEADER SECTION */}
      <View style={styles.fixedHeaderWrapper}>
        <View style={styles.headerRow}>
          <Text style={styles.transactionId}>Transaction #{transactionId}</Text>
        </View>

        <View style={styles.statusDateRow}>
          <Text style={styles.statusLabel}>
            Payment Status:{' '}
            <Text style={styles.statusValue}>{paymentStatus}</Text>
          </Text>
          <Text style={styles.dateText}>
            Dated: {handlePaymentDate(paymentDate)}
          </Text>
        </View>

        <View style={styles.summaryContainer}>
          <View style={[styles.summaryBox, { width: '30%' }]}>
            <Text style={styles.summaryLabel}># ORDERS</Text>
            <Text style={styles.summaryValueBig}>{totalOrders}</Text>
          </View>
          <View style={[styles.summaryBox, { width: '68%' }]}>
            <Text style={styles.summaryLabel}>AMOUNT PAID</Text>
            <Text style={styles.summaryValueBig}>AED {totalAmount}</Text>
          </View>
        </View>
      </View>

      {/* FLATLIST SECTION */}
      <FlatList
        data={ledgerDetails}
        keyExtractor={(item, index) => `${item.orderDate}-${index}`}
        renderItem={({ item, index }) => (
          <AccordionItem
            item={item}
            isExpanded={expandedDate === item.orderDate}
            onToggle={() => toggleExpand(item.orderDate)}
            handleOrderDate={handleOrderDate}
            renderOrderCard={renderOrderCard}
            styles={styles}
            isLast={index === ledgerDetails?.length - 1}
          />
        )}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={() => (
          loadingMore ? (
            <ActivityIndicator size="small" color="#264941" style={{ marginVertical: 20 }} />
          ) : (
            <View style={{ height: heightPixel(100) }} />
          )
        )}
        style={styles.listContainer}
        contentContainerStyle={styles.flatListContent}
        showsVerticalScrollIndicator={false}
      />
    </MainLayoutNoTab>
  );
};

const styles = StyleSheet.create({
  fixedHeaderWrapper: {
    paddingHorizontal: widthPixel(10),
    paddingTop: heightPixel(10),
    paddingBottom: heightPixel(15),
    backgroundColor: '#F6F6F6',
  },
  listContainer: {
    flex: 1,
    backgroundColor: '#F6F6F6',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  flatListContent: {
    paddingHorizontal: widthPixel(10),
    paddingTop: heightPixel(10),
    paddingBottom: heightPixel(40),
  },
  headerRow: {
    marginBottom: heightPixel(5),
  },
  transactionId: {
    fontSize: fontPixel(18),
    fontFamily: FONTS.tenonBoldFont,
    color: '#2E2E2E',
  },
  statusDateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: heightPixel(10),
  },
  statusLabel: {
    fontSize: fontPixel(14),
    fontFamily: FONTS.tenonMediumFont,
    color: '#23302A',
  },
  statusValue: {
    color: '#109D7D',
    fontFamily: FONTS.tenonBoldFont,
  },
  dateText: {
    fontSize: fontPixel(14),
    fontFamily: FONTS.tenonMediumFont,
    color: '#23302A',
  },
  summaryContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 0,
  },
  summaryBox: {
    // width: '48%',
    width: 'auto',
    backgroundColor: '#264941',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 5,
    paddingVertical: heightPixel(6),
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },
  summaryBoxDark: {
    backgroundColor: '#264941',
    borderColor: '#264941',
  },
  summaryLabel: {
    fontSize: fontPixel(12),
    fontFamily: FONTS.tenonMediumFont,
    color: '#F2FDF0',
    marginBottom: 0,
  },
  summaryValueBig: {
    fontSize: fontPixel(16),
    fontFamily: FONTS.tenonBoldFont,
    color: '#fff',
  },
  accordionSection: {
    marginBottom: 0,
    borderBottomWidth: 1,
    borderBottomColor: '#DDDDDD',
  },
  accordionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: heightPixel(12),
  },
  dateLabel: {
    fontSize: fontPixel(15),
    fontFamily: FONTS.tenonMediumFont,
    color: '#23302A',
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: '#707070',
    marginHorizontal: widthPixel(10),
  },
  orderCount: {
    fontSize: fontPixel(15),
    fontFamily: FONTS.tenonMediumFont,
    color: '#23302A',
  },
  chevron: {
    width: widthPixel(11),
    height: heightPixel(11),
    resizeMode: 'contain',
  },
  expandedContent: {
    marginTop: 0,
    paddingBottom: heightPixel(10),
  },
  orderCard: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    borderTopLeftRadius: 0,
    paddingHorizontal: 10,
    paddingVertical: 10,
    marginBottom: heightPixel(10),
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    elevation: 2,
  },
  orderInfo: {
    flex: 1,
  },
  orderNoText: {
    fontSize: fontPixel(18),
    fontFamily: FONTS.tenonMediumFont,
    color: '#2E2E2E',
    marginBottom: 3,
  },
  orderSubInfo: {
    flexDirection: 'row',
  },
  itemText: {
    fontSize: fontPixel(14),
    fontFamily: FONTS.tenonMediumFont,
    color: '#2E2E2E',
    width: widthPixel(80),
  },
  amountText: {
    fontSize: fontPixel(14),
    fontFamily: FONTS.tenonMediumFont,
    color: '#2E2E2E',
  },
  chevronRight: {
    width: widthPixel(7),
    height: heightPixel(11),
    resizeMode: 'contain',
    transform: [{ rotate: '180deg' }],
  },
});

export default LedgerDetails;