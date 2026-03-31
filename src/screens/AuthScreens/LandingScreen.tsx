import React from "react";
import {
    View,
    Text,
    StyleSheet,
    Image,
    Dimensions,
    ImageBackground,
    Pressable,
    Platform,
    ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Icons, Images } from "../../theme/AssetsUrl";
import { DefaultStyle } from "../../theme/styles/DefaultStyle";
import { fontPixel, heightPixel, widthPixel } from "../../utils/responsive";
import { FONTS } from "../../theme/FontsLink";
import LinearGradient from "react-native-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { AuthStackParamList } from "../../types/AuthTypes";

const { width: windowWidth } = Dimensions.get("window");

type LandingScreenNavigationProp = NativeStackNavigationProp<
    AuthStackParamList,
    "LandingScreen"
>;

const PRIMARY_COLOR = "#264941";
const BUTTON_COLOR = "#1F4A43";
const LINK_COLOR = "#E5FB59";
const SKEW_ANGLE = '-6deg';
const SKEW_ANGLEINNER = '1deg';
const ANGLED_MARGIN_TOP = -30;

const landingData = ["Reach thousands of customers", "Reduce food waste together", "65% revenue retention", "No upfront costs", "Easy-to-use platform", "Real-time order management"]

const LandingScreen: React.FC = () => {

    const navigation = useNavigation<LandingScreenNavigationProp>();
    return (
        <View style={styles.container}>
            <View style={{ height: heightPixel(200), width: widthPixel(200), position: "absolute", bottom: -40, right: -40, opacity: 0.3, zIndex: 0 }}>
                <Image source={Images.BottomCircle} style={DefaultStyle.imageSize} resizeMode="contain" />
            </View>
            <ImageBackground source={Images.LogoBg} style={{ height: heightPixel(260), width: widthPixel(260), justifyContent: "center", alignItems: "center", marginTop: Platform.OS == "android" ? 0 : 0, alignSelf: "center" }} resizeMode="contain" tintColor={"#23302A"}>
                <View style={styles.logoContainer}>
                    <Image source={Images.AppLogo} style={DefaultStyle.imageSize} resizeMode="contain" />
                </View>
            </ImageBackground>

            <View style={[styles.skewWrapper, { transform: [{ skewY: SKEW_ANGLE }] }]}>
                <LinearGradient colors={['#FFFFFF', '#F0F0F0']} style={styles.whiteSection}>

                    <View style={[styles.innerContentContainer, { transform: [{ skewY: `-${SKEW_ANGLE}` }] }]}>

                        <View style={{ marginTop: 30, transform: [{ skewY: `${"4deg"}` }], marginBottom: Platform.OS == "android" ? 40 : 50 }}>
                            <View style={styles.contentPadding}>
                                <Text style={styles.title}>Partner with Magic Meal</Text>
                                <View style={styles.list}>
                                    {
                                        landingData?.map((item, index) => {
                                            return (
                                                <View key={index} style={{ display: "flex", flexDirection: "row", alignItems: "center", marginBottom: 10 }}>
                                                    <Image source={Icons.TickIcon} style={{ height: heightPixel(14), width: widthPixel(14) }} resizeMode="contain" />
                                                    <Text style={styles.item}>{item}</Text>
                                                </View>
                                            )
                                        })
                                    }
                                </View>
                            </View>

                            <Pressable
                                style={styles.button}
                                onPress={() => navigation.navigate("RegistrationScreen")}
                            >
                                <Text style={styles.buttonText}>Get Started</Text>
                            </Pressable>
                        </View>
                    </View>
                </LinearGradient>
            </View>
            <View style={styles.bottomSection}>
                <View style={styles.loginContainer}>
                    <Text style={styles.loginText}>
                        Already a partner?
                    </Text>
                    <Pressable onPress={() => navigation.replace("LoginScreen")}>
                        <Text style={styles.loginLink}> Login</Text>
                    </Pressable>
                </View>
            </View>
        </View>
    );
};

export default LandingScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: PRIMARY_COLOR,
    },
    bgImage: {
        height: heightPixel(240),
        width: widthPixel(240),
        justifyContent: "center",
        alignItems: "center",
        marginTop: Platform.OS == "android" ? 0 : -30
    },
    logoContainer: {
        width: heightPixel(160),
        height: widthPixel(160),
    },
    topSection: {
        justifyContent: "center",
        alignItems: "center",
    },

    skewWrapper: {
        marginTop: ANGLED_MARGIN_TOP,
        width: windowWidth * 1.5,
        marginLeft: -(windowWidth * 0.25),
        zIndex: 1,
        backgroundColor: "#242F2A"
    },
    whiteSection: {
        width: '100%',
        paddingBottom: Platform.OS == "android" ? 5 : 0,
        paddingTop: Platform.OS == "android" ? 5 : 0,
        marginBottom: Platform.OS == "android" ? 5 : 0,
        marginTop: Platform.OS == "android" ? 5 : 0,
        transform: [{ skewY: `${SKEW_ANGLEINNER}` }]
    },
    innerContentContainer: {
        width: windowWidth,
        marginLeft: windowWidth * 0.25,
    },
    contentPadding: {
        paddingHorizontal: 35,
        alignItems: "flex-start",
    },

    title: {
        fontSize: fontPixel(24),
        fontFamily: FONTS.tenonBoldFont,
        color: PRIMARY_COLOR,
        marginBottom: 16,
    },

    list: {
        marginBottom: 28,
    },

    item: {
        fontSize: fontPixel(18),
        fontFamily: FONTS.tenonMediumFont,
        color: PRIMARY_COLOR,
        marginLeft: 5
    },

    button: {
        backgroundColor: BUTTON_COLOR,
        borderRadius: 30,
        paddingVertical: 14,
        alignItems: "center",
        width: windowWidth * 0.8,
        alignSelf: "center",
    },
    buttonText: {
        color: "#FFFFFF",
        fontSize: fontPixel(24),
        fontFamily: FONTS.tenonBoldFont
    },

    bottomSection: {
        flex: 1,
        alignItems: "center",
        paddingVertical: 15,
        marginTop: 25
    },
    loginContainer: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: Platform.OS === 'ios' ? 0 : 20,
    },
    loginText: {
        color: "#FFFFFF",
        fontSize: fontPixel(18),
        fontFamily: FONTS.tenonMediumFont
    },
    loginLink: {
        color: LINK_COLOR,
        fontSize: fontPixel(18),
        fontFamily: FONTS.tenonMediumFont,
        textDecorationLine: "underline"
    },
});