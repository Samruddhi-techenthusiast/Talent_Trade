package com.talenttrade.backend.service;

import com.talenttrade.backend.dto.request.SkillRequest;
import com.talenttrade.backend.dto.response.ImageUploadResponse;
import com.talenttrade.backend.dto.response.SkillResponse;
import com.talenttrade.backend.security.UserPrincipal;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface SkillService {

    SkillResponse addSkill(SkillRequest request, UserPrincipal currentUser);

    List<SkillResponse> getMySkills(UserPrincipal currentUser);

    SkillResponse updateSkill(Long skillId, SkillRequest request, UserPrincipal currentUser);

    void deleteSkill(Long skillId, UserPrincipal currentUser);

    /**
     * Uploads or replaces the image for a specific skill.
     * Only the owner of the skill can upload an image for it.
     * If the skill already has an image, the old Cloudinary asset is deleted
     * before the new one is stored — prevents orphaned cloud assets.
     *
     * @param skillId     ID of the skill to attach the image to
     * @param file        the image file from the multipart request
     * @param currentUser injected from JWT via @AuthenticationPrincipal
     * @return            upload confirmation with CDN URL and publicId
     */
    ImageUploadResponse uploadSkillImage(Long skillId, MultipartFile file, UserPrincipal currentUser);
}
