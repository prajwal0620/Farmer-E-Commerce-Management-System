package com.farmersystem.backend.dto.auth;

import lombok.AllArgsConstructor;
import lombok.Data;

/**
 * Response DTO for send-OTP endpoint (dev only).
 */
@Data
@AllArgsConstructor
public class OtpSendResponse {
    private String message;
    private String otp;
}