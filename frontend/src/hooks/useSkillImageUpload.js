import { useState } from "react";
import { toast } from "react-toastify";
import axiosInstance from "../services/axiosInstance";

const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"];
const MAX_SIZE_MB   = 5;

/**
 * Custom hook for skill image upload.
 * Same pattern as useProfileImageUpload — consistent across the codebase.
 *
 * @param {number}   skillId   - the ID of the skill to attach the image to
 * @param {function} onSuccess - called with the new imageUrl after a successful upload
 */
export function useSkillImageUpload(skillId, onSuccess) {
    const [uploading, setUploading] = useState(false);

    const uploadSkillImage = async (file) => {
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

            // Do NOT hardcode Content-Type here — a bare "multipart/form-data"
            // string has no boundary parameter, which breaks Spring's multipart
            // parser server-side (surfaces as a 500). Setting it to undefined lets
            // axios/the browser generate the header (with boundary) from the
            // FormData object itself.
            const response = await axiosInstance.post(`/skills/${skillId}/image`, formData, {
                headers: { "Content-Type": undefined },
            });

            const { imageUrl, message } = response.data;
            toast.success(message || "Skill image updated.");
            if (onSuccess) onSuccess(imageUrl);
        } catch (err) {
            toast.error(err.response?.data?.message || "Upload failed. Please try again.");
        } finally {
            setUploading(false);
        }
    };

    return { uploading, uploadSkillImage };
}
