package com.travelmate.controller;

import com.travelmate.dto.LoginRequest;
import com.travelmate.dto.LoginResponse;
import com.travelmate.dto.RegisterRequest;
import com.travelmate.dto.RegisterResponse;
import com.travelmate.model.User;
import com.travelmate.service.AuthService;
import com.travelmate.service.JWTService;
import com.travelmate.service.UserService;

import java.io.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.*;
//import com.travelmate.security.CustomUserDetails; 
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletResponse;
import java.util.Optional;
import java.util.Map;
import java.util.HashMap;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.core.user.OAuth2User;

import java.util.Collections;
import com.travelmate.exception.InvalidPasswordException;
import com.travelmate.exception.ResourceNotFoundException;

@RestController

@RequestMapping("/api/auth")
public class AuthController {

    @Value("${app.frontend.url}")
    private String frontendUrl;

    private static final Logger logger = LoggerFactory.getLogger(AuthController.class);

    @Autowired
    private AuthService authService;

    @Autowired
    private UserService userService;

    @Autowired
    private JWTService jwtService;
    @GetMapping("/me/oauth")
public ResponseEntity<User> getcurrentUser(@RequestHeader("Authorization") String token) {
    try {
        // Validate the token and get the user data
        String jwt = token.startsWith("Bearer ") ? token.substring(7) : token;
        String username = jwtService.getUsernameFromToken(jwt);

        Optional<User> user = authService.findByUsername(username);
        if (user.isPresent()) {
            return ResponseEntity.ok(user.get());
        } else {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
    } catch (Exception e) {
        logger.error("Get current user failed: {}", e.getMessage());
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
    }
}
    @PostMapping("/register")
    public ResponseEntity<RegisterResponse> register(@RequestBody RegisterRequest registerRequest) {
        try {
            // Basic validation
            if (registerRequest.getUsername() == null || registerRequest.getUsername().trim().isEmpty()) {
                return new ResponseEntity<>(new RegisterResponse(null, "Username is required"), HttpStatus.BAD_REQUEST);
            }
            if (registerRequest.getEmail() == null || registerRequest.getEmail().trim().isEmpty()) {
                return new ResponseEntity<>(new RegisterResponse(null, "Email is required"), HttpStatus.BAD_REQUEST);
            }
            if (registerRequest.getPassword() == null || registerRequest.getPassword().length() < 6) {
                return new ResponseEntity<>(new RegisterResponse(null, "Password must be at least 6 characters"), HttpStatus.BAD_REQUEST);
            }

            User user = authService.register(registerRequest.getUsername(), 
                                           registerRequest.getEmail(), 
                                           registerRequest.getPassword());
            
            RegisterResponse response = new RegisterResponse(
                user.getId(), 
                "User registered successfully"
            );
            
            return new ResponseEntity<>(response, HttpStatus.CREATED);
        } catch (RuntimeException e) {
            RegisterResponse response = new RegisterResponse(null, e.getMessage());
            return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
        }
    }
   

    @GetMapping("/success")
    public ResponseEntity<?> getUserDetails(@AuthenticationPrincipal OAuth2User principal) {
        Map<String, Object> userInfo = principal.getAttributes();
        return ResponseEntity.ok(userInfo);
    }

 @GetMapping("/oauth/callback")
    public void oauthSuccess(@AuthenticationPrincipal OAuth2User principal, HttpServletResponse response) throws IOException {
        try {
            Map<String, Object> userInfo = principal.getAttributes();
            String email = (String) userInfo.get("email");
            String name = (String) userInfo.get("name");

            logger.info("OAuth2 callback for email: {}", email);

            // Check if user exists or create new user
            Optional<User> maybeUser = authService.findByEmail(email);
            User user;
            
            if (maybeUser.isPresent()) {
                user = maybeUser.get();
                logger.info("Existing user found: {}", user.getUsername());
            } else {
                user = authService.createUserFromOAuth2User(principal);
                logger.info("New user created: {}", user.getUsername());
            }

            // Generate JWT token
            String jwt = jwtService.createAccessToken(user);
            
            // Create refresh token and set cookie
            String refreshToken = jwtService.createRefreshToken(user);
            Cookie refreshTokenCookie = new Cookie("refreshToken", refreshToken);
            refreshTokenCookie.setHttpOnly(true);
            refreshTokenCookie.setPath("/");
            refreshTokenCookie.setMaxAge(7 * 24 * 60 * 60); 
            refreshTokenCookie.setSecure(false); 
            response.addCookie(refreshTokenCookie);
            
           
            String redirectUrl = frontendUrl + "/oauth/callback?token=" + jwt;
            logger.info("Redirecting to: {}", redirectUrl);
            response.sendRedirect(redirectUrl);
            
        } catch (Exception e) {
            logger.error("OAuth2 callback failed: {}", e.getMessage(), e);
            response.sendRedirect(frontendUrl + "/login?error=oauth_failed");
        }
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@RequestBody LoginRequest loginRequest, 
                                             HttpServletResponse response) {
        try {
            // Basic validation
            if (loginRequest.getEmail() == null || loginRequest.getEmail().trim().isEmpty()) {
                return new ResponseEntity<>(new LoginResponse("", "Email is required"), HttpStatus.BAD_REQUEST);
            }
            if (loginRequest.getPassword() == null || loginRequest.getPassword().trim().isEmpty()) {
                return new ResponseEntity<>(new LoginResponse("", "Password is required"), HttpStatus.BAD_REQUEST);
            }

            Optional<User> maybeAuthenticatedUser = authService.authenticate(
                loginRequest.getEmail(), 
                loginRequest.getPassword()
            );
            
            if (maybeAuthenticatedUser.isEmpty()) {
                return new ResponseEntity<>(
                    new LoginResponse("", "Invalid email or password"), 
                    HttpStatus.UNAUTHORIZED
                );
            }

            User user = maybeAuthenticatedUser.get();
            
            // Generate JWT tokens
            String accessToken = jwtService.createAccessToken(user);
            String refreshToken = jwtService.createRefreshToken(user);

            // Set refresh token in HTTP-only cookie
            Cookie refreshTokenCookie = new Cookie("refreshToken", refreshToken);
            refreshTokenCookie.setHttpOnly(true);
            refreshTokenCookie.setPath("/");
            refreshTokenCookie.setMaxAge(7 * 24 * 60 * 60); // 7 days
            refreshTokenCookie.setSecure(false); // Set to true in production with HTTPS
            response.addCookie(refreshTokenCookie);

            // Create response with access token
            LoginResponse loginResponse = new LoginResponse(
                accessToken, 
                "Login successful"
            );
           
            return new ResponseEntity<>(loginResponse, HttpStatus.OK);
            
        } catch (Exception e) {
            logger.error("Login failed: {}", e.getMessage());
            return new ResponseEntity<>(
                new LoginResponse("", "Authentication failed: " + e.getMessage()), 
                HttpStatus.INTERNAL_SERVER_ERROR
            );
        }
    }

   @PostMapping("/refresh")
public ResponseEntity<LoginResponse> refresh(@CookieValue("refreshToken") String refreshToken) {
    try {
        if (jwtService.validateToken(refreshToken)) {
            String newAccessToken = jwtService.createNewAccessToken(refreshToken);

            return new ResponseEntity<>(
                new LoginResponse(newAccessToken, "Token refreshed successfully"), // Here, it returns newAccessToken
                HttpStatus.OK
            );
        } else {
            return new ResponseEntity<>(
                new LoginResponse("", "Invalid refresh token"),
                HttpStatus.UNAUTHORIZED
            );
        }
    } catch (Exception e) {
        logger.error("Token refresh failed: {}", e.getMessage());
        return new ResponseEntity<>(
            new LoginResponse("", "Token refresh failed"),
            HttpStatus.UNAUTHORIZED
        );
    }
}
    @PostMapping("/logout")
    public ResponseEntity<String> logout(HttpServletResponse response) {
        // Clear the refresh token cookie
        Cookie invalidatedRefreshToken = new Cookie("refreshToken", null);
        invalidatedRefreshToken.setHttpOnly(true);
        invalidatedRefreshToken.setPath("/");
        invalidatedRefreshToken.setMaxAge(0);
        response.addCookie(invalidatedRefreshToken);
        
        return new ResponseEntity<>("Successfully logged out", HttpStatus.OK);
    }

    @GetMapping("/me")
    public ResponseEntity<User> getCurrentUser(@RequestHeader("Authorization") String token) {
        try {
            String jwt = token.startsWith("Bearer ") ? token.substring(7) : token;
            String username = jwtService.getUsernameFromToken(jwt);
            
            if (username != null) {
                Optional<User> user = authService.findByUsername(username);
                if (user.isPresent()) {
                    return new ResponseEntity<>(user.get(), HttpStatus.OK);
                }
            }
            
            return new ResponseEntity<>(HttpStatus.UNAUTHORIZED);
        } catch (Exception e) {
            logger.error("Get current user failed: {}", e.getMessage());
            return new ResponseEntity<>(HttpStatus.UNAUTHORIZED);
        }
    }

    @GetMapping("/validate")
    public ResponseEntity<String> validateToken(@RequestHeader("Authorization") String token) {
        try {
            String jwt = token.startsWith("Bearer ") ? token.substring(7) : token;
            
            if (jwtService.validateToken(jwt)) {
                String username = jwtService.getUsernameFromToken(jwt);
                return new ResponseEntity<>("Token is valid for user: " + username, HttpStatus.OK);
            } else {
                return new ResponseEntity<>("Invalid token", HttpStatus.UNAUTHORIZED);
            }
        } catch (Exception e) {
            return new ResponseEntity<>("Token validation failed", HttpStatus.UNAUTHORIZED);
        }
    }

    @GetMapping("/publickey")
    public ResponseEntity<String> getPublicKey() {
        try {
            String publicKey = java.util.Base64.getEncoder()
                    .encodeToString(jwtService.getPublicKey().getEncoded());
            return new ResponseEntity<>(wrapPemComments(publicKey), HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>("Error getting public key", HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    private String wrapPemComments(String base64encodedKey) {
        return "-----BEGIN RSA PUBLIC KEY-----\n" + base64encodedKey + "\n-----END RSA PUBLIC KEY-----\n";
    }
    
    // @PostMapping("/forgot-password")
    // public ResponseEntity<?> forgotPassword(@RequestBody Map<String, String> body) {
    //     try {
    //         String email = body.get("email");
    //         String token = userService.createPasswordResetTokenForUser(email);
    //         // In a real app, you would send an email and just return a success message.
    //         // Returning the token here makes frontend testing easier without an email service.
    //         return ResponseEntity.ok(Map.of(
    //             "message", "A password reset token has been generated. In a real app, this would be emailed.",
    //             "token", token 
    //         ));
    //     } catch (ResourceNotFoundException e) {
    //         return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", e.getMessage()));
    //     }
    // }


    @PostMapping("/forgot-password")
public ResponseEntity<?> forgotPassword(@RequestBody Map<String, String> body) {
    try {
        String email = body.get("email");
        userService.createPasswordResetTokenForUser(email);
        return ResponseEntity.ok(Map.of("message", "If an account with that email exists, a password reset link has been sent."));
    } catch (Exception e) {
        logger.error("Error in forgot-password", e);
        return ResponseEntity.ok(Map.of("message", "If an account with that email exists, a password reset link has been sent."));
    }
}

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> body) {
        try {
            String token = body.get("token");
            String newPassword = body.get("newPassword");
            userService.resetPassword(token, newPassword);
            return ResponseEntity.ok(Map.of("message", "Password has been successfully reset."));
        } catch (ResourceNotFoundException | InvalidPasswordException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", e.getMessage()));
        }
    }
    
}