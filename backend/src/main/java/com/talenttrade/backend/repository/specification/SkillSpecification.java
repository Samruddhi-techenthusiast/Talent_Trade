package com.talenttrade.backend.repository.specification;

import com.talenttrade.backend.model.entity.Skill;
import com.talenttrade.backend.model.entity.SkillLevel;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;

/**
 * Builds dynamic WHERE clauses for skill search based on whichever filter
 * parameters were actually provided. Each filter is null-safe — a null
 * parameter simply means "don't filter on this field", not "match nothing".
 */
public final class SkillSpecification {

    private SkillSpecification() {
        // utility class — no instances
    }

    /**
     * Combines keyword, category, and proficiency level filters into a single
     * Specification. Pass null for any filter you don't want applied.
     *
     * keyword matches against skill name OR description, case-insensitive.
     */
    public static Specification<Skill> withFilters(String keyword, String category, SkillLevel proficiencyLevel) {
        return (root, query, criteriaBuilder) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (keyword != null && !keyword.isBlank()) {
                String likePattern = "%" + keyword.trim().toLowerCase() + "%";
                Predicate nameMatch = criteriaBuilder.like(
                        criteriaBuilder.lower(root.get("name")), likePattern);
                Predicate descriptionMatch = criteriaBuilder.like(
                        criteriaBuilder.lower(criteriaBuilder.coalesce(root.get("description"), "")), likePattern);
                predicates.add(criteriaBuilder.or(nameMatch, descriptionMatch));
            }

            if (category != null && !category.isBlank()) {
                predicates.add(criteriaBuilder.equal(
                        criteriaBuilder.lower(root.get("category")), category.trim().toLowerCase()));
            }

            if (proficiencyLevel != null) {
                predicates.add(criteriaBuilder.equal(root.get("level"), proficiencyLevel));
            }

            // Only surface TEACH-type skills in public search — LEARN-type rows
            // represent what a user WANTS, not what they offer, and showing them
            // in a "search for a Java tutor" result would be misleading.
            predicates.add(criteriaBuilder.equal(
                    root.get("skillType"), com.talenttrade.backend.model.entity.SkillType.TEACH));

            return criteriaBuilder.and(predicates.toArray(new Predicate[0]));
        };
    }
}
