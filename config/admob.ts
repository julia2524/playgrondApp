import { Platform } from "react-native";

export const ADMOB_BANNER_UNIT_ID =
  Platform.OS === "ios"
    ? process.env.EXPO_PUBLIC_ADMOB_BANNER_UNIT_ID_IOS
    : process.env.EXPO_PUBLIC_ADMOB_BANNER_UNIT_ID_ANDROID;

export const ADMOB_REWARDED_UNIT_ID =
  Platform.OS === "ios"
    ? process.env.EXPO_PUBLIC_ADMOB_REWARDED_UNIT_ID_IOS
    : process.env.EXPO_PUBLIC_ADMOB_REWARDED_UNIT_ID_ANDROID;
