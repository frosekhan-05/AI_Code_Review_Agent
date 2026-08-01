package com.coderev.service;

import com.coderev.dto.ReviewRequest;
import com.coderev.model.Favorite;
import com.coderev.model.Report;
import com.coderev.model.Review;
import com.coderev.repository.FavoriteRepository;
import com.coderev.repository.ReportRepository;
import com.coderev.repository.ReviewRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
public class ReviewService {

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private ReportRepository reportRepository;

    @Autowired
    private FavoriteRepository favoriteRepository;

    @Autowired
    private GroqAiService groqAiService;

    private final ObjectMapper objectMapper = new ObjectMapper();

    public Map<String, Object> getDashboardStats(Long userId) {
        List<Review> reviews = reviewRepository.findByUserIdOrderByCreatedAtDesc(userId);

        int totalReviews = reviews.size();
        
        // Safely calculate average and best score avoiding NullPointerException
        double avgScore = reviews.stream()
                .filter(r -> "completed".equals(r.getStatus()))
                .mapToInt(r -> r.getScore() != null ? r.getScore() : 0)
                .average()
                .orElse(0.0);
                
        int bestScore = reviews.stream()
                .filter(r -> "completed".equals(r.getStatus()))
                .mapToInt(r -> r.getScore() != null ? r.getScore() : 0)
                .max()
                .orElse(0);

        List<Favorite> favorites = favoriteRepository.findByUserId(userId);

        Map<String, Object> stats = new HashMap<>();
        stats.put("total_reviews", totalReviews);
        stats.put("avg_score", Math.round(avgScore));
        stats.put("best_score", bestScore);

        Map<String, Object> scoreDistribution = new HashMap<>();
        long excellent = reviews.stream().filter(r -> r.getScore() != null && r.getScore() >= 90).count();
        long good = reviews.stream().filter(r -> r.getScore() != null && r.getScore() >= 75 && r.getScore() < 90).count();
        long average = reviews.stream().filter(r -> r.getScore() != null && r.getScore() >= 60 && r.getScore() < 75).count();
        long poorCritical = reviews.stream().filter(r -> r.getScore() != null && r.getScore() < 60).count();
        
        scoreDistribution.put("excellent", excellent);
        scoreDistribution.put("good", good);
        scoreDistribution.put("average", average);
        scoreDistribution.put("poor", poorCritical);
        scoreDistribution.put("critical", 0);

        List<Map<String, Object>> recentReviews = new ArrayList<>();
        List<Review> subList = reviews.subList(0, Math.min(reviews.size(), 5));
        for (Review r : subList) {
            recentReviews.add(mapReviewToResponse(r, userId));
        }

        Map<String, Object> response = new HashMap<>();
        response.put("stats", stats);
        response.put("favorites_count", favorites.size());
        response.put("recent_reviews", recentReviews);
        response.put("monthly_stats", Collections.emptyList());
        response.put("score_distribution", scoreDistribution);

        return response;
    }

    @Transactional
    public Review createReview(Long userId, ReviewRequest req) {
        if (req.getLanguage() == null || req.getSource_code() == null) {
            throw new IllegalArgumentException("Language and Source Code are required.");
        }

        Review review = new Review();
        review.setUserId(userId);
        review.setTitle(req.getTitle() != null ? req.getTitle().trim() : "Untitled Review");
        review.setLanguage(req.getLanguage().trim());
        review.setSourceCode(req.getSource_code());
        review.setDescription(req.getDescription());
        review.setStatus("pending");
        review.setScore(0);
        
        review = reviewRepository.save(review);

        try {
            String aiResponseRaw = groqAiService.analyzeCode(req.getSource_code(), req.getLanguage(), req.getDescription());
            
            Map<String, Object> parsed;
            try {
                parsed = objectMapper.readValue(aiResponseRaw, Map.class);
            } catch (Exception parseEx) {
                System.err.println("Failed to parse Groq response as JSON. Raw response:");
                System.err.println(aiResponseRaw);
                throw parseEx;
            }
            System.out.println("--- Parsed AI Response Map ---");
            System.out.println(parsed);
            
            Object scoreObj = parsed.get("score");
            Integer score = 50;
            if (scoreObj instanceof Number) {
                score = ((Number) scoreObj).intValue();
            } else if (scoreObj instanceof String) {
                try { score = Integer.parseInt((String) scoreObj); } catch (Exception e) {}
            }
            
            String rating = (String) parsed.getOrDefault("rating", "Average");
            String overallComplexity = (String) parsed.getOrDefault("overall_complexity", "Medium");
            String summary = (String) parsed.getOrDefault("summary", "");
            String fixedCode = (String) parsed.getOrDefault("fixed_code", req.getSource_code());
            Object bugCountObj = parsed.get("bug_count");
            Integer bugCount = 0;
            if (bugCountObj instanceof Number) bugCount = ((Number) bugCountObj).intValue();
            else if (bugCountObj instanceof String) try { bugCount = Integer.parseInt((String) bugCountObj); } catch(Exception e) {}

            Object warningCountObj = parsed.get("warning_count");
            Integer warningCount = 0;
            if (warningCountObj instanceof Number) warningCount = ((Number) warningCountObj).intValue();
            else if (warningCountObj instanceof String) try { warningCount = Integer.parseInt((String) warningCountObj); } catch(Exception e) {}

            review.setReviewResult(aiResponseRaw);
            review.setScore(score != null ? score : 0);
            review.setRating(rating);
            review.setStatus("completed");
            reviewRepository.save(review);

            Report report = new Report();
            report.setReviewId(review.getId());
            report.setBugs(parsed.get("bugs") != null ? objectMapper.writeValueAsString(parsed.get("bugs")) : "[]");
            report.setWarnings(parsed.get("quality_issues") != null ? objectMapper.writeValueAsString(parsed.get("quality_issues")) : "[]");
            report.setSuggestions(parsed.get("suggestions") != null ? objectMapper.writeValueAsString(parsed.get("suggestions")) : "[]");
            report.setSecurityIssues(parsed.get("security_issues") != null ? objectMapper.writeValueAsString(parsed.get("security_issues")) : "[]");
            report.setPerformanceIssues(parsed.get("performance_issues") != null ? objectMapper.writeValueAsString(parsed.get("performance_issues")) : "[]");
            report.setQualityIssues(parsed.get("quality_issues") != null ? objectMapper.writeValueAsString(parsed.get("quality_issues")) : "[]");
            report.setSummary(summary);
            report.setFixedCode(fixedCode);
            report.setComplexity(overallComplexity);
            
            // Complexity Analysis
            Object timeComplexityObj = parsed.get("timeComplexity");
            if (timeComplexityObj != null) {
                report.setTimeComplexity(objectMapper.writeValueAsString(timeComplexityObj));
            } else {
                report.setTimeComplexity("{\"best\":\"Unknown\",\"average\":\"Unknown\",\"worst\":\"Unknown\"}");
            }
            
            String spaceComplexity = (String) parsed.getOrDefault("spaceComplexity", "Unknown");
            report.setSpaceComplexity(spaceComplexity);
            
            String complexityExplanation = (String) parsed.getOrDefault("complexityExplanation", "No explanation provided.");
            report.setComplexityExplanation(complexityExplanation);
            
            report.setBugCount(bugCount);
            report.setWarningCount(warningCount);
            reportRepository.save(report);

            return review;
        } catch (Exception e) {
            System.err.println("AI Service Error during createReview: " + e.getMessage());
            try {
                java.io.PrintWriter pw = new java.io.PrintWriter(new java.io.FileWriter("d:/project/AI_Code_Review_Agent/backend/error.log", true));
                pw.println("Error at " + new java.util.Date());
                e.printStackTrace(pw);
                pw.close();
            } catch(Exception ignored) {}
            review.setStatus("pending_ai");
            review.setScore(0); // Ensure score is not null on failure
            reviewRepository.save(review);
            return review; // Return gracefully instead of throwing Exception
        }
    }

    public List<Map<String, Object>> getReviews(Long userId) {
        List<Review> reviews = reviewRepository.findByUserIdOrderByCreatedAtDesc(userId);
        List<Map<String, Object>> result = new ArrayList<>();
        for (Review r : reviews) {
            result.add(mapReviewToResponse(r, userId));
        }
        return result;
    }

    public Map<String, Object> getReviewById(Long userId, Long id) {
        Review review = reviewRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new RuntimeException("Review not found."));

        Report report = reportRepository.findByReviewId(id).orElse(new Report());

        Map<String, Object> response = new HashMap<>();
        response.put("id", review.getId());
        response.put("title", review.getTitle());
        response.put("language", review.getLanguage());
        response.put("score", review.getScore() != null ? review.getScore() : 0);
        response.put("rating", review.getRating());
        response.put("status", review.getStatus());
        response.put("description", review.getDescription());
        response.put("source_code", review.getSourceCode());
        response.put("review_result", review.getReviewResult());
        response.put("created_at", review.getCreatedAt());
        response.put("is_favorite", favoriteRepository.existsByUserIdAndReviewId(userId, id));

        response.put("bugs", report.getBugs());
        response.put("warnings", report.getWarnings());
        response.put("suggestions", report.getSuggestions());
        response.put("security_issues", report.getSecurityIssues());
        response.put("performance_issues", report.getPerformanceIssues());
        response.put("quality_issues", report.getQualityIssues());
        response.put("summary", report.getSummary());
        response.put("fixed_code", report.getFixedCode());
        response.put("complexity", report.getComplexity());
        response.put("bug_count", report.getBugCount());
        response.put("warning_count", report.getWarningCount());
        response.put("time_complexity", report.getTimeComplexity());
        response.put("space_complexity", report.getSpaceComplexity());
        response.put("complexity_explanation", report.getComplexityExplanation());

        return response;
    }

    @Transactional
    public void deleteReview(Long userId, Long id) {
        reviewRepository.deleteByIdAndUserId(id, userId);
    }

    @Transactional
    public Map<String, Object> toggleFavorite(Long userId, Long id) {
        Optional<Favorite> fav = favoriteRepository.findByUserIdAndReviewId(userId, id);
        if (fav.isPresent()) {
            favoriteRepository.delete(fav.get());
            return Map.of("message", "Removed from favorites.", "is_favorite", false);
        } else {
            Favorite favorite = new Favorite();
            favorite.setUserId(userId);
            favorite.setReviewId(id);
            favoriteRepository.save(favorite);
            return Map.of("message", "Added to favorites!", "is_favorite", true);
        }
    }

    public List<Map<String, Object>> getFavorites(Long userId) {
        List<Favorite> favorites = favoriteRepository.findByUserId(userId);
        List<Map<String, Object>> result = new ArrayList<>();
        for (Favorite f : favorites) {
            reviewRepository.findById(f.getReviewId()).ifPresent(r -> {
                Map<String, Object> map = mapReviewToResponse(r, userId);
                map.put("is_favorite", 1);
                result.add(map);
            });
        }
        return result;
    }

    public List<Map<String, Object>> searchReviews(Long userId, String language, String rating, Integer scoreMin, Integer scoreMax, String keyword) {
        List<Review> reviews = reviewRepository.searchReviews(userId, language, rating, scoreMin, scoreMax, keyword);
        List<Map<String, Object>> result = new ArrayList<>();
        for (Review r : reviews) {
            result.add(mapReviewToResponse(r, userId));
        }
        return result;
    }
    
    private Map<String, Object> mapReviewToResponse(Review r, Long userId) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", r.getId());
        map.put("title", r.getTitle());
        map.put("language", r.getLanguage());
        map.put("score", r.getScore() != null ? r.getScore() : 0);
        map.put("rating", r.getRating() != null ? r.getRating() : "N/A");
        map.put("status", r.getStatus() != null ? r.getStatus() : "pending");
        map.put("description", r.getDescription());
        map.put("created_at", r.getCreatedAt()); 
        map.put("is_favorite", favoriteRepository.existsByUserIdAndReviewId(userId, r.getId()) ? 1 : 0);
        return map;
    }
}
