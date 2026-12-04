import React from "react";
import { View } from "react-native";
import { DotLottieReact } from "@lottiefiles/dotlottie-react";

export default function LottieView({ source, autoPlay, loop, style }) {
  const flat = Array.isArray(style) ? Object.assign({}, ...style) : style || {};
  const width = flat.width ?? 150;
  const height = flat.height ?? 150;

  return (
    <View style={[{ width, height }, flat]}>
      <DotLottieReact
        data={source}
        autoplay={autoPlay}
        loop={loop}
        style={{ width: "100%", height: "100%" }}
      />
    </View>
  );
}
