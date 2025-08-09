package com.travelmate.dto;

public class RegisterResponse {
    private Long id;
    private String message;
    
    // Constructors
    public RegisterResponse() {}
    
    public RegisterResponse(Long id, String message) {
        this.id = id;
        this.message = message;
    }
    
    // Getters and Setters
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public String getMessage() {
        return message;
    }
    
    public void setMessage(String message) {
        this.message = message;
    }
}