package com.coderev.controller;

import com.coderev.dto.ReviewRequest;
import com.coderev.security.UserDetailsImpl;
import com.coderev.service.ReviewService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import java.util.Map;

@RestController
@RequestMapping("/api/reviews")
public class ReviewController {

    private static final Logger logger = LoggerFactory.getLogger(ReviewController.class);

    @Autowired
    private ReviewService reviewService;

    @GetMapping("/dashboard")
    public ResponseEntity<?> getDashboardStats(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        return ResponseEntity.ok(reviewService.getDashboardStats(userDetails.getId()));
    }

    @PostMapping
    public ResponseEntity<?> createReview(@AuthenticationPrincipal UserDetailsImpl userDetails, @RequestBody ReviewRequest req) {
        try {
            com.coderev.model.Review review = reviewService.createReview(userDetails.getId(), req);
            if ("pending_ai".equals(review.getStatus())) {
                return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                    "review", review,
                    "message", "Review saved successfully, but AI analysis is delayed due to high demand or quota limits. It will be analyzed shortly."
                ));
            }
            return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("review", review));
        } catch (IllegalArgumentException e) {
            logger.warn("Validation error creating review: {}", e.getMessage());
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            logger.error("Error creating review: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of(
                "message", e.getMessage(), 
                "error", "Failed to process AI review"
            ));
        }
    }

    @GetMapping
    public ResponseEntity<?> getReviews(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        return ResponseEntity.ok(Map.of("reviews", reviewService.getReviews(userDetails.getId())));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getReview(@AuthenticationPrincipal UserDetailsImpl userDetails, @PathVariable Long id) {
        try {
            return ResponseEntity.ok(Map.of("review", reviewService.getReviewById(userDetails.getId(), id)));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteReview(@AuthenticationPrincipal UserDetailsImpl userDetails, @PathVariable Long id) {
        reviewService.deleteReview(userDetails.getId(), id);
        return ResponseEntity.ok(Map.of("message", "Review deleted successfully."));
    }

    @PostMapping("/{id}/favorite")
    public ResponseEntity<?> toggleFavorite(@AuthenticationPrincipal UserDetailsImpl userDetails, @PathVariable Long id) {
        return ResponseEntity.ok(reviewService.toggleFavorite(userDetails.getId(), id));
    }

    @GetMapping("/favorites")
    public ResponseEntity<?> getFavorites(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        return ResponseEntity.ok(Map.of("reviews", reviewService.getFavorites(userDetails.getId())));
    }

    @GetMapping("/search")
    public ResponseEntity<?> searchReviews(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @RequestParam(required = false) String language,
            @RequestParam(required = false) String rating,
            @RequestParam(required = false) Integer scoreMin,
            @RequestParam(required = false) Integer scoreMax,
            @RequestParam(required = false) String keyword) {
        
        return ResponseEntity.ok(Map.of("reviews", reviewService.searchReviews(userDetails.getId(), language, rating, scoreMin, scoreMax, keyword)));
    }
}
