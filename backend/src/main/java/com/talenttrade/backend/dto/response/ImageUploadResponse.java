package com.talenttrade.backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Returned after a successful image upload.
 * The frontend uses imageUrl to update the displayed avatar immediately —
 * no page reload required.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ImageUploadResponse {

    /** The full CDN URL to the uploaded image. Store this in the DB. */
    private String imageUrl;

    /**
     * Cloudinary's internal identifier for this asset.
     * Needed if you ever want to delete or transform the image later.
     * Store this alongside imageUrl.
     */
    private String publicId;

    /** Friendly confirmation message for the API consumer. */
    private String message;
}
