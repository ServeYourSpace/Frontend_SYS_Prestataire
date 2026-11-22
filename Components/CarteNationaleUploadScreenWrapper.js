// CarteNationaleUploadScreenWrapper.js
import React from "react";
import { useSelector } from "react-redux";
import CarteNationaleUploadScreen from "./CarteNationaleUploadScreen";
import { ActivityIndicator, View } from "react-native";

const CarteNationaleUploadScreenWrapper = () => {
  const prestateurId = useSelector((state) => state.user.user?.userId);

  if (!prestateurId) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#7C3AED" />
      </View>
    );
  }

  return <CarteNationaleUploadScreen prestateurId={prestateurId} />;
};

export default CarteNationaleUploadScreenWrapper;
