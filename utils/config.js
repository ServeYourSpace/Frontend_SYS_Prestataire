export const API_URL =
  process.env.EXPO_PUBLIC_API_URL || "http://sys.192.168.1.109.nip.io";

export const WS_URL = API_URL.replace(/^http/, "ws");
