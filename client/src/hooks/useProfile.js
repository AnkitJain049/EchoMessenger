import { useState } from "react";
import { API_ENDPOINTS } from "../config/api";

/**
 * Custom hook for profile management
 */
export function useProfile() {
  const [showProfilePage, setShowProfilePage] = useState(false);
  const [profileName, setProfileName] = useState("");
  const [profilePhotoFile, setProfilePhotoFile] = useState(null);
  const [profilePhotoPreview, setProfilePhotoPreview] = useState(null);
  const [profileMessage, setProfileMessage] = useState(null);
  const [profileSaving, setProfileSaving] = useState(false);

  const openProfile = (user) => {
    setProfileName(user?.username ?? "");
    setProfilePhotoPreview(user?.avatar || null);
    setProfilePhotoFile(null);
    setProfileMessage(null);
    setShowProfilePage(true);
  };

  const closeProfile = () => {
    setShowProfilePage(false);
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setProfileMessage({ type: "error", text: "Please choose an image file." });
      return;
    }
    setProfilePhotoFile(file);
    setProfilePhotoPreview(URL.createObjectURL(file));
    setProfileMessage(null);
  };

  const handleSaveProfile = async (e, user, onUserUpdate) => {
    e.preventDefault();
    setProfileMessage(null);
    const token = localStorage.getItem("token");
    if (!token) return;
    const name = profileName.trim();
    if (!name) {
      setProfileMessage({ type: "error", text: "Name is required." });
      return;
    }
    setProfileSaving(true);
    try {
      let avatarUrl = user?.avatar || "";
      if (profilePhotoFile) {
        const formData = new FormData();
        formData.append("photo", profilePhotoFile);
        const uploadRes = await fetch(API_ENDPOINTS.CLOUDINARY.UPLOAD_PHOTO, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        });
        const uploadData = await uploadRes.json();
        if (!uploadRes.ok) throw new Error(uploadData || "Upload failed");
        avatarUrl = uploadData.url;
      }
      const res = await fetch(API_ENDPOINTS.AUTH.PROFILE, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name, avatar: avatarUrl }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data || "Update failed");
      const updatedUser = {
        username: data.user.username,
        id: data.user.id,
        avatar: data.user.avatar || "",
      };
      onUserUpdate(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));
      setProfileMessage({ type: "success", text: "Profile updated." });
      setTimeout(() => setShowProfilePage(false), 1200);
    } catch (err) {
      setProfileMessage({
        type: "error",
        text: err.message || "Could not update profile.",
      });
    } finally {
      setProfileSaving(false);
    }
  };

  return {
    showProfilePage,
    setShowProfilePage,
    profileName,
    setProfileName,
    profilePhotoFile,
    setProfilePhotoFile,
    profilePhotoPreview,
    setProfilePhotoPreview,
    profileMessage,
    setProfileMessage,
    profileSaving,
    setProfileSaving,
    openProfile,
    closeProfile,
    handlePhotoChange,
    handleSaveProfile,
  };
}
