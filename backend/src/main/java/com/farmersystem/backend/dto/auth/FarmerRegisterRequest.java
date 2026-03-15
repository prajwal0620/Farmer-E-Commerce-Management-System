package com.farmersystem.backend.dto.auth;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class FarmerRegisterRequest {
    @NotBlank
    private String name;
    @NotBlank
    private String phone;
    private String village;
    private String district;
    private String state;
    @NotBlank
    private String password;
    @NotBlank
    private String otp;
}