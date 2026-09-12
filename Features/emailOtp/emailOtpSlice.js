import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import customFetch from "../../utils/axios";

// === État initial ===
const initialState = {
  otpSent: false,
  otpVerified: false,
  email: null,
  isLoading: false,
  error: null,
  message: null,
};

// === Thunk : Envoyer le code OTP ===
// Route publique (permitAll côté backend) : PAS de header Authorization,
// l'utilisateur n'est pas encore connecté à ce stade de l'inscription.
export const sendOtp = createAsyncThunk(
  "emailOtp/sendOtp",
  async ({ email }, thunkAPI) => {
    try {
      const response = await customFetch.post(
        "/api/auth/otp/send",
        { email },
        { withCredentials: true },
      );

      return { email, ...response.data };
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data || {
          message: "Erreur lors de l'envoi du code OTP",
        },
      );
    }
  },
);

// === Thunk : Vérifier le code OTP ===
// Route publique elle aussi : pas de token requis.
export const verifyOtp = createAsyncThunk(
  "emailOtp/verifyOtp",
  async ({ email, otpCode }, thunkAPI) => {
    try {
      const response = await customFetch.post(
        "/api/auth/otp/verify",
        { email, otpCode },
        { withCredentials: true },
      );

      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data || { message: "Code incorrect" },
      );
    }
  },
);

// === Slice ===
const emailOtpSlice = createSlice({
  name: "emailOtp",
  initialState,
  reducers: {
    resetOtpState: (state) => {
      state.otpSent = false;
      state.otpVerified = false;
      state.email = null;
      state.error = null;
      state.message = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // sendOtp
      .addCase(sendOtp.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(sendOtp.fulfilled, (state, action) => {
        state.isLoading = false;
        state.otpSent = true;
        state.email = action.payload.email;
        state.message = action.payload.message;
      })
      .addCase(sendOtp.rejected, (state, action) => {
        state.isLoading = false;
        state.otpSent = false;
        state.error = action.payload;
      })

      // verifyOtp
      .addCase(verifyOtp.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(verifyOtp.fulfilled, (state, action) => {
        state.isLoading = false;
        state.otpVerified = true;
        state.message = action.payload.message;
      })
      .addCase(verifyOtp.rejected, (state, action) => {
        state.isLoading = false;
        state.otpVerified = false;
        state.error = action.payload;
      });
  },
});

export const { resetOtpState } = emailOtpSlice.actions;
export default emailOtpSlice.reducer;
