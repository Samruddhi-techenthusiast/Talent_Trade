package com.talenttrade.backend.service.impl;

import com.talenttrade.backend.dto.request.SkillRequest;
import com.talenttrade.backend.dto.response.ImageUploadResponse;
import com.talenttrade.backend.dto.response.SkillResponse;
import com.talenttrade.backend.exception.DuplicateResourceException;
import com.talenttrade.backend.exception.ResourceNotFoundException;
import com.talenttrade.backend.model.entity.Skill;
import com.talenttrade.backend.model.entity.User;
import com.talenttrade.backend.repository.SkillRepository;
import com.talenttrade.backend.repository.UserRepository;
import com.talenttrade.backend.security.UserPrincipal;
import com.talenttrade.backend.service.FileUploadService;
import com.talenttrade.backend.service.SkillService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class SkillServiceImpl implements SkillService {

    private final SkillRepository  skillRepository;
    private final UserRepository   userRepository;
    private final FileUploadService fileUploadService;   // injected — same bean used by UserServiceImpl

    private static final String SKILL_FOLDER = "skills";

    // ── Add Skill ─────────────────────────────────────────────────────────────

    @Override
    @Transactional
    public SkillResponse addSkill(SkillRequest request, UserPrincipal currentUser) {

        log.info("User id={} is adding skill '{}'",
                currentUser.getId(),
                request.getName());

        if (skillRepository.existsByUserIdAndNameIgnoreCaseAndSkillType(
                currentUser.getId(),
                request.getName(),
                request.getSkillType())) {

            throw new DuplicateResourceException(
                    "You already have a skill named '" + request.getName() + "'."
            );
        }

        User user = loadUser(currentUser.getId());

        Skill skill = Skill.builder()
                .name(request.getName().trim())
                .level(request.getLevel())
                .experienceInYears(request.getExperienceInYears())
                .skillType(request.getSkillType())
                .user(user)
                .build();

        Skill saved = skillRepository.save(skill);

        return SkillResponse.fromEntity(saved);
    }

    // ── Get My Skills ─────────────────────────────────────────────────────────

    @Override
    @Transactional(readOnly = true)
    public List<SkillResponse> getMySkills(UserPrincipal currentUser) {
        log.debug("Fetching all skills for user id={}", currentUser.getId());

        return skillRepository
                .findByUserIdOrderByCreatedAtDesc(currentUser.getId())
                .stream()
                .map(SkillResponse::fromEntity)
                .toList();
    }

    // ── Update Skill ──────────────────────────────────────────────────────────

    @Override
    @Transactional
    public SkillResponse updateSkill(Long skillId, SkillRequest request, UserPrincipal currentUser) {

        log.info("User id={} is updating skill id={}",
                currentUser.getId(),
                skillId);

        Skill skill = skillRepository.findByIdAndUserId(skillId, currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Skill not found with id: " + skillId
                ));

        if (skillRepository.existsByUserIdAndNameIgnoreCaseAndSkillTypeAndIdNot(
                currentUser.getId(),
                request.getName(),
                request.getSkillType(),
                skillId)) {

            throw new DuplicateResourceException(
                    "You already have another skill named '" + request.getName() + "'."
            );
        }

        skill.setName(request.getName().trim());
        skill.setLevel(request.getLevel());
        skill.setExperienceInYears(request.getExperienceInYears());
        skill.setSkillType(request.getSkillType());

        Skill updated = skillRepository.save(skill);

        return SkillResponse.fromEntity(updated);
    }

    // ── Delete Skill ──────────────────────────────────────────────────────────

    @Override
    @Transactional
    public void deleteSkill(Long skillId, UserPrincipal currentUser) {
        log.info("User id={} is deleting skill id={}", currentUser.getId(), skillId);

        Skill skill = skillRepository
                .findByIdAndUserId(skillId, currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Skill not found with id: " + skillId +
                                " or you do not have permission to delete it."
                ));

        // Clean up Cloudinary asset before deleting the DB row.
        // If we delete the row first and then the Cloudinary call fails,
        // we'd have an orphaned cloud asset with no way to track it.
        if (StringUtils.hasText(skill.getImagePublicId())) {
            log.info("Deleting Cloudinary skill image publicId={} for skill id={}",
                    skill.getImagePublicId(), skillId);
            fileUploadService.deleteImage(skill.getImagePublicId());
        }

        skillRepository.delete(skill);
        log.info("Skill id={} deleted by user id={}", skillId, currentUser.getId());
    }

    // ── Upload Skill Image ────────────────────────────────────────────────────

    @Override
    @Transactional
    public ImageUploadResponse uploadSkillImage(Long skillId, MultipartFile file,
                                                UserPrincipal currentUser) {

        log.info("Skill image upload requested: skillId={} by user id={}",
                skillId, currentUser.getId());

        // findByIdAndUserId enforces ownership in a single query —
        // same pattern used by updateSkill and deleteSkill
        Skill skill = skillRepository
                .findByIdAndUserId(skillId, currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Skill not found with id: " + skillId +
                                " or you do not have permission to modify it."
                ));

        // Delete old image from Cloudinary before uploading the new one.
        // Prevents accumulating orphaned assets in cloud storage.
        if (StringUtils.hasText(skill.getImagePublicId())) {
            log.info("Replacing existing skill image publicId={} for skill id={}",
                    skill.getImagePublicId(), skillId);
            fileUploadService.deleteImage(skill.getImagePublicId());
        }

        // Upload returns [secureUrl, publicId]
        String[] result   = fileUploadService.uploadImage(file, SKILL_FOLDER);
        String imageUrl   = result[0];
        String publicId   = result[1];

        skill.setImageUrl(imageUrl);
        skill.setImagePublicId(publicId);
        skillRepository.save(skill);

        log.info("Skill image uploaded: skillId={} url={}", skillId, imageUrl);

        return ImageUploadResponse.builder()
                .imageUrl(imageUrl)
                .publicId(publicId)
                .message("Skill image updated successfully.")
                .build();
    }

    // ── Private helpers ───────────────────────────────────────────────────────

    private User loadUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "User not found with id: " + userId
                ));
    }
}
