package com.coderev.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class UserAnalyticsDTO {
    private Long id;
    private String name;
    private String email;
    private String role;
    private String avatar;
    private LocalDateTime createdAt;
    private LocalDateTime lastLogin;
    private boolean active;
    
    private long totalReviews;
    private long favoriteReviews;
    private Integer averageScore;
    private Integer bestScore;
    private String mostUsedLanguage;
}
