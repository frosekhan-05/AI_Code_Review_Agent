package com.coderev.service;

import com.coderev.dto.*;
import com.coderev.model.User;
import com.coderev.model.Review;
import com.coderev.repository.FavoriteRepository;
import com.coderev.repository.ReviewRepository;
import com.coderev.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import java.util.Comparator;

@Service
public class AdminService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private FavoriteRepository favoriteRepository;

    public DashboardStatsDTO getDashboardStats() {
        return new DashboardStatsDTO(
            userRepository.count(),
            userRepository.countByActiveTrue(),
            reviewRepository.count(),
            favoriteRepository.count(),
            reviewRepository.countDistinctLanguages(),
            reviewRepository.count(), // AI reviews is same as total reviews
            userRepository.countTodaysNewUsers(),
            reviewRepository.countTodaysReviews()
        );
    }

    public Page<UserAnalyticsDTO> getUsersWithAnalytics(String search, Pageable pageable) {
        Page<User> usersPage;
        if (search != null && !search.trim().isEmpty()) {
            usersPage = userRepository.searchUsers(search, pageable);
        } else {
            usersPage = userRepository.findAll(pageable);
        }

        List<UserAnalyticsDTO> dtoList = usersPage.getContent().stream().map(user -> {
            Long userId = user.getId();
            long totalReviews = reviewRepository.countByUserId(userId);
            long favorites = favoriteRepository.countByUserId(userId);
            Double avgScore = reviewRepository.getAverageScoreByUserId(userId);
            Integer bestScore = reviewRepository.getBestScoreByUserId(userId);
            String mostUsedLanguage = reviewRepository.getMostUsedLanguageByUserId(userId);

            return new UserAnalyticsDTO(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole(),
                user.getAvatar(),
                user.getCreatedAt(),
                user.getLastLogin(),
                user.isActive(),
                totalReviews,
                favorites,
                avgScore != null ? (int) Math.round(avgScore) : 0,
                bestScore != null ? bestScore : 0,
                mostUsedLanguage != null ? mostUsedLanguage : "N/A"
            );
        }).collect(Collectors.toList());

        return new PageImpl<>(dtoList, pageable, usersPage.getTotalElements());
    }

    public UserAnalyticsDTO getUserAnalytics(Long id) {
        User user = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
        Long userId = user.getId();
        long totalReviews = reviewRepository.countByUserId(userId);
        long favorites = favoriteRepository.countByUserId(userId);
        Double avgScore = reviewRepository.getAverageScoreByUserId(userId);
        Integer bestScore = reviewRepository.getBestScoreByUserId(userId);
        String mostUsedLanguage = reviewRepository.getMostUsedLanguageByUserId(userId);

        return new UserAnalyticsDTO(
            user.getId(),
            user.getName(),
            user.getEmail(),
            user.getRole(),
            user.getAvatar(),
            user.getCreatedAt(),
            user.getLastLogin(),
            user.isActive(),
            totalReviews,
            favorites,
            avgScore != null ? (int) Math.round(avgScore) : 0,
            bestScore != null ? bestScore : 0,
            mostUsedLanguage != null ? mostUsedLanguage : "N/A"
        );
    }

    public List<LeaderboardDTO> getLeaderboard() {
        // Fetch all users to rank them (this could be optimized with native queries)
        List<User> allUsers = userRepository.findAll();
        
        List<LeaderboardDTO> leaderboard = new ArrayList<>();
        
        for (User user : allUsers) {
            long totalReviews = reviewRepository.countByUserId(user.getId());
            if (totalReviews > 0) {
                Double avgScore = reviewRepository.getAverageScoreByUserId(user.getId());
                Integer bestScore = reviewRepository.getBestScoreByUserId(user.getId());
                long languagesUsed = reviewRepository.countLanguagesByUserId(user.getId());
                
                leaderboard.add(new LeaderboardDTO(
                    0, // Rank will be assigned after sorting
                    user.getId(),
                    user.getName(),
                    user.getAvatar(),
                    totalReviews,
                    avgScore != null ? (int) Math.round(avgScore) : 0,
                    bestScore != null ? bestScore : 0,
                    languagesUsed
                ));
            }
        }
        
        // Sort by total reviews DESC
        leaderboard.sort(Comparator.comparing(LeaderboardDTO::getTotalReviews).reversed());
        
        // Limit to top 10 and assign ranks
        List<LeaderboardDTO> top10 = leaderboard.stream().limit(10).collect(Collectors.toList());
        for (int i = 0; i < top10.size(); i++) {
            top10.get(i).setRank(i + 1);
        }
        
        return top10;
    }
}
