package com.talenttrade.backend.service.impl;

import com.cloudinary.Cloudinary;
import com.cloudinary.Transformation;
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

            // IMPORTANT: this must be a com.cloudinary.Transformation instance, not a
            // raw List<Map<...>>. The Cloudinary SDK only knows how to serialize the
            // "transformation" upload param into proper transformation-string syntax
            // (e.g. "w_400,h_400,c_fill,g_face,q_auto,f_auto") when it's given a
            // Transformation object. A List<Map<String,Object>> gets serialized via
            // each element's Object.toString(), which produces literal Java Map text
            // like "{width=400, height=400, crop=fill, gravity=face, ...}" — Cloudinary
            // then tries to parse that text as transformation components split on
            // commas, and rejects the first one it can't recognize (hence the
            // "Invalid transformation component - [{gravity=face" error, cut off right
            // at the comma inside the Map's own toString()).
            Transformation<?> transformation = new Transformation<>()
                    .width(400)
                    .height(400)
                    .crop("fill")
                    .gravity("face")
                    .quality("auto")
                    .fetchFormat("auto");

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
                            "transformation",  transformation
                    )
            );

            String secureUrl = (String) uploadResult.get("secure_url");
            String returnedPublicId = (String) uploadResult.get("public_id");

            log.info("Image uploaded to Cloudinary: publicId={} url={}", returnedPublicId, secureUrl);

            return new String[]{ secureUrl, returnedPublicId };

        } catch (IOException e) {
            // Genuine network/connectivity failure (timeout, DNS, SSL, etc.)
            log.error("Cloudinary upload failed (I/O): {}", e.getMessage(), e);
            throw new FileUploadException("Image upload failed. Please try again.", e);

        } catch (RuntimeException e) {
            // Cloudinary's Java SDK signals server-side / HTTP-level failures
            // (invalid api_key or api_secret, invalid signature, disabled
            // account, quota exceeded, etc.) as an unchecked RuntimeException,
            // NOT an IOException — see
            // https://cloudinary.com/documentation/java_image_and_video_upload
            // ("In case of a server error or an HTTP error a RuntimeException
            // is thrown"). Without this catch, that exception escaped straight
            // past this method and was reported to the client as a generic,
            // content-free 500 by GlobalExceptionHandler's Exception.class
            // fallback instead of a real, actionable error. e.getMessage()
            // is Cloudinary's own error text (e.g. "Server returned
            // unexpected status code - 401 - {...}") — safe to log and to
            // surface to the client since it never includes the api_secret
            // itself, only the request outcome.
            log.error("Cloudinary upload failed (API/HTTP error): {}", e.getMessage(), e);
            throw new FileUploadException(
                    "Image upload failed: " + e.getMessage(), e);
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
