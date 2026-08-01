package com.coderev.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class LeaderboardDTO {
    private int rank;
    private Long id;
    private String name;
    private String avatar;
    private long totalReviews;
    private Integer averageScore;
    private Integer bestScore;
    private long languagesUsed;
}
