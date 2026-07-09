package com.talenttrade.backend.service.impl;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import com.talenttrade.backend.exception.FileUploadException;
import com.talenttrade.backend.service.FileUploadService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class CloudinaryFileUploadServiceImpl implements FileUploadService {

    private final Cloudinary cloudinary;

    // Supported MIME types. Anything else is rejected before touching Cloudinary.
    private static final List<String> ALLOWED_CONTENT_TYPES = List.of(
            "image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"
    );

    // 5 MB in bytes — a second line of defence after Spring's multipart limit
    private static final long MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

    @Override
    public String[] uploadImage(MultipartFile file, String folder) {
        validateFile(file);

        try {
            // Generate a deterministic public ID so we can reference the asset later.
            // Using UUID prevents filename collisions and removes any path-traversal risk
            // from user-controlled filenames.
            String publicId = folder + "/" + UUID.randomUUID();

            Map<?, ?> uploadResult = cloudinary.uploader().upload(
                    file.getBytes(),
                    ObjectUtils.asMap(
                            "public_id",       publicId,
                            "folder",          "talent-trade/" + folder,
                            "resource_type",   "image",
                            // Cloudinary transformation: auto-crop to square, 400×400,
                            // face-detection focus, auto quality, auto format (WebP on
                            // modern browsers). This is free and dramatically reduces
                            // bandwidth without any effort from the frontend.
                            "transformation",  List.of(
                                    Map.of(
                                            "width",   400,
                                            "height",  400,
                                            "crop",    "fill",
                                            "gravity", "face",
                                            "quality", "auto",
                                            "fetch_format", "auto"
                                    )
                            )
                    )
            );

            String secureUrl = (String) uploadResult.get("secure_url");
            String returnedPublicId = (String) uploadResult.get("public_id");

            log.info("Image uploaded to Cloudinary: publicId={} url={}", returnedPublicId, secureUrl);

            return new String[]{ secureUrl, returnedPublicId };

        } catch (IOException e) {
            log.error("Cloudinary upload failed: {}", e.getMessage(), e);
            throw new FileUploadException("Image upload failed. Please try again.", e);
        }
    }

    @Override
    public void deleteImage(String publicId) {
        if (publicId == null || publicId.isBlank()) {
            return; // nothing to delete
        }
        try {
            cloudinary.uploader().destroy(publicId, ObjectUtils.emptyMap());
            log.info("Deleted image from Cloudinary: publicId={}", publicId);
        } catch (IOException e) {
            // Log but do not throw — a failed delete of an old image should not
            // prevent the user's new image from being saved. This is an intentional
            // non-critical failure. Schedule a cleanup job if orphaned assets become
            // a concern at scale.
            log.warn("Could not delete Cloudinary asset publicId={}: {}", publicId, e.getMessage());
        }
    }

    // ── Validation ────────────────────────────────────────────────────────────

    private void validateFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new FileUploadException("No file provided. Please select an image to upload.");
        }

        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_CONTENT_TYPES.contains(contentType.toLowerCase())) {
            throw new FileUploadException(
                    "Unsupported file type: " + contentType +
                            ". Allowed types: JPEG, PNG, WebP, GIF."
            );
        }

        if (file.getSize() > MAX_FILE_SIZE_BYTES) {
            throw new FileUploadException(
                    "File too large (" + (file.getSize() / 1024 / 1024) + " MB). " +
                            "Maximum allowed size is 5 MB."
            );
        }
    }
}
