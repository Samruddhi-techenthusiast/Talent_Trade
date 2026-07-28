package com.talenttrade.backend.repository.specification;

import com.talenttrade.backend.model.entity.TradeRequest;
import com.talenttrade.backend.model.entity.TradeStatus;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;

/** Builds dynamic WHERE clauses for the ADMIN trade-monitoring endpoint. */
public final class AdminTradeSpecification {

    private AdminTradeSpecification() {
        // utility class — no instances
    }

    /**
     * @param status null = all statuses; otherwise exact match
     * @param userId null = all trades; otherwise trades where this user is sender OR receiver
     */
    public static Specification<TradeRequest> withFilters(TradeStatus status, Long userId) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (status != null) {
                predicates.add(cb.equal(root.get("status"), status));
            }

            if (userId != null) {
                predicates.add(cb.or(
                        cb.equal(root.get("sender").get("id"), userId),
                        cb.equal(root.get("receiver").get("id"), userId)
                ));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
