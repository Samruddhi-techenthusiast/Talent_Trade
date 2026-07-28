package com.talenttrade.backend.repository.specification;

import com.talenttrade.backend.model.entity.User;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;

/**
 * Builds dynamic WHERE clauses for the ADMIN user search/listing endpoint.
 *
 * Deliberately separate from UserSpecification (used by the public
 * marketplace search): that class hardcodes "enabled = true" so blocked
 * users never show up in normal search results. An admin needs the exact
 * opposite — the ability to see and filter for blocked accounts too — so
 * this class leaves "enabled" as an optional filter instead of a forced
 * predicate.
 */
public final class AdminUserSpecification {

    private AdminUserSpecification() {
        // utility class — no instances
    }

    /**
     * @param keyword matches fullName OR email, case-insensitive
     * @param location exact match, case-insensitive
     * @param enabled  null = don't filter (show both); true/false = exact match
     */
    public static Specification<User> withFilters(String keyword, String location, Boolean enabled) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (keyword != null && !keyword.isBlank()) {
                String pattern = "%" + keyword.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("fullName")), pattern),
                        cb.like(cb.lower(root.get("email")), pattern)
                ));
            }

            if (location != null && !location.isBlank()) {
                predicates.add(cb.equal(cb.lower(root.get("location")), location.trim().toLowerCase()));
            }

            if (enabled != null) {
                predicates.add(cb.equal(root.get("enabled"), enabled));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
