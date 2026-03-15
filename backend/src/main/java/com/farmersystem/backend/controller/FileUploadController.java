package com.farmersystem.backend.controller;

import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

/**
 * Simple image upload endpoint:
 * POST /api/farmers/{farmerId}/upload-image
 * FormData: file=<MultipartFile>
 * Response: { "imageUrl": "/uploads/filename.jpg" }
 */
@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class FileUploadController {

    private final Path uploadDir = Paths.get("uploads");

    @PostConstruct
    public void init() throws IOException {
        // Ensure directory exists
        if (!Files.exists(uploadDir)) {
            Files.createDirectories(uploadDir);
        }
    }

    @PostMapping("/farmers/{farmerId}/upload-image")
    public ResponseEntity<Map<String, String>> uploadImage(
            @PathVariable("farmerId") Long farmerId,
            @RequestParam("file") MultipartFile file
    ) throws IOException {
        if (file.isEmpty()) {
            throw new RuntimeException("File is empty");
        }

        // Generate safe filename
        String original = file.getOriginalFilename();
        String ext = "";
        if (original != null && original.contains(".")) {
            ext = original.substring(original.lastIndexOf("."));
        }
        String filename = "farmer_" + farmerId + "_" + UUID.randomUUID() + ext;

        Path target = uploadDir.resolve(filename);
        Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);

        // URL that frontend can use in <Image src={...}>
        String imageUrl = "/uploads/" + filename;

        Map<String, String> body = new HashMap<>();
        body.put("imageUrl", imageUrl);

        return ResponseEntity.ok(body);
    }
}