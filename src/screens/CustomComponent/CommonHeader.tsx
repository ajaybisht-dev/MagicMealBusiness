import React from 'react';
import { View, StyleSheet, Pressable, Image, Text } from 'react-native';
import { Icons } from '../../theme/AssetsUrl';
import { fontPixel, heightPixel, widthPixel } from '../../utils/responsive';
import { FONTS } from '../../theme/FontsLink';

interface Props {
  title?: string;
  onPress?: () => void;
  navigateToNotificationList?: () => void;
}

const CommonHeader: React.FC<Props> = ({
  title,
  onPress,
  navigateToNotificationList,
}) => {
  return (
    <View
      style={[
        styles.headerContainer,
        { justifyContent: 'space-between', marginTop: 10 },
      ]}
    >
      <View style={styles.headerContainer}>
        {/* <Pressable onPress={onPress} style={styles.menuButton}>
          <Image
            source={Icons.MenuIcon}
            style={styles.menuIcon}
            resizeMode="contain"
          />
        </Pressable> */}
        <Text
          style={{
            color: '#fff',
            fontFamily: FONTS.tenonBoldFont,
            fontSize: fontPixel(20),
          }}
        >
          {title
            ? title.length > 25
              ? title.slice(0, 25) + '...'
              : title
            : ''}
        </Text>
      </View>
      {/* {title != 'My Account' && (
        <Pressable
          onPress={navigateToNotificationList}
          style={styles.menuButton}
        >
          <Image
            source={Icons.NotificationIcon}
            style={styles.notificationIcon}
            resizeMode="contain"
          />
        </Pressable>
      )} */}
    </View>
  );
};

export default CommonHeader;

const styles = StyleSheet.create({
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuButton: {
    marginRight: 12,
  },
  menuIcon: {
    width: widthPixel(22),
    height: heightPixel(22),
  },
  notificationIcon: {
    width: widthPixel(32),
    height: heightPixel(32),
  },
});
