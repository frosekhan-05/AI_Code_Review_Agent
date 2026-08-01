package com.coderev.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class DashboardStatsDTO {
    private long totalRegisteredUsers;
    private long totalActiveUsers;
    private long totalCodeReviews;
    private long totalFavoriteReviews;
    private long totalProgrammingLanguages;
    private long totalAiReviews;
    private long todaysNewUsers;
    private long todaysCodeReviews;
}
