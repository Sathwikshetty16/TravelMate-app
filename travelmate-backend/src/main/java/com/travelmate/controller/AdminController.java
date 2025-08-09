package com.travelmate.controller;

import com.travelmate.dto.RegisterRequest;
import com.travelmate.dto.RegisterResponse;
import com.travelmate.model.User;
import com.travelmate.service.AuthService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @Autowired
    private AuthService authService;

    @GetMapping("/secret")
    public ResponseEntity<String> getAdminSecret() {
        return new ResponseEntity<>("Welcome to the admin panel!", HttpStatus.OK);
    }

    @PostMapping("/create-admin")
    public ResponseEntity<RegisterResponse> createAdmin(@RequestBody RegisterRequest req) {
        try {
            User createdAdmin = authService.createAdmin(
                req.getUsername(), 
                req.getEmail(), 
                req.getPassword()
            );
            
            RegisterResponse response = new RegisterResponse(
                createdAdmin.getId(), 
                "Admin created successfully"
            );
            
            return new ResponseEntity<>(response, HttpStatus.CREATED);
        } catch (RuntimeException e) {
            RegisterResponse response = new RegisterResponse(null, e.getMessage());
            return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
        }
    }

    @GetMapping("/users")
    public ResponseEntity<?> getAllUsers() {
        try {
            return new ResponseEntity<>(authService.getAllUsers(), HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>("Error fetching users", HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}