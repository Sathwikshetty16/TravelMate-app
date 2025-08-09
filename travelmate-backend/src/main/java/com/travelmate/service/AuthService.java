package com.travelmate.service;

import com.travelmate.model.User;
import com.travelmate.repository.UserRepository;
import org.slf4j.Logger;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.*;
import java.util.Optional;

@Service
public class AuthService {

    private static final Logger logger = LoggerFactory.getLogger(AuthService.class);

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public User register(String username, String email, String password) {
        logger.info("Registering user: username={}, email={}", username, email);
        
        // Check if user already exists
        if (userRepository.existsByUsername(username)) {
            throw new RuntimeException("Username is already taken!");
        }
        
        if (userRepository.existsByEmail(email)) {
            throw new RuntimeException("Email is already in use!");
        }

        // Create new user
        User user = new User();
        user.setUsername(username);
        user.setEmail(email);
        
        String encodedPassword = passwordEncoder.encode(password);
        logger.debug("Encoded password length: {}", encodedPassword.length());
        user.setPassword(encodedPassword);

        User savedUser = userRepository.save(user);
        logger.info("User registered successfully with ID: {}", savedUser.getId());
        return savedUser;
    }

    public Optional<User> authenticate(String email, String password) {
        Optional<User> user = userRepository.findByEmail(email);
        
        if (user.isPresent() && passwordEncoder.matches(password, user.get().getPassword())) {
            return user;
        }
        
        return Optional.empty();
    }

    public User createAdmin(String username, String email, String password) {
        // Check if user already exists
        if (userRepository.existsByUsername(username)) {
            throw new RuntimeException("Username is already taken!");
        }
        
        if (userRepository.existsByEmail(email)) {
            throw new RuntimeException("Email is already in use!");
        }

        // Create new admin user
        User admin = new User();
        admin.setUsername(username);
        admin.setEmail(email);
        admin.setPassword(passwordEncoder.encode(password));

        return userRepository.save(admin);
    }

    public Optional<User> findByUsername(String username) {
        return userRepository.findByUsername(username);
    }

    public Optional<User> findByEmail(String email) {
        return userRepository.findByEmail(email);
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public void deleteUser(Long userId) {
        if (!userRepository.existsById(userId)) {
            throw new RuntimeException("User not found");
        }
        userRepository.deleteById(userId);
    }
    public User createUserFromOAuth2User(OAuth2User oAuth2User) {
    Map<String, Object> userInfo = oAuth2User.getAttributes();
    String email = (String) userInfo.get("email");
    String name = (String) userInfo.get("name");
    
    // Handle case where name might be null
    String username = name != null ? name : email.split("@")[0];

    User newUser = new User();
    newUser.setEmail(email);
    newUser.setUsername(username);
    
    // Set a default password for OAuth2 users
    String defaultPassword = UUID.randomUUID().toString();
    newUser.setPassword(passwordEncoder.encode(defaultPassword));
    
    return userRepository.save(newUser);
}
}
