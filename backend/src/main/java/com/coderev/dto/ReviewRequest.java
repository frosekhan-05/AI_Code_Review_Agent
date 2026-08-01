package com.coderev.dto;

import lombok.Data;

@Data
public class ReviewRequest {
    private String title;
    private String language;
    private String source_code;
    private String description;
}
