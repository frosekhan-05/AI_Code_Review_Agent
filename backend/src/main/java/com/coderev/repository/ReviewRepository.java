package com.coderev.repository;

import com.coderev.model.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findByUserIdOrderByCreatedAtDesc(Long userId);
    Optional<Review> findByIdAndUserId(Long id, Long userId);
    void deleteByIdAndUserId(Long id, Long userId);
    void deleteByUserId(Long userId);
    long countByUserId(Long userId);

    @Query("SELECT AVG(r.score) FROM Review r WHERE r.userId = :userId AND r.status = 'completed'")
    Double getAverageScoreByUserId(@Param("userId") Long userId);

    @Query("SELECT MAX(r.score) FROM Review r WHERE r.userId = :userId AND r.status = 'completed'")
    Integer getBestScoreByUserId(@Param("userId") Long userId);

    @Query("SELECT r FROM Review r WHERE r.userId = :userId AND " +
           "(:language IS NULL OR r.language = :language) AND " +
           "(:rating IS NULL OR r.rating = :rating) AND " +
           "(:scoreMin IS NULL OR r.score >= :scoreMin) AND " +
           "(:scoreMax IS NULL OR r.score <= :scoreMax) AND " +
           "(:keyword IS NULL OR LOWER(r.title) LIKE LOWER(CONCAT('%', :keyword, '%')) OR LOWER(r.description) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    List<Review> searchReviews(
        @Param("userId") Long userId,
        @Param("language") String language,
        @Param("rating") String rating,
        @Param("scoreMin") Integer scoreMin,
        @Param("scoreMax") Integer scoreMax,
        @Param("keyword") String keyword
    );

    @Query("SELECT r.language, COUNT(r), AVG(r.score) FROM Review r WHERE r.userId = :userId AND r.status = 'completed' GROUP BY r.language")
    List<Object[]> getLanguageStatsByUserId(@Param("userId") Long userId);

    @Query("SELECT r.language, COUNT(r), AVG(r.score) FROM Review r GROUP BY r.language")
    List<Object[]> getGlobalLanguageStats();

    @Query("SELECT COUNT(DISTINCT r.language) FROM Review r")
    long countDistinctLanguages();

    @Query("SELECT COUNT(r) FROM Review r WHERE DATE(r.createdAt) = CURRENT_DATE")
    long countTodaysReviews();

    @Query(value = "SELECT language FROM reviews WHERE user_id = :userId GROUP BY language ORDER BY COUNT(*) DESC LIMIT 1", nativeQuery = true)
    String getMostUsedLanguageByUserId(@Param("userId") Long userId);

    @Query(value = "SELECT COUNT(DISTINCT language) FROM reviews WHERE user_id = :userId", nativeQuery = true)
    long countLanguagesByUserId(@Param("userId") Long userId);

    @Query(value = "SELECT DATE(created_at) as activity_date, COUNT(*) as activity_count FROM reviews WHERE user_id = :userId AND created_at >= :startDate GROUP BY activity_date ORDER BY activity_date ASC", nativeQuery = true)
    List<Object[]> getDailyActivityForLastYear(@Param("userId") Long userId, @Param("startDate") String startDate);

    @Query(value = "SELECT DATE(created_at) as activity_date, COUNT(*) as activity_count FROM reviews WHERE created_at >= :startDate GROUP BY activity_date ORDER BY activity_date ASC", nativeQuery = true)
    List<Object[]> getGlobalDailyActivity(@Param("startDate") String startDate);
}
