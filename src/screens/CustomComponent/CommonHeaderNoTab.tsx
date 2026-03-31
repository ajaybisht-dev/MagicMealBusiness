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

const CommonHeaderNoTab: React.FC<Props> = ({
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
        <Pressable onPress={onPress} style={styles.menuButton}>
          <Image
            source={Icons.BackIcon}
            style={styles.menuIcon}
            resizeMode="contain"
          />
        </Pressable>
        <Text
          style={{
            color: '#fff',
            fontFamily: FONTS.tenonBoldFont,
            fontSize: fontPixel(20),
          }}
        >
          {title}
        </Text>
      </View>
      {/* {title != 'Orders Details' && !title?.includes("to") &&(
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

export default CommonHeaderNoTab;

const styles = StyleSheet.create({
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuButton: {
    marginRight: 5,
    height: heightPixel(30),
    width: widthPixel(30),
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuIcon: {
    width: widthPixel(15),
    height: heightPixel(15),
  },
  notificationIcon: {
    width: widthPixel(32),
    height: heightPixel(32),
  },
});
