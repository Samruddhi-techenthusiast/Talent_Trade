package com.talenttrade.backend.repository.specification;

import com.talenttrade.backend.model.entity.User;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;

/**
 * Builds dynamic WHERE clauses for user search based on whichever filter
 * parameters were actually provided.
 *
 * IMPORTANT: minRating is intentionally NOT applied here. average rating is
 * a computed aggregate over the Rating table, not a column on User — it
 * cannot be expressed as a Predicate against the User root without a
 * correlated subquery (which works, but produces a much harder to read
 * Specification and performs worse than a plain GROUP BY/HAVING query).
 * See UserSearchServiceImpl for how minRating is applied instead — it's
 * filtered in a dedicated aggregate query, then intersected with the
 * Specification-filtered id set.
 */
public final class UserSpecification {

    private UserSpecification() {
        // utility class — no instances
    }

    /**
     * Combines keyword and location filters. Pass null for any filter you
     * don't want applied. Only ENABLED users are ever returned by search.
     *
     * keyword matches against fullName, case-insensitive.
     */
    public static Specification<User> withFilters(String keyword, String location) {
        return (root, query, criteriaBuilder) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (keyword != null && !keyword.isBlank()) {
                String likePattern = "%" + keyword.trim().toLowerCase() + "%";
                predicates.add(criteriaBuilder.like(
                        criteriaBuilder.lower(root.get("fullName")), likePattern));
            }

            if (location != null && !location.isBlank()) {
                predicates.add(criteriaBuilder.equal(
                        criteriaBuilder.lower(root.get("location")), location.trim().toLowerCase()));
            }

            predicates.add(criteriaBuilder.isTrue(root.get("enabled")));

            return criteriaBuilder.and(predicates.toArray(new Predicate[0]));
        };
    }
}
