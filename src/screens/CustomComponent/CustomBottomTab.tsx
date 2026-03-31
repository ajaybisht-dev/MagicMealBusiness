import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  Pressable,
  ImageSourcePropType,
  Animated,
  Dimensions,
  Platform,
} from "react-native";
import { NavigationHelpers } from "@react-navigation/native";
import {
  BottomTabBarProps,
  BottomTabNavigationEventMap,
} from "@react-navigation/bottom-tabs";
import { Icons } from "../../theme/AssetsUrl";
import { FONTS } from "../../theme/FontsLink";
import { fontPixel, heightPixel, widthPixel } from "../../utils/responsive";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const CURVE_SIZE = 14;
const ACTIVE_COLOR = "#264941";
const INACTIVE_COLOR = "#fff";
const BAR_BG = "#264941";
const NOTCH_BG = "#F6F6F6";

interface CustomTabComponentProps extends BottomTabBarProps {
  navigation: NavigationHelpers<
    Record<string, object | undefined>,
    BottomTabNavigationEventMap
  >;
}

const CustomBottomTabComponent: React.FC<CustomTabComponentProps> = ({
  state,
  descriptors,
  navigation,
}) => {
  const totalTabs = state.routes.length;
  const tabWidth = SCREEN_WIDTH / totalTabs;

  const translateX = useRef(new Animated.Value(state.index * tabWidth)).current;

  useEffect(() => {
    Animated.spring(translateX, {
      toValue: state.index * tabWidth,
      useNativeDriver: true,
      bounciness: 4,
      speed: 10,
    }).start();
  }, [state.index, tabWidth]);

  const handleTabBarIcon = (routeName: string): ImageSourcePropType => {
    switch (routeName) {
      case "HOME":
        return Icons.HomeIcon;
      case "ORDERS":
        return Icons.OrdersIcon;
      case "LEDGER":
        return Icons.LedgerIcon;
      case "ACCOUNT":
        return Icons.ProfileIcon;
      default:
        return Icons.DummyImageIcon;
    }
  };

  return (
    <View style={styles.floatingWrapper}>
      <View style={styles.container}>
        <Animated.View
          pointerEvents="none"
          style={[
            styles.activeIndicatorContainer,
            {
              width: tabWidth,
              transform: [{ translateX }],
              zIndex: 1,
              elevation: 1,
            },
          ]}
        >
          <View style={styles.indicatorWrapper}>
            <View style={[styles.curveCorner, { left: -CURVE_SIZE }]}>
              <View style={styles.curveMaskRight} />
            </View>
            <View style={styles.whiteBucket} />
            <View style={[styles.curveCorner, { right: -CURVE_SIZE }]}>
              <View style={styles.curveMaskLeft} />
            </View>
          </View>
        </Animated.View>
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const { options } = descriptors[route.key];

          const onPress = () => {
            const event = navigation.emit({
              type: "tabPress",
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name as never);
            }
          };

          return (
            <Pressable key={route.key} onPress={onPress} style={styles.tab}>
              <View style={styles.content}>
                <Image
                  source={handleTabBarIcon(route.name)}
                  style={[
                    styles.icon,
                    { tintColor: isFocused ? ACTIVE_COLOR : INACTIVE_COLOR },
                  ]}
                  resizeMode="contain"
                />
                <Text
                  style={[
                    styles.label,
                    {
                      opacity: isFocused ? 1 : 0.6,
                      color: isFocused ? ACTIVE_COLOR : INACTIVE_COLOR,
                    },
                  ]}
                >
                  {options.tabBarLabel !== undefined
                    ? (options.tabBarLabel as string).toUpperCase()
                    : route.name.toUpperCase()}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  floatingWrapper: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    backgroundColor: "transparent",
  },
  container: {
    flexDirection: "row",
    backgroundColor: "#264941",
    width: "100%",
    overflow: Platform.OS === "ios" ? "visible" : "hidden",
    paddingBottom : 10
  },
  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
  content: {
    alignItems: "center",
    justifyContent: "center",
    height: heightPixel(75),
    width: "100%",
    zIndex: 1,
    backgroundColor: "transparent",
  },
  activeIndicatorContainer: {
    position: "absolute",
    top: 0,
    height: heightPixel(75),
    alignItems: "center",
  },
  indicatorWrapper: {
    width: "60%",
    height: "100%",
  },
  whiteBucket: {
    flex: 1,
    backgroundColor: NOTCH_BG,
    borderBottomLeftRadius: 50,
    borderBottomRightRadius: 50,
  },
  curveCorner: {
    position: "absolute",
    top: 0,
    width: CURVE_SIZE,
    height: CURVE_SIZE,
    backgroundColor: NOTCH_BG,
  },
  curveMaskLeft: {
    flex: 1,
    backgroundColor: BAR_BG,
    borderTopLeftRadius: CURVE_SIZE,
  },
  curveMaskRight: {
    flex: 1,
    backgroundColor: BAR_BG,
    borderTopRightRadius: CURVE_SIZE,
  },
  icon: {
    height: heightPixel(22),
    width: widthPixel(22),
    marginBottom: 5,
  },
  label: {
    fontSize: fontPixel(10),
    fontFamily: FONTS.tenonMediumFont,
  },
});

export default CustomBottomTabComponent;
