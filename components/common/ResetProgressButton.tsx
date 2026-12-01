// import React from "react";
// import styled from "styled-components/native";
// import { GAME_INFO } from "../../constants/GameInfo";
// import Ionicons from "@expo/vector-icons/Ionicons";
// import { PASTEL_BG } from "../../design-system/tokens/colors";
// import { AppText } from "../../utils/AppText";

// interface ResetButtonProps {
//   gameType: "color" | "shape" | "category";
//   onPress: () => void;
// }

// export default function ResetProgressButton({
//   gameType,
//   onPress,
// }: ResetButtonProps) {
//   const { iconName, title, description } = GAME_INFO[gameType];

//   return (
//     <ResetButtonContainer onPress={onPress} activeOpacity={0.8}>
//       <GameIconWrapper>
//         <Ionicons name={iconName as any} size={26} color={PASTEL_BG.neutral} />
//       </GameIconWrapper>

//       <GameInfo>
//         <GameTitle>{title}</GameTitle>
//         <GameDescription>{description}</GameDescription>
//       </GameInfo>

//       <Arrow>›</Arrow>
//     </ResetButtonContainer>
//   );
// }

// const ResetButtonContainer = styled.TouchableOpacity`
//   min-height: 76px;

//   flex-direction: row;
//   align-items: center;

//   padding: 14px 16px;

//   background-color: #fffdf9;

//   border-radius: 18px;
//   border-width: 1px;
//   border-color: rgba(91, 75, 75, 0.08);
// `;

// const GameIcon = styled(AppText)`
//   width: 46px;
//   height: 46px;

//   margin-right: 13px;

//   font-size: 27px;
//   text-align: center;
//   text-align-vertical: center;
// `;

// const GameIconWrapper = styled.View`
//   width: 46px;
//   height: 46px;

//   margin-right: 13px;

//   align-items: center;
//   justify-content: center;

//   border-radius: 13px;
//   background-color: #5b4b4b;
// `;

// const GameInfo = styled.View`
//   flex: 1;
// `;

// const GameTitle = styled(AppText)`
//   font-family: ${(props) => props.theme.fontFamily};
//   font-size: ${(props) => props.theme.typography.body}px;
//   font-weight: 700;
//   color: #5b4b4b;
// `;

// const GameDescription = styled(AppText)`
//   margin-top: 4px;

//   font-family: ${(props) => props.theme.fontFamily};
//   font-size: ${(props) => props.theme.typography.tiny}px;
//   color: #9a8b84;
// `;

// const Arrow = styled(AppText)`
//   margin-left: 8px;

//   font-size: 27px;
//   font-weight: 300;
//   color: #b8aaa3;
// `;

import React from "react";
import styled from "styled-components/native";
import { GAME_INFO } from "../../constants/GameInfo";
import Ionicons from "@expo/vector-icons/Ionicons";
import { PASTEL_BG } from "../../design-system/tokens/colors";
import { AppText } from "../../utils/AppText";
import i18n from "../../i18n";

export type ResetProgressGameType =
  | "color"
  | "shape"
  | "category"
  | "tracing_line"
  | "tracing_shape"
  | "tracing_object";

interface ResetButtonProps {
  gameType: ResetProgressGameType;
  onPress: () => void;
}

type ButtonMeta = {
  iconName: string;
  title: string;
  description: string;
};

function getButtonMeta(gameType: ResetProgressGameType): ButtonMeta {
  if (gameType === "tracing_line") {
    return {
      iconName: "brush-outline",
      title: i18n.t("drawing_line_title"),
      description: i18n.t("game_tracing_line_reset_desc", {
        gameTitle: i18n.t("drawing_line_title"),
      }),
    };
  }

  if (gameType === "tracing_shape") {
    return {
      iconName: "shapes-outline",
      title: i18n.t("drawing_shape_title"),
      description: i18n.t("game_tracing_shape_reset_desc", {
        gameTitle: i18n.t("drawing_shape_title"),
      }),
    };
  }

  if (gameType === "tracing_object") {
    return {
      iconName: "color-palette-outline",
      title: i18n.t("drawing_object_title"),
      description: i18n.t("game_tracing_object_reset_desc", {
        gameTitle: i18n.t("drawing_object_title"),
      }),
    };
  }

  return GAME_INFO[gameType];
}

export default function ResetProgressButton({
  gameType,
  onPress,
}: ResetButtonProps) {
  const { iconName, title, description } = getButtonMeta(gameType);

  return (
    <ResetButtonContainer onPress={onPress} activeOpacity={0.8}>
      <GameIconWrapper>
        <Ionicons name={iconName as any} size={26} color={PASTEL_BG.neutral} />
      </GameIconWrapper>

      <GameInfo>
        <GameTitle>{title}</GameTitle>
        <GameDescription>{description}</GameDescription>
      </GameInfo>

      <Arrow>›</Arrow>
    </ResetButtonContainer>
  );
}

const ResetButtonContainer = styled.TouchableOpacity`
  min-height: 76px;

  flex-direction: row;
  align-items: center;

  padding: 14px 16px;

  background-color: #fffdf9;

  border-radius: 18px;
  border-width: 1px;
  border-color: rgba(91, 75, 75, 0.08);
`;

const GameIconWrapper = styled.View`
  width: 46px;
  height: 46px;

  margin-right: 13px;

  align-items: center;
  justify-content: center;

  border-radius: 13px;
  background-color: #5b4b4b;
`;

const GameInfo = styled.View`
  flex: 1;
`;

const GameTitle = styled(AppText)`
  font-family: ${(props) => props.theme.fontFamily};
  font-size: ${(props) => props.theme.typography.body}px;
  font-weight: 700;
  color: #5b4b4b;
`;

const GameDescription = styled(AppText)`
  margin-top: 4px;

  font-family: ${(props) => props.theme.fontFamily};
  font-size: ${(props) => props.theme.typography.tiny}px;
  color: #9a8b84;
`;

const Arrow = styled(AppText)`
  margin-left: 8px;

  font-size: 27px;
  font-weight: 300;
  color: #b8aaa3;
`;
