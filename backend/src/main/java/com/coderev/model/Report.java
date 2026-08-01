package com.coderev.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "reports")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Report {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "review_id", nullable = false, unique = true)
    private Long reviewId;

    @Column(columnDefinition = "JSON")
    private String bugs;

    @Column(columnDefinition = "JSON")
    private String warnings;

    @Column(columnDefinition = "JSON")
    private String suggestions;

    @Column(name = "security_issues", columnDefinition = "JSON")
    private String securityIssues;

    @Column(name = "performance_issues", columnDefinition = "JSON")
    private String performanceIssues;

    @Column(name = "quality_issues", columnDefinition = "JSON")
    private String qualityIssues;

    @Column(columnDefinition = "TEXT")
    private String summary;

    @Column(name = "fixed_code", columnDefinition = "LONGTEXT")
    private String fixedCode;

    @Column(length = 50)
    private String complexity;

    @Column(name = "time_complexity", columnDefinition = "JSON")
    private String timeComplexity;

    @Column(name = "space_complexity", length = 100)
    private String spaceComplexity;

    @Column(name = "complexity_explanation", columnDefinition = "TEXT")
    private String complexityExplanation;

    @Column(name = "bug_count")
    private Integer bugCount = 0;

    @Column(name = "warning_count")
    private Integer warningCount = 0;

    @Column(name = "created_at", insertable = false, updatable = false)
    private LocalDateTime createdAt;
}
