package com.farmersystem.backend.service;

import com.farmersystem.backend.dto.auth.*;

public interface AuthService {

    /**
     * Send OTP for new farmer registration.
     * Returns OTP (for development/debug only).
     */
    String sendRegistrationOtp(String phone);

    /**
     * Send OTP for farmer forgot‑password flow.
     * Returns OTP (for development/debug only).
     */
    String sendForgotPasswordOtp(String phone);

    /**
     * Reset farmer password using OTP.
     */
    void resetFarmerPassword(FarmerForgotPasswordRequest request);

    AuthResponse registerFarmer(FarmerRegisterRequest request);

    AuthResponse loginFarmer(FarmerLoginRequest request);

    AuthResponse loginAdmin(AdminLoginRequest request);
}