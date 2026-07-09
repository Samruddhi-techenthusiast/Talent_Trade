package com.talenttrade.backend.service;

import org.springframework.web.multipart.MultipartFile;

/**
 * Abstraction over any file storage provider.
 *
 * Why an interface?
 * Today the implementation is Cloudinary. Tomorrow it could be AWS S3,
 * Azure Blob Storage, or Google Cloud Storage. The controllers and other
 * services depend on this interface, not the concrete implementation —
 * this is the Dependency Inversion Principle (the D in SOLID).
 *
 * Swapping providers requires only a new implementation class and a change
 * to the @Primary annotation — zero changes to callers.
 */
public interface FileUploadService {

    /**
     * Uploads an image file to cloud storage.
     *
     * @param file   the multipart file from the HTTP request
     * @param folder the Cloudinary folder to organise assets (e.g. "profiles", "skills")
     * @return       an array where [0] = secure CDN URL, [1] = publicId
     * @throws com.talenttrade.backend.exception.FileUploadException on any failure
     */
    String[] uploadImage(MultipartFile file, String folder);

    /**
     * Deletes a previously uploaded image by its Cloudinary public ID.
     * Call this when a user replaces their profile image — don't leave
     * orphaned assets in cloud storage.
     *
     * @param publicId the Cloudinary public ID returned from uploadImage
     */
    void deleteImage(String publicId);
}
