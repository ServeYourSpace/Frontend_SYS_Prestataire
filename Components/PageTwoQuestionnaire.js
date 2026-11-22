import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import EmailStep from "./EmailStep";
import OtpVerificationScreen from "../Pages/OtpVerificationScreen";
import PasswordStep from "./PasswordStep";
import {
  sendOtp,
  verifyOtp,
  resetOtpState,
} from "../Features/emailOtp/emailOtpSlice";
import useAppTheme from "../Features/theme/Useapptheme";

const PageTwoQuestionnaire = ({ formData, setFormData, setStep }) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { isLoading } = useSelector((state) => state.emailOtp);
  const { colors, isDark } = useAppTheme();

  const [subStep, setSubStep] = useState("email"); // "email" | "otp" | "password"
  const [errorMessage, setErrorMessage] = useState("");

  const handleSendOtp = async (email) => {
    setErrorMessage("");
    const result = await dispatch(sendOtp({ email }));
    if (sendOtp.fulfilled.match(result)) {
      setSubStep("otp");
    } else {
      setErrorMessage(
        result.payload?.message || t("auth.pageTwo.sendOtpError"),
      );
    }
  };

  const handleVerifyOtp = async (code) => {
    setErrorMessage("");
    const result = await dispatch(
      verifyOtp({ email: formData.email, otpCode: code }),
    );
    if (verifyOtp.fulfilled.match(result)) {
      setSubStep("password");
    } else {
      setErrorMessage(result.payload?.message || t("auth.pageTwo.invalidOtp"));
    }
  };

  const handleResendOtp = async () => {
    setErrorMessage("");
    const result = await dispatch(sendOtp({ email: formData.email }));
    if (!sendOtp.fulfilled.match(result)) {
      setErrorMessage(
        result.payload?.message || t("auth.pageTwo.resendOtpError"),
      );
    }
  };

  const handleBackToEmail = () => {
    dispatch(resetOtpState());
    setSubStep("email");
  };

  const handleCreateAccount = async () => {
    setErrorMessage("");
    try {
      // TODO: await api.post("/auth/register", { ...formData });
      setStep(3);
    } catch (e) {
      setErrorMessage(e?.message || t("auth.pageTwo.genericError"));
    }
  };

  if (subStep === "email") {
    return (
      <EmailStep
        formData={formData}
        setFormData={setFormData}
        onSubmit={handleSendOtp}
        loading={isLoading}
        errorMessage={errorMessage}
        colors={colors}
        isDark={isDark}
      />
    );
  }

  if (subStep === "otp") {
    return (
      <OtpVerificationScreen
        email={formData.email}
        purpose="login"
        onVerify={handleVerifyOtp}
        onResend={handleResendOtp}
        onBack={handleBackToEmail}
        loading={isLoading}
        errorMessage={errorMessage}
        colors={colors}
        isDark={isDark}
      />
    );
  }

  return (
    <PasswordStep
      formData={formData}
      setFormData={setFormData}
      onSubmit={handleCreateAccount}
      loading={isLoading}
      errorMessage={errorMessage}
      colors={colors}
      isDark={isDark}
    />
  );
};

export default PageTwoQuestionnaire;
