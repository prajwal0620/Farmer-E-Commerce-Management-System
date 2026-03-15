package com.farmersystem.backend.dto.auth;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class FarmerForgotPasswordRequest {

    @NotBlank
    private String phone;

    @NotBlank
    private String otp;

    @NotBlank
    private String newPassword;
}