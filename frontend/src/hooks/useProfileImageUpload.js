import { useState } from "react";
import { toast } from "react-toastify";
import axiosInstance from "../services/axiosInstance";

const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"];
const MAX_SIZE_MB   = 5;

/**
 * Custom hook for profile image upload.
 * Encapsulates: client-side validation → API call → success callback.
 *
 * @param {function} onSuccess - called with the new imageUrl after a successful upload
 */
export function useProfileImageUpload(onSuccess) {
    const [uploading, setUploading] = useState(false);

    const uploadProfileImage = async (file) => {
        if (!file) return;

        if (!ALLOWED_TYPES.includes(file.type)) {
            toast.error("Unsupported file type. Please upload a JPEG, PNG, WebP, or GIF.");
            return;
        }

        if (file.size > MAX_SIZE_MB * 1024 * 1024) {
            toast.error(`File too large. Maximum size is ${MAX_SIZE_MB} MB.`);
            return;
        }

        setUploading(true);
        try {
            const formData = new FormData();
            formData.append("file", file);

            // Do NOT set Content-Type manually here. The axios instance defaults to
            // "application/json", and if we override it with a bare
            // "multipart/form-data" string (no boundary), the browser can't attach
            // the boundary parameter itself — Spring's multipart resolver then fails
            // to parse the body at all, which surfaces as a 500. Passing `undefined`
            // lets the browser/axios generate "multipart/form-data; boundary=..."
            // automatically from the FormData object.
            const response = await axiosInstance.post("/users/me/profile-image", formData, {
                headers: { "Content-Type": undefined },
            });

            const { imageUrl, message } = response.data;
            toast.success(message || "Profile image updated.");
            if (onSuccess) onSuccess(imageUrl);
        } catch (err) {
            toast.error(err.response?.data?.message || "Upload failed. Please try again.");
        } finally {
            setUploading(false);
        }
    };

    return { uploading, uploadProfileImage };
}
