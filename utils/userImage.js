import { url as API_BASE_URL } from "./axios";

// Le backend ne stocke que le nom du fichier (ex. "a1b2.jpg").
// L'image est servie par le user-service via la gateway : /assets/userProfile/<nom>.
export const getUserImageUri = (userImage) => {
  if (!userImage) return null;
  if (/^(https?:|file:|content:|data:)/.test(userImage)) return userImage;
  return `${API_BASE_URL}/assets/userProfile/${userImage}`;
};
