package com.coderev.controller;

import com.coderev.dto.*;
import com.coderev.model.User;
import com.coderev.repository.UserRepository;
import com.coderev.repository.ReviewRepository;
import com.coderev.repository.FavoriteRepository;
import com.coderev.security.JwtUtils;
import com.coderev.security.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import com.coderev.service.EmailService;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private FavoriteRepository favoriteRepository;

    @Autowired
    private PasswordEncoder encoder;

    @Autowired
    private JwtUtils jwtUtils;

    @Autowired
    private EmailService emailService;

    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@RequestBody RegisterRequest signUpRequest) {
        if (signUpRequest.getEmail() == null || signUpRequest.getEmail().trim().isEmpty() || signUpRequest.getPassword() == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Name, email, and password are required."));
        }
        if (userRepository.existsByEmail(signUpRequest.getEmail().toLowerCase().trim())) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("message", "An account with this email already exists."));
        }

        User user = new User();
        user.setName(signUpRequest.getName().trim());
        user.setEmail(signUpRequest.getEmail().toLowerCase().trim());
        user.setPassword(encoder.encode(signUpRequest.getPassword()));
        
        String assignedRole = "ROLE_USER";
        if (signUpRequest.getRole() != null && signUpRequest.getRole().equals("ROLE_ADMIN")) {
            assignedRole = "ROLE_ADMIN";
        }
        user.setRole(assignedRole);
        
        user.setCreatedAt(LocalDateTime.now());
        user.setActive(true);

        userRepository.save(user);

        // Send async welcome email so we don't block the request
        new Thread(() -> {
            emailService.sendWelcomeEmail(user.getEmail(), user.getName());
        }).start();

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(user.getEmail(), signUpRequest.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);
        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        String jwt = jwtUtils.generateToken(userDetails, user.getRole(), user.getName());

        return ResponseEntity.status(HttpStatus.CREATED).body(
                new AuthResponse("Account created successfully! Welcome aboard.", jwt, userDetails.getUser()));
    }

    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(@RequestBody LoginRequest loginRequest) {
        try {
            if (loginRequest.getEmail() == null || loginRequest.getPassword() == null) {
                return ResponseEntity.badRequest().body(Map.of("message", "Email and password are required."));
            }

            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(loginRequest.getEmail().toLowerCase().trim(), loginRequest.getPassword()));

            SecurityContextHolder.getContext().setAuthentication(authentication);
            UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
            User user = userDetails.getUser();
            
            // Update last login
            user.setLastLogin(LocalDateTime.now());
            userRepository.save(user);
            
            String jwt = jwtUtils.generateToken(userDetails, user.getRole(), user.getName());

            return ResponseEntity.ok(new AuthResponse(
                    "Welcome back, " + user.getName() + "!", jwt, user));
        } catch (org.springframework.security.authentication.BadCredentialsException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("message", "Invalid email or password."));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of(
                    "message", "Login failed due to server error: " + e.getMessage(),
                    "exception", e.getClass().getName()
                ));
        }
    }

    @GetMapping("/profile")
    public ResponseEntity<?> getUserProfile(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        User user = userDetails.getUser();
        // Fetch real stats for the user
        Map<String, Object> stats = new HashMap<>();
        Long userId = user.getId();
        
        long totalReviews = reviewRepository.countByUserId(userId);
        Double avgScore = reviewRepository.getAverageScoreByUserId(userId);
        Integer bestScore = reviewRepository.getBestScoreByUserId(userId);
        long favorites = favoriteRepository.countByUserId(userId);

        stats.put("total_reviews", totalReviews);
        stats.put("avg_score", avgScore != null ? Math.round(avgScore) : 0);
        stats.put("best_score", bestScore != null ? bestScore : 0);
        stats.put("favorites", favorites);

        // Activity Heatmap Data
        LocalDateTime oneYearAgo = LocalDateTime.now().minusDays(365);
        java.time.format.DateTimeFormatter formatter = java.time.format.DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
        String startDateStr = oneYearAgo.format(formatter);
        java.util.List<Object[]> dailyActivity = reviewRepository.getDailyActivityForLastYear(userId, startDateStr);
        
        Map<String, Long> activityMap = new HashMap<>();
        int activeDays = 0;
        int maxStreak = 0;
        int currentStreak = 0;
        long totalSubmissionsPastYear = 0;
        java.time.LocalDate previousDate = null;

        for (Object[] row : dailyActivity) {
            String dateString = row[0].toString();
            Long count = ((Number) row[1]).longValue();
            activityMap.put(dateString, count);
            
            if (count > 0) {
                activeDays++;
                totalSubmissionsPastYear += count;
                
                java.time.LocalDate currentDate = java.time.LocalDate.parse(dateString);
                if (previousDate == null || previousDate.plusDays(1).equals(currentDate)) {
                    currentStreak++;
                } else {
                    currentStreak = 1;
                }
                
                if (currentStreak > maxStreak) {
                    maxStreak = currentStreak;
                }
                previousDate = currentDate;
            }
        }

        stats.put("activity_map", activityMap);
        stats.put("active_days", activeDays);
        stats.put("max_streak", maxStreak);
        stats.put("past_year_submissions", totalSubmissionsPastYear);

        Map<String, Object> response = new HashMap<>();
        response.put("user", user);
        response.put("stats", stats);

        return ResponseEntity.ok(response);
    }

    @PutMapping("/profile")
    public ResponseEntity<?> updateUserProfile(@AuthenticationPrincipal UserDetailsImpl userDetails, @RequestBody Map<String, String> body) {
        String name = body.get("name");
        String avatar = body.get("avatar");
        if (name == null || name.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Name is required."));
        }

        User user = userRepository.findById(userDetails.getId()).orElseThrow();
        user.setName(name.trim());
        user.setAvatar(avatar);
        userRepository.save(user);

        return ResponseEntity.ok(Map.of("message", "Profile updated successfully.", "user", user));
    }

    @PutMapping("/change-password")
    public ResponseEntity<?> changePassword(@AuthenticationPrincipal UserDetailsImpl userDetails, @RequestBody PasswordRequest req) {
        User user = userRepository.findById(userDetails.getId()).orElseThrow();
        boolean wantsToChangePassword = req.getNew_password() != null && !req.getNew_password().trim().isEmpty();
        
        if (wantsToChangePassword) {
            if (req.getCurrent_password() == null || !encoder.matches(req.getCurrent_password(), user.getPassword())) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Current password is required and must be correct to change your password."));
            }
            user.setPassword(encoder.encode(req.getNew_password()));
        }
        
        if (req.getEmail() != null && !req.getEmail().trim().isEmpty()) {
            String newEmail = req.getEmail().toLowerCase().trim();
            if (userRepository.existsByEmail(newEmail) && !user.getEmail().equalsIgnoreCase(newEmail)) {
                return ResponseEntity.badRequest().body(Map.of("message", "Email is already in use."));
            }
            user.setEmail(newEmail);
        }
        
        userRepository.save(user);
        return ResponseEntity.ok(Map.of("message", "Account security settings updated successfully."));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody Map<String, String> body) {
        return ResponseEntity.ok(Map.of("message", "If an account with that email exists, a password reset link has been sent."));
    }

    @PostMapping("/avatar")
    public ResponseEntity<?> uploadAvatar(@AuthenticationPrincipal UserDetailsImpl userDetails, @RequestParam(value = "file", required = false) MultipartFile file, @RequestParam(value = "avatar", required = false) MultipartFile avatarFile) {
        System.out.println("--- Starting Avatar Upload ---");
        
        MultipartFile uploadedFile = file != null ? file : avatarFile;
        
        if (uploadedFile != null) {
            System.out.println("File object: " + uploadedFile);
            System.out.println("Original filename: " + uploadedFile.getOriginalFilename());
            System.out.println("File size: " + uploadedFile.getSize());
            System.out.println("Is empty: " + uploadedFile.isEmpty());
        }
        
        if (uploadedFile == null || uploadedFile.isEmpty()) {
            System.err.println("Upload failed: File is missing or empty.");
            return ResponseEntity.badRequest().body(Map.of("message", "File is missing or empty. Please use form-data key 'file' or 'avatar'."));
        }
        
        if (userDetails == null) {
            System.err.println("Upload failed: UserDetails is null.");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "User is not authenticated."));
        }
        
        try {
            System.out.println("Processing file: " + uploadedFile.getOriginalFilename());
            String originalFileName = uploadedFile.getOriginalFilename();
            String extension = originalFileName != null && originalFileName.contains(".") 
                ? originalFileName.substring(originalFileName.lastIndexOf(".")) 
                : ".jpg";
            String newFileName = UUID.randomUUID().toString() + extension;
            
            Path uploadPath = Paths.get("uploads", "avatars");
            System.out.println("Upload path defined as: " + uploadPath.toAbsolutePath());
            
            if (!Files.exists(uploadPath)) {
                System.out.println("Uploads directory doesn't exist. Creating...");
                Files.createDirectories(uploadPath);
            }
            
            Path filePath = uploadPath.resolve(newFileName);
            System.out.println("Saving file to: " + filePath.toAbsolutePath());
            Files.copy(uploadedFile.getInputStream(), filePath, java.nio.file.StandardCopyOption.REPLACE_EXISTING);
            
            String avatarUrl = "http://localhost:8081/uploads/avatars/" + newFileName;
            System.out.println("File saved. Avatar URL: " + avatarUrl);
            
            System.out.println("Fetching user from database with ID: " + userDetails.getId());
            User user = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new RuntimeException("User not found"));
            
            user.setAvatar(avatarUrl);
            userRepository.save(user);
            System.out.println("User updated in database successfully!");
            
            return ResponseEntity.ok(Map.of("message", "Avatar updated", "avatarUrl", avatarUrl));
        } catch (Exception e) {
            System.err.println("Exception occurred during avatar upload!");
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of(
                    "message", e.getMessage() != null ? e.getMessage() : "Unknown error",
                    "exception", e.getClass().getName()
                ));
        }
    }
}
