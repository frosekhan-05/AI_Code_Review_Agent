package com.coderev.repository;

import com.coderev.model.Favorite;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface FavoriteRepository extends JpaRepository<Favorite, Long> {
    Optional<Favorite> findByUserIdAndReviewId(Long userId, Long reviewId);
    List<Favorite> findByUserId(Long userId);
    boolean existsByUserIdAndReviewId(Long userId, Long reviewId);
    long countByUserId(Long userId);
    void deleteByUserId(Long userId);

    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.data.jpa.repository.Query("DELETE FROM Favorite f WHERE f.reviewId IN (SELECT r.id FROM Review r WHERE r.userId = :userId)")
    void deleteByReviewOwnerId(Long userId);
}
