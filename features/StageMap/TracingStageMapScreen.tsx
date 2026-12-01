import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { ScrollView, View, useWindowDimensions } from "react-native";

import {
  useFocusEffect,
  useNavigation,
  useRoute,
} from "@react-navigation/native";

import type { RouteProp } from "@react-navigation/native";

import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { useSafeAreaInsets } from "react-native-safe-area-context";

import type {
  RootStackParamList,
  TracingGameType,
} from "../../navigation/types";

import MapTrail from "./components/MapTrail";
import StageNode from "./components/StageNode";

import AppHeader from "../../components/common/AppHeader";
import SettingButton from "../../components/common/SettingButton";

import GradientBackground from "../../design-system/backgrounds/GradientBackground";
import DecorativeBackground from "../../design-system/backgrounds/DecorativeBackground";

import {
  BannerAdContainer,
  Container,
  Content,
  StageMapHeaderCenter,
  StageMapTitle,
} from "./stageMapStyles";

import { STAGE_CONFIGS } from "./stageConfigs";
import BannerAd from "../../services/BannerAd";
import { triggerHaptic } from "../../utils/haptic";

import { TRACING_LINES } from "../tracing/paths/lineCatalog";
import { SHAPE_STAGES } from "../tracing/data/shapeStages";

import {
  createInitialTracingGameProgress,
  getCachedTracingGameProgress,
  loadTracingGameProgress,
} from "../tracing/storage/tracingProgressStorage";

import type {
  TracingGameProgress,
  TracingLevelProgress,
} from "../tracing/storage/tracingProgressStorage";
import i18n from "../../i18n";
import { useLanguage } from "../../context/LanguageContext";
import { OBJECT_STAGES } from "../tracing/data/objectStages";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

type ScreenRoute = RouteProp<RootStackParamList, "TracingStageMapScreen">;

const NODE_STEP_Y = 190;
const TOP_PADDING = 110;
const BOTTOM_PADDING = 130;
const NODE_RADIUS = 43;
const NODE_CONTAINER_WIDTH = 120;
const HORIZONTAL_SAFE_PADDING = 60;
const BANNER_AD_HEIGHT = 60;

const INITIAL_RENDER_RADIUS = 3;
const RENDER_REST_DELAY = 350;
const SCROLL_READY_FALLBACK = 500;

type StageItem = {
  level: number;
  name: string;
  xOffset: number;
};

export default function TracingStageMapScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<ScreenRoute>();

  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();

  const scrollRef = useRef<ScrollView>(null);
  const hasInitialScrollRef = useRef(false);
  useLanguage();

  // ==================================================
  // Game Type
  // ==================================================

  const gameType: TracingGameType = route.params?.gameType ?? "line";

  const isLineMode = gameType === "line";
  const isShapeMode = gameType === "shape";
  const isObjectMode = gameType === "object";

  // object는 콘텐츠 준비 전이므로 빈 목록으로 처리
  // const sourceStages = isLineMode
  //   ? TRACING_LINES
  //   : isShapeMode
  //     ? SHAPE_STAGES
  //     : [];

  const sourceStages = isLineMode
    ? TRACING_LINES
    : isShapeMode
      ? SHAPE_STAGES
      : isObjectMode
        ? OBJECT_STAGES
        : [];

  const totalStages = sourceStages.length;

  // ==================================================
  // Progress
  // ==================================================

  const getInitialProgress = useCallback(
    () =>
      getCachedTracingGameProgress(totalStages, gameType) ??
      createInitialTracingGameProgress(totalStages),
    [totalStages, gameType],
  );

  const [progress, setProgress] =
    useState<TracingGameProgress>(getInitialProgress);

  const [isLoading, setIsLoading] = useState(
    () => getCachedTracingGameProgress(totalStages, gameType) === null,
  );

  const [trackWidth, setTrackWidth] = useState(windowWidth);
  const [viewportHeight, setViewportHeight] = useState(0);

  const [isMapPositioned, setIsMapPositioned] = useState(false);
  const [renderAll, setRenderAll] = useState(false);

  const reloadProgress = useCallback(async () => {
    try {
      const savedProgress = await loadTracingGameProgress(
        totalStages,
        gameType,
      );

      setProgress(savedProgress);
    } catch (error) {
      console.warn(`${gameType} tracing progress load failed:`, error);

      setProgress(createInitialTracingGameProgress(totalStages));
    } finally {
      setIsLoading(false);
    }
  }, [gameType, totalStages]);

  useFocusEffect(
    useCallback(() => {
      void reloadProgress();
    }, [reloadProgress]),
  );

  // 게임 유형이 바뀌었을 때 이전 화면 상태를 사용하지 않도록 초기화
  useEffect(() => {
    hasInitialScrollRef.current = false;
    setIsMapPositioned(false);
    setIsLoading(getCachedTracingGameProgress(totalStages, gameType) === null);
    setProgress(getInitialProgress());
  }, [gameType, totalStages, getInitialProgress]);

  // ==================================================
  // Stage Items
  // ==================================================

  const availableStages = useMemo<StageItem[]>(
    () =>
      sourceStages.map((stage, index) => ({
        level: index + 1,
        name: stage.shortLabel,
        xOffset: STAGE_CONFIGS[index]?.xOffset ?? 0,
      })),
    [sourceStages],
  );

  const contentHeight =
    TOP_PADDING +
    BOTTOM_PADDING +
    Math.max(availableStages.length - 1, 0) * NODE_STEP_Y;

  // ==================================================
  // Stage Positions
  // ==================================================

  const positions = useMemo(
    () =>
      availableStages.map((stage, index) => {
        const y = contentHeight - BOTTOM_PADDING - index * NODE_STEP_Y;

        const usableHalfWidth = Math.max(
          trackWidth / 2 - HORIZONTAL_SAFE_PADDING,
          0,
        );

        const x = trackWidth / 2 + stage.xOffset * usableHalfWidth;

        return { x, y };
      }),
    [availableStages, contentHeight, trackWidth],
  );

  // ==================================================
  // Progress Map
  // ==================================================

  const levelMap = useMemo(() => {
    const map = new Map<number, TracingLevelProgress>();

    progress.levels.forEach((item) => {
      map.set(item.level, item);
    });

    return map;
  }, [progress]);

  const currentLevel = useMemo(
    () =>
      progress.levels.find((item) => item.unlocked && !item.completed)?.level ??
      totalStages,
    [progress, totalStages],
  );

  const currentIndex = useMemo(
    () => availableStages.findIndex((stage) => stage.level === currentLevel),
    [availableStages, currentLevel],
  );

  const focusIndex = currentIndex === -1 ? 0 : currentIndex;

  const trailPoints = useMemo(
    () =>
      availableStages.map((stage, index) => ({
        ...positions[index],
        completed: levelMap.get(stage.level)?.completed ?? false,
      })),
    [availableStages, positions, levelMap],
  );

  // ==================================================
  // Render Optimization
  // ==================================================

  useEffect(() => {
    const timer = setTimeout(() => setRenderAll(true), RENDER_REST_DELAY);

    return () => clearTimeout(timer);
  }, []);

  // ==================================================
  // Initial Scroll
  // ==================================================

  useEffect(() => {
    if (hasInitialScrollRef.current || viewportHeight === 0 || isLoading) {
      return;
    }

    const frame = requestAnimationFrame(() => {
      if (hasInitialScrollRef.current) {
        return;
      }

      if (currentIndex === -1) {
        scrollRef.current?.scrollToEnd({
          animated: false,
        });
      } else {
        const targetY = positions[currentIndex]?.y ?? 0;

        scrollRef.current?.scrollTo({
          y: Math.max(targetY - viewportHeight / 2, 0),
          animated: false,
        });
      }

      hasInitialScrollRef.current = true;
      setIsMapPositioned(true);
    });

    return () => cancelAnimationFrame(frame);
  }, [viewportHeight, isLoading, currentIndex, positions]);

  useEffect(() => {
    const timer = setTimeout(
      () => setIsMapPositioned(true),
      SCROLL_READY_FALLBACK,
    );

    return () => clearTimeout(timer);
  }, []);

  // ==================================================
  // Handlers
  // ==================================================

  const handleStagePress = (level: number) => {
    if (!(levelMap.get(level)?.unlocked ?? false)) {
      return;
    }

    triggerHaptic("light");

    navigation.navigate("TracingGameScreen", {
      stage: level,
      gameType,
    });
  };

  const handleBack = () => {
    triggerHaptic("light");
    navigation.goBack();
  };

  // ==================================================
  // UI
  // ==================================================

  const bottomSafeOffset = Math.max(insets.bottom, 4);

  const headerTitle = isShapeMode
    ? i18n.t("drawing_shape_title")
    : isLineMode
      ? i18n.t("drawing_line_title")
      : i18n.t("drawing_object_title");

  return (
    <Container>
      <GradientBackground />
      <DecorativeBackground />

      <AppHeader
        onBack={handleBack}
        center={
          <StageMapHeaderCenter>
            <StageMapTitle>{headerTitle}</StageMapTitle>
          </StageMapHeaderCenter>
        }
        right={
          <SettingButton
            onPress={() => {
              triggerHaptic("light");
              navigation.navigate("SettingScreen");
            }}
          />
        }
      />

      <Content
        onLayout={(event) => {
          const height = event.nativeEvent.layout.height;

          setViewportHeight((prev) =>
            Math.abs(prev - height) < 0.5 ? prev : height,
          );
        }}
      >
        <ScrollView
          ref={scrollRef}
          showsVerticalScrollIndicator={false}
          style={{
            opacity: isMapPositioned ? 1 : 0,
          }}
          pointerEvents={isMapPositioned ? "auto" : "none"}
          onLayout={(event) => {
            const width = event.nativeEvent.layout.width;

            setTrackWidth((prev) =>
              Math.abs(prev - width) < 0.5 ? prev : width,
            );
          }}
          contentContainerStyle={{
            minHeight: contentHeight,
            paddingBottom: BANNER_AD_HEIGHT + bottomSafeOffset + 16,
          }}
        >
          <View
            style={{
              height: contentHeight,
              direction: "ltr",
            }}
          >
            {trackWidth > 0 && availableStages.length > 0 && (
              <MapTrail
                width={trackWidth}
                height={contentHeight}
                points={trailPoints}
              />
            )}

            {availableStages.map((stage, index) => {
              if (
                !renderAll &&
                Math.abs(index - focusIndex) > INITIAL_RENDER_RADIUS
              ) {
                return null;
              }

              const position = positions[index];
              const item = levelMap.get(stage.level);

              return (
                <StageNode
                  key={`${gameType}-${stage.level}`}
                  // StageNode은 기존 분류 테마 타입을 사용
                  gameType={
                    isLineMode ? "color" : isShapeMode ? "shape" : "category"
                  }
                  level={stage.level}
                  name={stage.name}
                  unlocked={item?.unlocked ?? false}
                  completed={item?.completed ?? false}
                  stars={item?.stars ?? 0}
                  maxStars={item?.maxStars ?? 5}
                  isCurrent={stage.level === currentLevel}
                  onPress={() => handleStagePress(stage.level)}
                  style={{
                    left: position.x - NODE_CONTAINER_WIDTH / 2,
                    top: position.y - NODE_RADIUS,
                  }}
                />
              );
            })}
          </View>
        </ScrollView>

        <BannerAdContainer
          style={{
            height: BANNER_AD_HEIGHT + bottomSafeOffset,
            paddingBottom: bottomSafeOffset,
          }}
        >
          <BannerAd />
        </BannerAdContainer>
      </Content>
    </Container>
  );
}
