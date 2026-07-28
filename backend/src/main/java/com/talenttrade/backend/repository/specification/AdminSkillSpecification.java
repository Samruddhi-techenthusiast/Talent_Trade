package com.talenttrade.backend.repository.specification;

import com.talenttrade.backend.model.entity.Skill;
import com.talenttrade.backend.model.entity.SkillType;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;

/**
 * Builds dynamic WHERE clauses for the ADMIN skill search/listing endpoint.
 *
 * Deliberately separate from SkillSpecification (used by the public
 * marketplace search): that class always restricts to skillType = TEACH,
 * which is correct for a "find a tutor" search but would hide LEARN-type
 * skills from an admin trying to audit ALL listed skills, including
 * potentially fake ones on either side.
 */
public final class AdminSkillSpecification {

    private AdminSkillSpecification() {
        // utility class — no instances
    }

    /**
     * @param keyword   matches skill name OR description, case-insensitive
     * @param category  exact match, case-insensitive
     * @param skillType null = both TEACH and LEARN; otherwise exact match
     * @param userId    null = all owners; otherwise only this user's skills
     */
    public static Specification<Skill> withFilters(String keyword, String category,
                                                     SkillType skillType, Long userId) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (keyword != null && !keyword.isBlank()) {
                String pattern = "%" + keyword.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("name")), pattern),
                        cb.like(cb.lower(cb.coalesce(root.get("description"), "")), pattern)
                ));
            }

            if (category != null && !category.isBlank()) {
                predicates.add(cb.equal(cb.lower(root.get("category")), category.trim().toLowerCase()));
            }

            if (skillType != null) {
                predicates.add(cb.equal(root.get("skillType"), skillType));
            }

            if (userId != null) {
                predicates.add(cb.equal(root.get("user").get("id"), userId));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
