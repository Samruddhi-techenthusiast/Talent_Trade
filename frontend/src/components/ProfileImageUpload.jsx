import { useRef } from "react";
import Avatar from "../components/ui/Avatar";
import { useProfileImageUpload } from "../hooks/useProfileImageUpload";

/**
 * Profile image upload component.
 *
 * Renders the current avatar with a hover overlay showing "Change Photo".
 * Clicking anywhere on the avatar opens the OS file picker.
 * After a successful upload, the avatar updates immediately with the new URL.
 *
 * Props:
 *   name        {string}   - user's full name (used for initials fallback)
 *   currentUrl  {string}   - current profile image URL, or null
 *   onUpload    {function} - called with the new image URL after upload
 */
export default function ProfileImageUpload({ name, currentUrl, onUpload }) {
    const fileInputRef = useRef(null);

    const { uploading, uploadProfileImage } = useProfileImageUpload((newUrl) => {
        if (onUpload) onUpload(newUrl);
    });

    function handleFileChange(e) {
        const file = e.target.files?.[0];
        if (file) uploadProfileImage(file);
        // Reset input so selecting the same file again triggers onChange
        e.target.value = "";
    }

    return (
        <div className="relative inline-block">
            {/* Hidden file input — triggered by clicking the avatar */}
            <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
                className="hidden"
                onChange={handleFileChange}
                aria-label="Upload profile image"
            />

            {/* Clickable avatar with hover overlay */}
            <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="relative group rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                aria-label="Change profile photo"
            >
                {/* Avatar — shows image if available, initials otherwise */}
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
                <div className={`absolute inset-0 flex items-center justify-center rounded-full
          bg-black/50 transition-opacity
          ${uploading ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}>
                    {uploading ? (
                        <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    ) : (
                        <span className="text-center text-[10px] font-semibold leading-tight text-white px-1">
              Change<br />Photo
            </span>
                    )}
                </div>
            </button>

            {/* Screen-reader-only status */}
            {uploading && (
                <span className="sr-only" role="status">Uploading image…</span>
            )}
        </div>
    );
}
