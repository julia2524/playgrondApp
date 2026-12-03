import React from "react";
import { View } from "react-native";
import {
  BannerAd as GoogleBannerAd,
  BannerAdSize,
  TestIds,
} from "react-native-google-mobile-ads";
import { ADMOB_BANNER_UNIT_ID } from "../config/admob";

export default function BannerAd() {
  // 💡 @env 대신 Expo 기본 환경 변수 접근 방식 사용
  // const adUnitId = __DEV__
  //   ? TestIds.BANNER
  //   : (process.env.EXPO_PUBLIC_ADMOB_BANNER_UNIT_ID ?? TestIds.BANNER);

  const adUnitId = __DEV__
    ? TestIds.BANNER
    : ADMOB_BANNER_UNIT_ID || TestIds.BANNER;

  return (
    <View
      style={{
        width: "100%",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <GoogleBannerAd
        unitId={adUnitId}
        size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
      />
    </View>
  );
}
