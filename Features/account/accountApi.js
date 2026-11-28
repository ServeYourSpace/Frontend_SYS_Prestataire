import customFetch from "../../utils/axios";

// Endpoints du user-service pour le compte connecté (le JWT est ajouté par
// l'intercepteur de customFetch, l'id utilisateur est lu côté serveur).

export const errorMessage = (error, fallback) =>
  error?.response?.data?.message || error?.response?.data?.msg || fallback;

export const updateProfile = (profile) =>
  customFetch.put("/api/users/me", profile).then((r) => r.data);

export const requestEmailChange = (newEmail, currentPassword) =>
  customFetch
    .post("/api/users/me/email/request", { newEmail, currentPassword })
    .then((r) => r.data);

export const confirmEmailChange = (newEmail, otpCode) =>
  customFetch
    .post("/api/users/me/email/confirm", { newEmail, otpCode })
    .then((r) => r.data);

// Suppression définitive du compte (mot de passe redemandé).
export const deleteAccount = (motDePasse) =>
  customFetch
    .post("/api/users/me/suppression", { motDePasse })
    .then((r) => r.data);

export const changePassword = (currentPassword, newPassword) =>
  customFetch
    .put("/api/users/me/password", { currentPassword, newPassword })
    .then((r) => r.data);

// Photo : upload du fichier (renvoie le nom stocké) puis rattachement au compte.
export const uploadProfilePhoto = async (uri) => {
  const name = uri.split("/").pop() || "photo.jpg";
  const ext = (name.split(".").pop() || "jpg").toLowerCase();
  const form = new FormData();
  form.append("file", {
    uri,
    name,
    type: `image/${ext === "jpg" ? "jpeg" : ext}`,
  });
  const { data: fileName } = await customFetch.post(
    "/api/utilisateur/uploadPhoto",
    form,
    { headers: { "Content-Type": "multipart/form-data" } },
  );
  return customFetch
    .put("/api/users/me/photo", null, { params: { fileName } })
    .then((r) => r.data);
};
