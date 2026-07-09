import { useState } from "react";
import { toast } from "react-toastify";
import axiosInstance from "../services/axiosInstance";

/**
 * Custom hook for profile image upload.
 *
 * Why a custom hook instead of putting this logic in the component?
 * The upload logic (state management, error handling, API call) is
 * reusable — the same hook can be used in the Profile page, a settings
 * modal, or an onboarding flow. The component stays clean and only
 * handles rendering.
 *
 * Usage:
 *   const { uploading, uploadProfileImage } = useProfileImageUpload(onSuccess);
 */
export function useProfileImageUpload(onSuccess) {
    const [uploading, setUploading] = useState(false);

    const uploadProfileImage = async (file) => {
        if (!file) return;

        // Client-side validation before sending — fail fast, don't waste bandwidth
        const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"];
        const MAX_SIZE_MB   = 5;

        if (!ALLOWED_TYPES.includes(file.type)) {
            toast.error("Unsupported file type. Please upload a JPEG, PNG, WebP, or GIF.");
            return;
        }

        if (file.size > MAX_SIZE_MB * 1024 * 1024) {
            toast.error(`File is too large. Maximum size is ${MAX_SIZE_MB} MB.`);
            return;
        }

        setUploading(true);
        try {
            const formData = new FormData();
            formData.append("file", file);

            const response = await axiosInstance.post("/users/me/profile-image", formData, {
                headers: {
                    // Override the default 'application/json' Content-Type so Axios
                    // sends this as multipart/form-data with the correct boundary.
                    "Content-Type": "multipart/form-data",
                },
            });

            const { imageUrl, message } = response.data;
            toast.success(message || "Profile image updated.");

            // Notify the parent component so it can update its local state
            // (e.g. re-render the avatar with the new URL) without a full page reload.
            if (onSuccess) onSuccess(imageUrl);

        } catch (err) {
            const message = err.response?.data?.message || "Upload failed. Please try again.";
            toast.error(message);
        } finally {
            setUploading(false);
        }
    };

    return { uploading, uploadProfileImage };
}
