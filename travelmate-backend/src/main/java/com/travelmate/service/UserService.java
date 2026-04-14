package com.travelmate.service;

import com.travelmate.dto.ChangePasswordRequest;
import com.travelmate.dto.EditProfileRequest;
import com.travelmate.dto.UserProfileResponse;
import com.travelmate.exception.ResourceNotFoundException;
import com.travelmate.exception.DuplicateResourceException;
import com.travelmate.model.User;
import com.travelmate.model.Journey;
import com.travelmate.repository.UserRepository;
import com.travelmate.repository.JourneyRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.travelmate.repository.JourneyPhotoRepository;
import com.travelmate.repository.ShareLinkRepository;
import com.travelmate.exception.InvalidPasswordException;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.core.env.Environment;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.io.IOException;
// import org.springframework.transaction.annotation.Modifying;

import com.travelmate.model.PasswordResetToken;
import com.travelmate.repository.PasswordResetTokenRepository;
import java.time.LocalDateTime;
import java.util.UUID;
import java.util.List;
@Service
public class UserService {

    @Value("${app.frontend.url}")
    private String frontendUrl;

    @Autowired
private EmailService emailService;

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JourneyRepository journeyRepository;
    private final JourneyPhotoRepository journeyPhotoRepository;
    private final ShareLinkRepository shareLinkRepository;

    // --- Step 2: Add this new repository ---
    @Autowired
    private PasswordResetTokenRepository tokenRepository;

    public UserService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       JourneyRepository journeyRepository,
                       JourneyPhotoRepository journeyPhotoRepository,ShareLinkRepository shareLinkRepository) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.journeyRepository = journeyRepository;
        this.journeyPhotoRepository = journeyPhotoRepository;
        this.shareLinkRepository=shareLinkRepository;
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public User createUser(User user) {
        return userRepository.save(user);
    }
    public UserProfileResponse getUserProfile(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));
        return new UserProfileResponse(user);
    }
     public UserProfileResponse getUserProfileByUsername(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + username));
        return new UserProfileResponse(user);
    }
    public boolean isUsernameTaken(String username) {
        return userRepository.existsByUsername(username);
    }

    @Transactional
    public UserProfileResponse updateUserProfile(Long userId, EditProfileRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        if (!user.getUsername().equals(request.getUsername()) &&
                userRepository.existsByUsernameAndIdNot(request.getUsername(), userId)) {
            throw new DuplicateResourceException("Username is already taken");
        }

        if (!user.getEmail().equals(request.getEmail()) &&
                userRepository.existsByEmailAndIdNot(request.getEmail(), userId)) {
            throw new DuplicateResourceException("Email is already taken");
        }

        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        user.setProfileImageUrl(request.getProfileImageUrl());
        user.setBio(request.getBio());

        User updatedUser = userRepository.save(user);
        return new UserProfileResponse(updatedUser);
    }

@Transactional
public void deleteUser(Long userId) {
    User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

    try {
        // Delete share links
        shareLinkRepository.deleteByUserId(userId);

        // Get all journeys associated with the user
        List<Journey> journeys = journeyRepository.findByUserId(userId);

        // Delete journey photos
        for (Journey journey : journeys) {
            journeyPhotoRepository.deleteByJourneyId(journey.getId());
        }

        // Delete journeys
        journeyRepository.deleteByUserId(userId);

        // Delete user
        userRepository.delete(user);
    } catch (Exception e) {
        throw new RuntimeException("Failed to delete user account: " + e.getMessage(), e);
    }
}
    @Transactional
    public void changePassword(Long userId, ChangePasswordRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new InvalidPasswordException("Current password is incorrect");
        }

        String encodedNewPassword = passwordEncoder.encode(request.getNewPassword());
        user.setPassword(encodedNewPassword);

        userRepository.save(user);
    }
    @Autowired
private Environment env; // For getting upload directory

public String saveProfileImage(Long userId, MultipartFile file) throws IOException {
    // Verify user exists
    User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));
    
    // Create uploads directory if it doesn't exist
    String uploadDir = env.getProperty("app.upload.dir", "uploads/profile-images/");
    Path uploadPath = Paths.get(uploadDir);
    
    if (!Files.exists(uploadPath)) {
        Files.createDirectories(uploadPath);
    }
    
    // Generate unique filename
    String originalFilename = file.getOriginalFilename();
    String fileExtension = originalFilename.substring(originalFilename.lastIndexOf("."));
    String filename = "user_" + userId + "_" + System.currentTimeMillis() + fileExtension;
    
    // Save file
    Path filePath = uploadPath.resolve(filename);
    Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);
    
    // Return the URL path (adjust based on your static file serving setup)
    return "/uploads/profile-images/" + filename;
}

    public void createPasswordResetTokenForUser(String email) {
        User user = userRepository.findByEmail(email)
                .orElse(null); 
    
        if (user == null) {
            return;
        }
    
        tokenRepository.findByUser(user).ifPresent(tokenRepository::delete);
    
        String token = UUID.randomUUID().toString();
        PasswordResetToken myToken = new PasswordResetToken();
        myToken.setUser(user);
        myToken.setToken(token);
        myToken.setExpiryDate(LocalDateTime.now().plusHours(1));
        tokenRepository.save(myToken);
        
        String resetLink = frontendUrl + "/reset-password?token=" + token;
    
        // Send the email
        emailService.sendPasswordResetEmail(user.getEmail(), resetLink);
    }
    
    public void resetPassword(String token, String newPassword) {
        PasswordResetToken resetToken = tokenRepository.findByToken(token);

        if (resetToken == null) {
            throw new ResourceNotFoundException("Password reset token not found.");
        }

        if (resetToken.getExpiryDate().isBefore(LocalDateTime.now())) {
            tokenRepository.delete(resetToken);
            throw new InvalidPasswordException("Token has expired.");
        }

        User user = resetToken.getUser();
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        tokenRepository.delete(resetToken);
    }
    
}
