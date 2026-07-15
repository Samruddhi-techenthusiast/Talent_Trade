import { useRef } from "react";
import { FiCamera } from "react-icons/fi";
import Avatar from "./ui/Avatar";
import { useProfileImageUpload } from "../hooks/useProfileImageUpload";

/**
 * Profile image upload component.
 * Renders the current avatar with a hover overlay to change the photo.
 *
 * Props:
 *   name       {string}   - user's full name (used for initials fallback)
 *   currentUrl {string}   - current profile image URL, or null
 *   onUpload   {function} - called with the new image URL after upload
 */
export default function ProfileImageUpload({ name, currentUrl, onUpload }) {
    const fileInputRef = useRef(null);

    const { uploading, uploadProfileImage } = useProfileImageUpload((newUrl) => {
        if (onUpload) onUpload(newUrl);
    });

    function handleFileChange(e) {
        const file = e.target.files?.[0];
        if (file) uploadProfileImage(file);
        e.target.value = "";
    }

    return (
        <div className="relative inline-block">
            <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
                className="hidden"
                onChange={handleFileChange}
                aria-label="Upload profile image"
            />

            <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="relative group rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                aria-label="Change profile photo"
            >
                {currentUrl ? (
                    <img
                        src={currentUrl}
                        alt={name}
                        className="h-20 w-20 rounded-full object-cover ring-4 ring-white"
                    />
                ) : (
                    <Avatar name={name} size="xl" className="ring-4 ring-white" />
                )}

                {/* Hover overlay */}
                <div
                    className={`absolute inset-0 flex items-center justify-center rounded-full
            bg-black/50 transition-opacity
            ${uploading ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}
                >
                    {uploading ? (
                        <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    ) : (
                        <FiCamera className="h-5 w-5 text-white" />
                    )}
                </div>
            </button>

            {uploading && (
                <span className="sr-only" role="status">Uploading image…</span>
            )}
        </div>
    );
}
