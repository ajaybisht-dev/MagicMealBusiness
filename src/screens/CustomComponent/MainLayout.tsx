import React, { ReactNode } from "react";
import { View, StyleSheet, Image, ImageBackground } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { Images } from "../../theme/AssetsUrl";
import { DefaultStyle } from "../../theme/styles/DefaultStyle";
import { heightPixel, widthPixel } from "../../utils/responsive";
import CommonHeader from "../CustomComponent/CommonHeader";

interface MainLayoutProps {
  children: ReactNode;
  title?: string;
  onMenuPress?: () => void;
  onNotificationPress?: () => void;
}

const MainLayout: React.FC<MainLayoutProps> = ({
  children,
  onMenuPress,
  onNotificationPress,
  title,
}) => {
  return (
    <View style={{ flex: 1 }}>
      <LinearGradient colors={["#264941", "#264941"]} style={styles.container}>
        {/* Header */}
        <View style={styles.headerWrapper}>
          <CommonHeader
            onPress={onMenuPress}
            navigateToNotificationList={onNotificationPress}
            title={title}
          />
        </View>

        {/* Background Logo */}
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

        {/* Screen Content */}
        <View style={styles.contentContainer}>{children}</View>
      </LinearGradient>
    </View>
  );
};

export default MainLayout;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  headerWrapper: {
    paddingLeft: 15,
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
