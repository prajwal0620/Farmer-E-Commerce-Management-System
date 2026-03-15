package com.farmersystem.backend.controller;

import com.farmersystem.backend.dto.auth.*;
import com.farmersystem.backend.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * Authentication endpoints:
 * - Farmer OTP (register + forgot-password)
 * - Farmer register/login
 * - Admin login
 */
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AuthController {

    private final AuthService authService;

    // ---------- REGISTRATION OTP ----------

    @PostMapping("/farmer/send-otp")
    public ResponseEntity<OtpSendResponse> sendRegisterOtp(
            @RequestParam("phone") String phone
    ) {
        String otp = authService.sendRegistrationOtp(phone);
        return ResponseEntity.ok(new OtpSendResponse("OTP sent", otp));
    }

    // ---------- FORGOT PASSWORD OTP ----------

    @PostMapping("/farmer/forgot-password/send-otp")
    public ResponseEntity<OtpSendResponse> sendForgotPasswordOtp(
            @RequestParam("phone") String phone
    ) {
        String otp = authService.sendForgotPasswordOtp(phone);
        return ResponseEntity.ok(new OtpSendResponse("OTP sent", otp));
    }

    @PostMapping("/farmer/forgot-password/reset")
    public ResponseEntity<Void> resetFarmerPassword(
            @Valid @RequestBody FarmerForgotPasswordRequest request
    ) {
        authService.resetFarmerPassword(request);
        return ResponseEntity.ok().build();
    }

    // ---------- REGISTER / LOGIN ----------

    @PostMapping("/farmer/register")
    public ResponseEntity<AuthResponse> registerFarmer(
            @Valid @RequestBody FarmerRegisterRequest request
    ) {
        return ResponseEntity.ok(authService.registerFarmer(request));
    }

    @PostMapping("/farmer/login")
    public ResponseEntity<AuthResponse> loginFarmer(
            @Valid @RequestBody FarmerLoginRequest request
    ) {
        return ResponseEntity.ok(authService.loginFarmer(request));
    }

    @PostMapping("/admin/login")
    public ResponseEntity<AuthResponse> loginAdmin(
            @Valid @RequestBody AdminLoginRequest request
    ) {
        return ResponseEntity.ok(authService.loginAdmin(request));
    }
}