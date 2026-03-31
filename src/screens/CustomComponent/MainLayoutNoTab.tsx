import React, { ReactNode } from "react";
import { View, StyleSheet, Image, ImageBackground } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { Images } from "../../theme/AssetsUrl";
import { DefaultStyle } from "../../theme/styles/DefaultStyle";
import { heightPixel, widthPixel } from "../../utils/responsive";
import CommonHeader from "./CommonHeader";
import CommonHeaderNoTab from "./CommonHeaderNoTab";

interface MainLayoutProps {
  children: ReactNode;
  title?: string;
  onBackPress?: () => void;
  onNotificationPress?: () => void;
}

const MainLayoutNoTab: React.FC<MainLayoutProps> = ({
  children,
  onBackPress,
  onNotificationPress,
  title,
}) => {
  return (
    <View style={{ flex: 1 }}>
      <LinearGradient colors={["#264941", "#264941"]} style={styles.container}>
        <View style={styles.headerWrapper}>
          <CommonHeaderNoTab
            onPress={onBackPress}
            navigateToNotificationList={onNotificationPress}
            title={title}
          />
        </View>
        <ImageBackground
          source={Images.LogoBg}
          style={styles.imageBg}
          resizeMode="contain"
          tintColor="#23302A"
        >
          <View style={styles.logoContainer}>
            <Image
              source={Images.AppLogo}
              style={DefaultStyle.imageSize}
              resizeMode="contain"
            />
          </View>
        </ImageBackground>
        <View style={styles.contentContainer}>{children}</View>
      </LinearGradient>
    </View>
  );
};

export default MainLayoutNoTab;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  headerWrapper: {
    paddingLeft: 10,
    paddingRight: 10,
    paddingTop: 10,
    paddingBottom: 15,
    zIndex: 10,
  },
  imageBg: {
    height: heightPixel(400),
    width: widthPixel(400),
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    position: "absolute",
  },
  logoContainer: {
    width: widthPixel(280),
    height: heightPixel(280),
  },
  contentContainer: {
    flex: 1,
    backgroundColor: "#F6F6F6",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    zIndex: 5,
  },
});
