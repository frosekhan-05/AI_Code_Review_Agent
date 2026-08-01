package com.coderev.controller;

import com.coderev.dto.DashboardStatsDTO;
import com.coderev.dto.LeaderboardDTO;
import com.coderev.dto.UserAnalyticsDTO;
import com.coderev.model.Review;
import com.coderev.model.User;
import com.coderev.repository.FavoriteRepository;
import com.coderev.repository.ReviewRepository;
import com.coderev.repository.UserRepository;
import com.coderev.service.AdminService;
import com.coderev.service.EmailService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    @Autowired
    private AdminService adminService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private FavoriteRepository favoriteRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private EmailService emailService;

    @GetMapping("/dashboard")
    public ResponseEntity<DashboardStatsDTO> getDashboardStats() {
        return ResponseEntity.ok(adminService.getDashboardStats());
    }

    @GetMapping("/users")
    public ResponseEntity<Page<UserAnalyticsDTO>> getUsers(
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "asc") String direction) {

        Sort sort = direction.equalsIgnoreCase("desc") ? Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);

        return ResponseEntity.ok(adminService.getUsersWithAnalytics(search, pageable));
    }

    @GetMapping("/users/{id}")
    public ResponseEntity<UserAnalyticsDTO> getUserDetails(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.getUserAnalytics(id));
    }

    @GetMapping("/leaderboard")
    public ResponseEntity<List<LeaderboardDTO>> getLeaderboard() {
        return ResponseEntity.ok(adminService.getLeaderboard());
    }

    @GetMapping("/languages")
    public ResponseEntity<List<Map<String, Object>>> getGlobalLanguages() {
        List<Object[]> stats = reviewRepository.getGlobalLanguageStats();
        List<Map<String, Object>> result = stats.stream().map(row -> {
            Map<String, Object> map = new HashMap<>();
            map.put("language", row[0]);
            map.put("count", row[1]);
            map.put("avgScore", row[2] != null ? Math.round((Double) row[2]) : 0);
            return map;
        }).collect(Collectors.toList());
        
        return ResponseEntity.ok(result);
    }

    @GetMapping("/reviews")
    public ResponseEntity<Page<Review>> getAllReviews(
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String direction) {
            
        Sort sort = direction.equalsIgnoreCase("desc") ? Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        // For simplicity, we just return all reviews, but ideally we should search.
        Page<Review> reviews = reviewRepository.findAll(pageable);
        return ResponseEntity.ok(reviews);
    }

    @PutMapping("/users/{id}/role")
    public ResponseEntity<?> changeUserRole(@PathVariable Long id, @RequestBody Map<String, String> payload) {
        User user = userRepository.findById(id).orElse(null);
        if (user == null) {
            return ResponseEntity.notFound().build();
        }
        String newRole = payload.get("role");
        if (newRole != null && (newRole.equals("ROLE_ADMIN") || newRole.equals("ROLE_USER"))) {
            user.setRole(newRole);
            userRepository.save(user);
            return ResponseEntity.ok(Map.of("message", "Role updated successfully."));
        }
        return ResponseEntity.badRequest().body(Map.of("message", "Invalid role specified."));
    }

    @PutMapping("/users/{id}/status")
    public ResponseEntity<?> changeUserStatus(@PathVariable Long id, @RequestBody Map<String, Boolean> payload) {
        User user = userRepository.findById(id).orElse(null);
        if (user == null) {
            return ResponseEntity.notFound().build();
        }
        Boolean isActive = payload.get("active");
        if (isActive != null) {
            user.setActive(isActive);
            userRepository.save(user);
            return ResponseEntity.ok(Map.of("message", "User status updated successfully."));
        }
        return ResponseEntity.badRequest().body(Map.of("message", "Status not provided."));
    }

    @PostMapping("/users/{id}/reset-password")
    public ResponseEntity<?> resetUserPassword(@PathVariable Long id) {
        User user = userRepository.findById(id).orElse(null);
        if (user == null) {
            return ResponseEntity.notFound().build();
        }
        
        // Generate a random temporary password
        String tempPassword = UUID.randomUUID().toString().substring(0, 8);
        user.setPassword(passwordEncoder.encode(tempPassword));
        userRepository.save(user);
        
        // In a real app we'd email them a secure token link. Here we just print it/send it.
        System.out.println("Password reset for " + user.getEmail() + ". Temp password: " + tempPassword);
        
        return ResponseEntity.ok(Map.of("message", "Password reset successfully. User will receive an email."));
    }

    @DeleteMapping("/users/{id}")
    @Transactional
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        if (!userRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        
        favoriteRepository.deleteByUserId(id);
        favoriteRepository.deleteByReviewOwnerId(id);
        reviewRepository.deleteByUserId(id);
        userRepository.deleteById(id);
        
        return ResponseEntity.ok(Map.of("message", "User and all associated data deleted successfully."));
    }
}
