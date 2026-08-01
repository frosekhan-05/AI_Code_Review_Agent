package com.coderev.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;
import org.hibernate.annotations.ColumnDefault;

@Entity
@Table(name = "reviews")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Review {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    private String title = "Untitled Review";

    @Column(nullable = false, length = 50)
    private String language;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "source_code", nullable = false, columnDefinition = "LONGTEXT")
    private String sourceCode;

    @Column(name = "review_result", columnDefinition = "JSON")
    private String reviewResult; // Store raw JSON string representation

    @ColumnDefault("0")
    private Integer score = 0;

    @Column(length = 50)
    private String rating = "N/A";

    @Column(nullable = false)
    private String status = "pending"; // "pending", "completed", "failed"

    @Column(name = "created_at", insertable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", insertable = false, updatable = false)
    private LocalDateTime updatedAt;
}
