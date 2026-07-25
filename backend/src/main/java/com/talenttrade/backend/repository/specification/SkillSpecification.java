package com.talenttrade.backend.repository.specification;

import com.talenttrade.backend.model.entity.PreferredMode;
import com.talenttrade.backend.model.entity.Skill;
import com.talenttrade.backend.model.entity.SkillLevel;
import com.talenttrade.backend.model.entity.SkillType;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;

/**
 * Builds dynamic WHERE clauses for the skill marketplace query.
 *
 * Every filter is null-safe: a null parameter means "don't filter on this
 * field", not "match nothing". Callers can combine any subset of filters
 * freely without changing this class.
 *
 * NEW filters added for the marketplace:
 *   - minExperience : skills where experienceInYears >= minExperience
 *   - preferredMode  : joins to the owner user and filters by their
 *                     preferred_mode column
 */
public final class SkillSpecification {

    private SkillSpecification() {
        // utility class — no instances
    }

    /**
     * @param keyword          matches skill name OR description, case-insensitive
     * @param category         exact match on skill.category, case-insensitive
     * @param proficiencyLevel exact match on skill.level enum
     * @param minExperience    inclusive lower bound on skill.experienceInYears (NEW)
     * @param preferredMode    filters on the owning user's preferred_mode (NEW)
     */
    public static Specification<Skill> withFilters(
            String       keyword,
            String       category,
            SkillLevel   proficiencyLevel,
            Integer      minExperience,
            PreferredMode preferredMode) {

        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            // ── keyword: name OR description (case-insensitive LIKE) ──────────
            if (keyword != null && !keyword.isBlank()) {
                String pattern = "%" + keyword.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("name")), pattern),
                        cb.like(cb.lower(cb.coalesce(root.get("description"), "")), pattern)
                ));
            }

            // ── category: exact, case-insensitive ─────────────────────────────
            if (category != null && !category.isBlank()) {
                predicates.add(cb.equal(
                        cb.lower(root.get("category")),
                        category.trim().toLowerCase()
                ));
            }

            // ── proficiencyLevel: exact enum match ────────────────────────────
            if (proficiencyLevel != null) {
                predicates.add(cb.equal(root.get("level"), proficiencyLevel));
            }

            // ── minExperience: inclusive lower bound ──────────────────────────
            // NEW: allows the marketplace filter "5+ years experience"
            if (minExperience != null && minExperience > 0) {
                predicates.add(cb.greaterThanOrEqualTo(
                        root.get("experienceInYears"), minExperience
                ));
            }

            // ── preferredMode: join to user, filter on preferred_mode ─────────
            // NEW: supports the Online / Offline / Both filter chip.
            // We use a LEFT JOIN because we also want to match skills whose
            // owner has preferred_mode = null (they haven't set it yet).
            // When the filter IS provided we only show the exact match or BOTH.
            if (preferredMode != null) {
                Join<Object, Object> userJoin = root.join("user", JoinType.LEFT);
                predicates.add(cb.or(
                        cb.equal(userJoin.get("preferredMode"), preferredMode),
                        cb.equal(userJoin.get("preferredMode"), PreferredMode.BOTH)
                ));
            }

            // ── Only TEACH skills appear in the marketplace ───────────────────
            // LEARN-type rows represent what a user WANTS to learn, not what
            // they offer. Showing them as "Java tutor" results is misleading.
            predicates.add(cb.equal(root.get("skillType"), SkillType.TEACH));

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
