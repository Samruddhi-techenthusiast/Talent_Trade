import { useState } from "react";
import { toast } from "react-toastify";
import axiosInstance from "../services/axiosInstance";

/**
 * Custom hook for uploading a skill image.
 *
 * Mirrors useProfileImageUpload in structure so any developer familiar
 * with that hook immediately understands this one — consistent patterns
 * across the codebase reduce cognitive load.
 *
 * Usage:
 *   const { uploading, uploadSkillImage } = useSkillImageUpload(skillId, onSuccess);
 *
 * @param {number}   skillId   - the ID of the skill to attach the image to
 * @param {function} onSuccess - called with the new imageUrl after a successful upload
 */
export function useSkillImageUpload(skillId, onSuccess) {
    const [uploading, setUploading] = useState(false);

    const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"];
    const MAX_SIZE_MB   = 5;

    const uploadSkillImage = async (file) => {
        if (!file) return;

        // Client-side validation — fail fast before any network request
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

            const response = await axiosInstance.post(
                `/skills/${skillId}/image`,
                formData,
                {
                    headers: {
                        // Must override default application/json so Axios sends
                        // multipart/form-data with the correct boundary header
                        "Content-Type": "multipart/form-data",
                    },
                }
            );

            const { imageUrl, message } = response.data;
            toast.success(message || "Skill image updated.");

            // Notify parent so it can update just this card's image
            // without refetching the full skills list
            if (onSuccess) onSuccess(imageUrl);

        } catch (err) {
            const message = err.response?.data?.message || "Upload failed. Please try again.";
            toast.error(message);
        } finally {
            setUploading(false);
        }
    };

    return { uploading, uploadSkillImage };
}
