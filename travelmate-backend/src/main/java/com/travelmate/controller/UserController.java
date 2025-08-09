
package com.travelmate.controller;
import com.travelmate.model.User;
import com.travelmate.dto.EditProfileRequest;
import com.travelmate.dto.UserProfileResponse;
import com.travelmate.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.*;
import com.travelmate.dto.ChangePasswordRequest;
import java.util.List;
import org.springframework.web.multipart.MultipartFile;

@RestController
@CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000", "http://localhost:5173", "http://127.0.0.1:5173"})
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    public List<User> getAllUsers() {
        return userService.getAllUsers();
    }

    @PostMapping
    public User createUser(@RequestBody User user) {
        return userService.createUser(user);
    }
    
    
    @GetMapping("/check-username")
    public boolean isUsernameTaken(@RequestParam String username) {
        return userService.isUsernameTaken(username);
    }
    
    @GetMapping("/{userId}/profile")
    public ResponseEntity<UserProfileResponse> getUserProfile(@PathVariable Long userId) {
        UserProfileResponse userProfile = userService.getUserProfile(userId);
        return ResponseEntity.ok(userProfile);
    }
    @GetMapping("/profile/{username}")
public ResponseEntity<UserProfileResponse> getUserProfileByUsername(@PathVariable String username) {
    UserProfileResponse userProfile = userService.getUserProfileByUsername(username);
    return ResponseEntity.ok(userProfile);
}
    @PutMapping("/{userId}/change-password")
    public ResponseEntity<Map<String, String>> changePassword(
            @PathVariable Long userId,
            @RequestBody ChangePasswordRequest request) {
        
        userService.changePassword(userId, request);
        
        Map<String, String> response = new HashMap<>();
        response.put("message", "Password changed successfully");
        return ResponseEntity.ok(response);
    }
    @PutMapping("/{userId}/editprofile")
    public ResponseEntity<UserProfileResponse> editProfile(
            @PathVariable Long userId,
            @RequestBody EditProfileRequest request) {  // Removed @Valid here
        UserProfileResponse updatedProfile = userService.updateUserProfile(userId, request);
        return ResponseEntity.ok(updatedProfile);
    }
    @DeleteMapping("/{userId}")
    public ResponseEntity<Map<String, String>> deleteUser(@PathVariable Long userId) {
        userService.deleteUser(userId);
        
        Map<String, String> response = new HashMap<>();
        response.put("message", "Account deleted successfully");
        return ResponseEntity.ok(response);
    }
   @PostMapping("/{userId}/upload-profile-image")
public ResponseEntity<Map<String, String>> uploadProfileImage(
        @PathVariable Long userId,
        @RequestParam("profileImage") MultipartFile file) {
    
    try {
        // Validate file
        if (file.isEmpty()) {
            throw new IllegalArgumentException("File is empty");
        }
        
        // Validate file type
        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new IllegalArgumentException("File must be an image");
        }
        
        // Validate file size (5MB max)
        if (file.getSize() > 5 * 1024 * 1024) {
            throw new IllegalArgumentException("File size must be less than 5MB");
        }
        
        // Save file and get URL (implement this method in UserService)
        String imageUrl = userService.saveProfileImage(userId, file);
        
        Map<String, String> response = new HashMap<>();
        response.put("profileImageUrl", imageUrl);
        return ResponseEntity.ok(response);
        
    } catch (Exception e) {
        Map<String, String> errorResponse = new HashMap<>();
        errorResponse.put("error", e.getMessage());
        return ResponseEntity.badRequest().body(errorResponse);
    }
}
}
