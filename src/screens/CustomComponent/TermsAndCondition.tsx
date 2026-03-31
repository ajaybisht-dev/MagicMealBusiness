import React from "react";
import { View, StyleSheet, Platform, Pressable, Image, Text } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { WebView } from "react-native-webview";
import { fontPixel, heightPixel, widthPixel } from "../../utils/responsive";
import { FONTS } from "../../theme/FontsLink";
import { useNavigation } from "@react-navigation/native";
import { Icons } from "../../theme/AssetsUrl";
import { termsndconditionHtml } from "../../utils/htmlFiles/termsHtml";

const TermsAndCondition: React.FC = () => {

  const navigation = useNavigation();

  return (
    <View style={styles.container}>
      <LinearGradient colors={["#1f2937", "#264941"]} style={{ flex: 1 }}>
        <View style={styles.headerNav}>
          <Pressable style={styles.header} onPress={() => navigation.goBack()}>
            <Image
              source={Icons.BackIcon}
              resizeMode="contain"
              style={{
                height: heightPixel(14),
                width: widthPixel(14),
                marginRight: 10,
              }}
            />
            <Text style={styles.headerTitle}>Back</Text>
          </Pressable>
        </View>
        <WebView
          source={{ html: termsndconditionHtml }}
          originWhitelist={["*"]}
          javaScriptEnabled
          startInLoadingState
        />
      </LinearGradient>
    </View>
  );
};

export default TermsAndCondition;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  headerNav: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 20,
    marginBottom: 15,
    paddingLeft: 15,
    paddingRight: 15,
  },
  headerTitle: {
    color: "#fff",
    fontSize: fontPixel(16),
    fontFamily: FONTS.tenonBoldFont,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
  },
});