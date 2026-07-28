package com.talenttrade.backend.repository;

import com.talenttrade.backend.model.entity.Skill;
import com.talenttrade.backend.model.entity.SkillLevel;
import com.talenttrade.backend.model.entity.SkillType;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SkillRepository extends JpaRepository<Skill, Long>,
        JpaSpecificationExecutor<Skill> {

    // ── Existing methods (unchanged from Skill / Matchmaking modules) ─────────

    List<Skill> findByUserIdOrderByCreatedAtDesc(Long userId);

    @Query("SELECT s FROM Skill s WHERE s.id = :skillId AND s.user.id = :userId")
    Optional<Skill> findByIdAndUserId(@Param("skillId") Long skillId,
                                      @Param("userId")  Long userId);

    @Query("""
            SELECT COUNT(s) > 0
            FROM Skill s
            WHERE s.user.id = :userId
              AND LOWER(s.name) = LOWER(:name)
              AND s.skillType = :skillType
            """)
    boolean existsByUserIdAndNameIgnoreCaseAndSkillType(@Param("userId") Long userId,
                                                        @Param("name")   String name,
                                                        @Param("skillType") SkillType skillType);

    @Query("""
            SELECT COUNT(s) > 0
            FROM Skill s
            WHERE s.user.id = :userId
              AND LOWER(s.name) = LOWER(:name)
              AND s.skillType = :skillType
              AND s.id <> :excludeId
            """)
    boolean existsByUserIdAndNameIgnoreCaseAndSkillTypeAndIdNot(@Param("userId")    Long userId,
                                                                @Param("name")      String name,
                                                                @Param("skillType") SkillType skillType,
                                                                @Param("excludeId") Long excludeId);

    List<Skill> findByUserIdAndLevelOrderByNameAsc(Long userId, SkillLevel level);

    long countByUserId(Long userId);

    List<Skill> findByUserIdAndSkillType(Long userId, SkillType skillType);

    @Query("""
            SELECT s FROM Skill s
            JOIN FETCH s.user u
            WHERE u.id <> :currentUserId
              AND u.enabled = true
            """)
    List<Skill> findAllSkillsExceptUser(@Param("currentUserId") Long currentUserId);

    // ── NEW — used by the Search module ────────────────────────────────────

    /**
     * Same JpaSpecificationExecutor.findAll(Specification, Pageable) is used
     * directly from the service layer for the dynamic filtering — no custom
     * method needed for that part. This @EntityGraph override ensures that
     * whenever a Specification-based query runs, the owning User is fetched
     * in the SAME query via a JOIN, not lazily per-row afterward.
     *
     * This is the N+1 fix for skill search: without it, calling
     * skill.getUser().getFullName() for each of the 20 results on a page
     * would fire 20 additional SELECT statements.
     */
    @Override
    @EntityGraph(attributePaths = {"user"})
    org.springframework.data.domain.Page<Skill> findAll(
            org.springframework.data.jpa.domain.Specification<Skill> spec,
            org.springframework.data.domain.Pageable pageable);

    /**
     * Batched skill-count lookup for multiple users at once — used by user
     * search to populate `skillsCount` without firing one COUNT query per
     * result row. Returns [userId, count] pairs only for users that have
     * at least one TEACH skill; callers should default missing ids to 0.
     */
    @Query("""
            SELECT s.user.id, COUNT(s)
            FROM Skill s
            WHERE s.user.id IN :userIds
              AND s.skillType = com.talenttrade.backend.model.entity.SkillType.TEACH
            GROUP BY s.user.id
            """)
    List<Object[]> countTeachSkillsByUserIds(@Param("userIds") List<Long> userIds);

    // ── NEW — used by the Admin analytics endpoint ────────────────────────

    long countBySkillType(SkillType skillType);
}
