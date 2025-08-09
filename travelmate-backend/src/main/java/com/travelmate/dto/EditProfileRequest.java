// src/main/java/com/travelmate/dto/EditProfileRequest.java
package com.travelmate.dto;

public class EditProfileRequest {
    
    private String username;
    private String email;
    private String profileImageUrl;
    private String bio;
    
    // Constructors
    public EditProfileRequest() {}
    
    public EditProfileRequest(String username, String email, String profileImageUrl, String bio) {
        this.username = username;
        this.email = email;
        this.profileImageUrl = profileImageUrl;
        this.bio = bio;
    }
    
    // Getters and Setters
    public String getUsername() {
        return username;
    }
    
    public void setUsername(String username) {
        this.username = username;
    }
    
    public String getEmail() {
        return email;
    }
    
    public void setEmail(String email) {
        this.email = email;
    }
    
    public String getProfileImageUrl() {
        return profileImageUrl;
    }
    
    public void setProfileImageUrl(String profileImageUrl) {
        this.profileImageUrl = profileImageUrl;
    }
    
    public String getBio() {
        return bio;
    }
    
    public void setBio(String bio) {
        this.bio = bio;
    }
}