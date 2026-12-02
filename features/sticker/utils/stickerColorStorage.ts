import AsyncStorage from "@react-native-async-storage/async-storage";
import { GameType } from "./stickerStorage";

const STICKER_COLORS_KEY = "@sticker_custom_colors_v1";

export type StickerColorMap = Partial<Record<GameType, Record<string, string>>>;

export async function getAllStickerColors(): Promise<StickerColorMap> {
  try {
    const raw = await AsyncStorage.getItem(STICKER_COLORS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    console.error("스티커 커스텀 색상 로딩 실패", e);
    return {};
  }
}

export async function getStickerColor(
  gameType: GameType,
  stickerId: string,
): Promise<string | undefined> {
  const map = await getAllStickerColors();
  return map[gameType]?.[stickerId];
}

export async function saveStickerColor(
  gameType: GameType,
  stickerId: string,
  colorHex?: string,
): Promise<void> {
  try {
    const map = await getAllStickerColors();
    const tabColors = { ...(map[gameType] ?? {}) };

    if (colorHex) {
      tabColors[stickerId] = colorHex;
    } else {
      delete tabColors[stickerId];
    }

    const nextMap: StickerColorMap = {
      ...map,
      [gameType]: tabColors,
    };

    await AsyncStorage.setItem(STICKER_COLORS_KEY, JSON.stringify(nextMap));
  } catch (e) {
    console.error("스티커 커스텀 색상 저장 실패", e);
  }
}
