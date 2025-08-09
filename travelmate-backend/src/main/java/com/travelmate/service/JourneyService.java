package com.travelmate.service;

import com.travelmate.dto.CreateJourneyRequest;
import com.travelmate.dto.JourneyResponse;
import com.travelmate.dto.PhotoResponse;
import com.travelmate.model.Journey;
import com.travelmate.model.JourneyPhoto;
import com.travelmate.model.User;
import com.travelmate.repository.JourneyPhotoRepository;
import com.travelmate.repository.JourneyRepository;
import com.travelmate.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@Transactional
public class JourneyService {
    
    @Autowired
    private JourneyRepository journeyRepository;
    
    @Autowired
    private JourneyPhotoRepository journeyPhotoRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private CloudinaryService cloudinaryService;
    
    public JourneyResponse createJourney(CreateJourneyRequest request, List<MultipartFile> photos, Long userId) throws IOException {
        // Find user
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        // Create journey
        Journey journey = new Journey();
        journey.setTitle(request.getTitle() != null ? request.getTitle() : 
                        "Journey to " + (request.getLocation() != null ? request.getLocation() : "Unknown"));
        journey.setLocation(request.getLocation() != null ? request.getLocation() : "Unknown Location");
        journey.setDescription(request.getDescription());
        journey.setStartDate(request.getStartDate());
        journey.setEndDate(request.getEndDate());
        journey.setTravelType(request.getTravelType());
        journey.setVisibility(request.getVisibility() != null ? request.getVisibility() : "ANYONE");
        journey.setUser(user);
        
        // Convert tags list to comma-separated string
        if (request.getTags() != null && !request.getTags().isEmpty()) {
            journey.setTags(String.join(",", request.getTags()));
        }
        
        // Save journey first
        journey = journeyRepository.save(journey);
        
        // Upload and save photos
        List<JourneyPhoto> journeyPhotos = new ArrayList<>();
        if (photos != null && !photos.isEmpty()) {
            for (MultipartFile photo : photos) {
                if (!photo.isEmpty()) {
                    Map<String, Object> uploadResult = cloudinaryService.uploadWithThumbnail(
                        photo, "journey_photos/" + journey.getId()
                    );
                    
                    JourneyPhoto journeyPhoto = new JourneyPhoto();
                    journeyPhoto.setCloudinaryPublicId((String) uploadResult.get("public_id"));
                    journeyPhoto.setImageUrl((String) uploadResult.get("secure_url"));
                    journeyPhoto.setThumbnailUrl((String) uploadResult.get("thumbnail_url"));
                    journeyPhoto.setFileSize(((Number) uploadResult.get("bytes")).longValue());
                    journeyPhoto.setWidth((Integer) uploadResult.get("width"));
                    journeyPhoto.setHeight((Integer) uploadResult.get("height"));
                    journeyPhoto.setJourney(journey);
                    
                    journeyPhotos.add(journeyPhoto);
                }
            }
            journeyPhotoRepository.saveAll(journeyPhotos);
        }
        
        journey.setPhotos(journeyPhotos);
        return convertToResponse(journey);
    }
    
    public List<JourneyResponse> getAllJourneys(int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<Journey> journeyPage = journeyRepository.findByVisibilityOrderByCreatedAtDesc("ANYONE", pageable);
        
        return journeyPage.getContent().stream()
            .map(this::convertToResponse)
            .collect(Collectors.toList());
    }
    
    public List<JourneyResponse> getUserJourneys(Long userId) {
        List<Journey> journeys = journeyRepository.findByUserIdOrderByCreatedAtDesc(userId);
        return journeys.stream()
            .map(this::convertToResponse)
            .collect(Collectors.toList());
    }
     public List<JourneyResponse> getUserNameJourneys(String userName) {
        List<Journey> journeys = journeyRepository.findByUserName(userName);
        return journeys.stream()
            .map(this::convertToResponse)
            .collect(Collectors.toList());
    }
    
    public JourneyResponse getJourneyById(Long journeyId) {
        Journey journey = journeyRepository.findById(journeyId)
            .orElseThrow(() -> new RuntimeException("Journey not found"));
        return convertToResponse(journey);
    }
    
    
    public List<JourneyResponse> searchJourneysByLocation(String location) {
        List<Journey> journeys = journeyRepository.findByLocationContainingIgnoreCase(location);
        return journeys.stream()
            .map(this::convertToResponse)
            .collect(Collectors.toList());
    }
    
    public List<JourneyResponse> searchJourneysByTag(String tag) {
        List<Journey> journeys = journeyRepository.findByTagsContaining(tag);
        return journeys.stream()
            .map(this::convertToResponse)
            .collect(Collectors.toList());
    }
    
    public void deleteJourney(Long journeyId, Long userId) throws IOException {
        Journey journey = journeyRepository.findById(journeyId)
            .orElseThrow(() -> new RuntimeException("Journey not found"));
        
        // Check if user owns this journey
        if (!journey.getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized to delete this journey");
        }
        
        // Delete photos from Cloudinary
        for (JourneyPhoto photo : journey.getPhotos()) {
            try {
                cloudinaryService.deleteFile(photo.getCloudinaryPublicId());
            } catch (IOException e) {
                // Log error but continue deletion
                System.err.println("Failed to delete photo from Cloudinary: " + e.getMessage());
            }
        }
        
        journeyRepository.delete(journey);
    }
    
    public JourneyResponse updateJourneyReactions(Long journeyId, int increment) {
        Journey journey = journeyRepository.findById(journeyId)
            .orElseThrow(() -> new RuntimeException("Journey not found"));
        
        journey.setReactions(journey.getReactions() + increment);
        journey = journeyRepository.save(journey);
        
        return convertToResponse(journey);
    }
    
    private JourneyResponse convertToResponse(Journey journey) {
        JourneyResponse response = new JourneyResponse();
        response.setId(journey.getId());
        response.setTitle(journey.getTitle());
        response.setLocation(journey.getLocation());
        response.setDescription(journey.getDescription());
        response.setStartDate(journey.getStartDate());
        response.setEndDate(journey.getEndDate());
        response.setTravelType(journey.getTravelType());
        response.setVisibility(journey.getVisibility());
        response.setReactions(journey.getReactions());
        response.setFollowers(journey.getFollowers());
        response.setUsername(journey.getUser().getUsername());
        response.setUserProfileImage(journey.getUser().getProfileImageUrl());
        response.setCreatedAt(journey.getCreatedAt());
        response.setUpdatedAt(journey.getUpdatedAt());
        
        // Convert tags string back to list
        if (journey.getTags() != null && !journey.getTags().isEmpty()) {
            response.setTags(Arrays.asList(journey.getTags().split(",")));
        } else {
            response.setTags(new ArrayList<>());
        }
        
        // Convert photos
        List<PhotoResponse> photoResponses = journey.getPhotos().stream()
            .map(this::convertPhotoToResponse)
            .collect(Collectors.toList());
        response.setPhotos(photoResponses);
        
        return response;
    }
    
    private PhotoResponse convertPhotoToResponse(JourneyPhoto photo) {
        PhotoResponse response = new PhotoResponse();
        response.setId(photo.getId());
        response.setImageUrl(photo.getImageUrl());
        response.setThumbnailUrl(photo.getThumbnailUrl());
        response.setCaption(photo.getCaption());
        response.setFileSize(photo.getFileSize());
        response.setWidth(photo.getWidth());
        response.setHeight(photo.getHeight());
        response.setUploadedAt(photo.getUploadedAt());
        return response;
    }
}