package com.farmersystem.backend.dto.auth;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class FarmerLoginRequest {
    @NotBlank
    private String phone;
    @NotBlank
    private String password;
}