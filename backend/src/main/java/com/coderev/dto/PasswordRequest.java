package com.coderev.dto;

import lombok.Data;

@Data
public class PasswordRequest {
    private String current_password;
    private String new_password;
    private String email;
}
