package com.travelmate.controller;

import com.travelmate.dto.CreateJourneyRequest;
import com.travelmate.dto.JourneyResponse;
import com.travelmate.dto.PhotoResponse;
import com.travelmate.dto.ShareLinkResponse;
import com.travelmate.model.Journey;
import com.travelmate.model.JourneyPhoto;
import com.travelmate.model.ShareLink;
import com.travelmate.repository.JourneyRepository;
import com.travelmate.repository.JourneyPhotoRepository;
import com.travelmate.repository.ShareLinkRepository;
import com.travelmate.service.CloudinaryService;
import com.travelmate.service.JourneyService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/journeys")
public class JourneyController {

    @Autowired
    private ShareLinkRepository shareLinkRepository;

    @Autowired
    private JourneyService journeyService;

    @Autowired
    private JourneyRepository journeyRepository;

    @Autowired
    private JourneyPhotoRepository journeyPhotoRepository;

    @Autowired
    private CloudinaryService cloudinaryService;

    @GetMapping("/test")
    public ResponseEntity<String> test() {
        return ResponseEntity.ok("Journey Controller is working!");
    }

    @PostMapping("/{journeyId}/photos")
    public ResponseEntity<?> addPhotosToJourney(
            @PathVariable Long journeyId,
            @RequestParam(value = "photos", required = false) MultipartFile[] photos) {
        try {
            if (journeyId == null) {
                return ResponseEntity.badRequest().body(Map.of("error", "Journey ID is required"));
            }

            if (photos == null || photos.length == 0) {
                return ResponseEntity.badRequest().body(Map.of("error", "No photos provided"));
            }

            Optional<Journey> journeyOpt = journeyRepository.findById(journeyId);
            if (!journeyOpt.isPresent()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Journey not found with ID: " + journeyId));
            }

            Journey journey = journeyOpt.get();
            List<JourneyPhoto> journeyPhotos = new ArrayList<>();
            List<String> uploadErrors = new ArrayList<>();

            for (MultipartFile photo : photos) {
                if (!photo.isEmpty()) {
                    try {
                        String contentType = photo.getContentType();
                        if (contentType == null || !contentType.startsWith("image/")) {
                            uploadErrors.add("File " + photo.getOriginalFilename() + " is not a valid image");
                            continue;
                        }

                        Map<String, Object> uploadResult = cloudinaryService.uploadWithThumbnail(photo, "journey_photos/" + journey.getId());

                        JourneyPhoto journeyPhoto = new JourneyPhoto();
                        journeyPhoto.setCloudinaryPublicId((String) uploadResult.get("public_id"));
                        journeyPhoto.setImageUrl((String) uploadResult.get("secure_url"));
                        journeyPhoto.setThumbnailUrl((String) uploadResult.get("thumbnail_url"));
                        journeyPhoto.setFileSize(((Number) uploadResult.get("bytes")).longValue());
                        journeyPhoto.setWidth((Integer) uploadResult.get("width"));
                        journeyPhoto.setHeight((Integer) uploadResult.get("height"));
                        journeyPhoto.setJourney(journey);

                        journeyPhotos.add(journeyPhoto);
                    } catch (Exception e) {
                        uploadErrors.add("Failed to upload " + photo.getOriginalFilename() + ": " + e.getMessage());
                    }
                } else {
                    uploadErrors.add("Photo " + photo.getOriginalFilename() + " is empty");
                }
            }

            if (!journeyPhotos.isEmpty()) {
                List<JourneyPhoto> savedPhotos = journeyPhotoRepository.saveAll(journeyPhotos);
                List<PhotoResponse> photoResponses = savedPhotos.stream().map(this::convertPhotoToResponse).collect(Collectors.toList());

                Map<String, Object> response = new HashMap<>();
                response.put("photos", photoResponses);
                response.put("uploadedCount", savedPhotos.size());
                if (!uploadErrors.isEmpty()) {
                    response.put("errors", uploadErrors);
                }

                return ResponseEntity.ok(response);
            } else {
                return ResponseEntity.badRequest().body(Map.of("error", "No photos were successfully uploaded", "details", uploadErrors));
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("error", "Internal server error: " + e.getMessage()));
        }
    }

    @DeleteMapping("/{journeyId}/photos/{photoId}")
    public ResponseEntity<?> deletePhoto(@PathVariable Long journeyId, @PathVariable Long photoId, @RequestParam Long userId) {
        try {
            Optional<Journey> journeyOpt = journeyRepository.findById(journeyId);
            if (!journeyOpt.isPresent()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Journey not found"));
            }

            Journey journey = journeyOpt.get();
            if (!journey.getUser().getId().equals(userId)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", "Not authorized to delete photos from this journey"));
            }

            Optional<JourneyPhoto> photoOpt = journeyPhotoRepository.findById(photoId);
            if (!photoOpt.isPresent()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Photo not found"));
            }

            JourneyPhoto photo = photoOpt.get();
            if (!photo.getJourney().getId().equals(journeyId)) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", "Photo does not belong to this journey"));
            }

            try {
                cloudinaryService.deletePhoto(photo.getCloudinaryPublicId());
            } catch (Exception ignored) {}

            journeyPhotoRepository.delete(photo);
            return ResponseEntity.ok(Map.of("message", "Photo deleted successfully"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("error", "Internal server error: " + e.getMessage()));
        }
    }

    @PostMapping
    public ResponseEntity<?> createJourney(
            @RequestParam("title") String title,
            @RequestParam("location") String location,
            @RequestParam("description") String description,
            @RequestParam(value = "startDate", required = false) String startDate,
            @RequestParam(value = "endDate", required = false) String endDate,
            @RequestParam(value = "travelType", required = false) String travelType,
            @RequestParam(value = "tags", required = false) String tags,
            @RequestParam(value = "visibility", required = false) String visibility,
            @RequestParam(value = "photos", required = false) MultipartFile[] photos,
            @RequestParam("userId") Long userId) {
        try {
            CreateJourneyRequest request = new CreateJourneyRequest();
            request.setTitle(title);
            request.setLocation(location);
            request.setDescription(description);

            if (startDate != null && !startDate.isEmpty()) {
                request.setStartDate(LocalDate.parse(startDate));
            }
            if (endDate != null && !endDate.isEmpty()) {
                request.setEndDate(LocalDate.parse(endDate));
            }

            request.setTravelType(travelType);
            request.setVisibility(visibility);

            if (tags != null && !tags.isEmpty()) {
                request.setTags(Arrays.asList(tags.split(",")));
            }

            List<MultipartFile> photoList = photos != null ? Arrays.asList(photos) : null;

            JourneyResponse journey = journeyService.createJourney(request, photoList, userId);
            return ResponseEntity.ok(journey);
        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("error", "Failed to upload photos: " + e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping
    public ResponseEntity<List<JourneyResponse>> getAllJourneys(@RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "10") int size) {
        List<JourneyResponse> journeys = journeyService.getAllJourneys(page, size);
        return ResponseEntity.ok(journeys);
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<JourneyResponse>> getUserJourneys(@PathVariable Long userId) {
        List<JourneyResponse> journeys = journeyService.getUserJourneys(userId);
        return ResponseEntity.ok(journeys);
    }
    @GetMapping("/user/by-username/{userName}")  // Changed URL pattern
public ResponseEntity<List<JourneyResponse>> getUserNameJourneys(@PathVariable String userName) {
    List<JourneyResponse> journeys = journeyService.getUserNameJourneys(userName);
    return ResponseEntity.ok(journeys);
}

    @GetMapping("/{journeyId}")
    public ResponseEntity<?> getJourneyById(@PathVariable Long journeyId) {
        try {
            JourneyResponse journey = journeyService.getJourneyById(journeyId);
            return ResponseEntity.ok(journey);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/search/location")
    public ResponseEntity<List<JourneyResponse>> searchByLocation(@RequestParam String location) {
        List<JourneyResponse> journeys = journeyService.searchJourneysByLocation(location);
        return ResponseEntity.ok(journeys);
    }

    @GetMapping("/search/tag")
    public ResponseEntity<List<JourneyResponse>> searchByTag(@RequestParam String tag) {
        List<JourneyResponse> journeys = journeyService.searchJourneysByTag(tag);
        return ResponseEntity.ok(journeys);
    }

    @DeleteMapping("/{journeyId}")
    public ResponseEntity<?> deleteJourney(@PathVariable Long journeyId, @RequestParam Long userId) {
        try {
            journeyService.deleteJourney(journeyId, userId);
            return ResponseEntity.ok(Map.of("message", "Journey deleted successfully"));
        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("error", "Failed to delete photos: " + e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/{journeyId}/react")
    public ResponseEntity<?> reactToJourney(@PathVariable Long journeyId, @RequestParam int increment) {
        try {
            JourneyResponse journey = journeyService.updateJourneyReactions(journeyId, increment);
            return ResponseEntity.ok(journey);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/{journeyId}/share")
public ResponseEntity<?> createShareLink(@PathVariable Long journeyId, @RequestParam Long userId) {
    try {
        Optional<Journey> journeyOpt = journeyRepository.findById(journeyId);
        if (!journeyOpt.isPresent()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Journey not found"));
        }

        Journey journey = journeyOpt.get();
        if (!journey.getUser().getId().equals(userId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", "Not authorized to share this journey"));
        }

        // ✅ Always generate a new share link
        String shareToken = generateShareToken();
        ShareLink shareLink = new ShareLink();
        shareLink.setJourney(journey);
        shareLink.setShareToken(shareToken);
        shareLink.setExpiresAt(LocalDateTime.now().plusDays(30)); // or .plusMinutes(1) for testing
        shareLink.setCreatedAt(LocalDateTime.now());

        ShareLink savedShareLink = shareLinkRepository.save(shareLink);

        return ResponseEntity.ok(Map.of("shareToken", savedShareLink.getShareToken()));
    } catch (Exception e) {
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("error", "Failed to create share link: " + e.getMessage()));
    }
}


    @GetMapping("/shared/{shareToken}")
    public ResponseEntity<?> getSharedJourney(@PathVariable String shareToken) {
        try {
            Optional<ShareLink> shareLinkOpt = shareLinkRepository.findByShareToken(shareToken);
            if (!shareLinkOpt.isPresent()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Share link not found"));
            }

            ShareLink shareLink = shareLinkOpt.get();
            if (shareLink.getExpiresAt().isBefore(LocalDateTime.now())) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Share link has expired"));
            }

            JourneyResponse journey = journeyService.getJourneyById(shareLink.getJourney().getId());

            return ResponseEntity.ok(journey);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("error", "Failed to get shared journey: " + e.getMessage()));
        }
    }

    @GetMapping("/{journeyId}/share-links")
    public ResponseEntity<?> getJourneyShareLinks(@PathVariable Long journeyId, @RequestParam Long userId) {
        try {
            Optional<Journey> journeyOpt = journeyRepository.findById(journeyId);
            if (!journeyOpt.isPresent()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Journey not found"));
            }

            Journey journey = journeyOpt.get();
            if (!journey.getUser().getId().equals(userId)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", "Not authorized to view share links for this journey"));
            }

            List<ShareLink> shareLinks = shareLinkRepository.findByJourneyIdOrderByCreatedAtDesc(journeyId);

            List<ShareLinkResponse> shareResponses = shareLinks.stream().map(this::convertToShareLinkResponse).collect(Collectors.toList());

            return ResponseEntity.ok(shareResponses);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("error", "Failed to get share links: " + e.getMessage()));
        }
    }

    @DeleteMapping("/{journeyId}/share-links/{shareLinkId}")
    public ResponseEntity<?> deleteShareLink(@PathVariable Long journeyId, @PathVariable Long shareLinkId, @RequestParam Long userId) {
        try {
            Optional<Journey> journeyOpt = journeyRepository.findById(journeyId);
            if (!journeyOpt.isPresent()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Journey not found"));
            }

            Journey journey = journeyOpt.get();
            if (!journey.getUser().getId().equals(userId)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", "Not authorized to delete share links for this journey"));
            }

            Optional<ShareLink> shareLinkOpt = shareLinkRepository.findById(shareLinkId);
            if (!shareLinkOpt.isPresent()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Share link not found"));
            }

            ShareLink shareLink = shareLinkOpt.get();
            if (!shareLink.getJourney().getId().equals(journeyId)) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", "Share link does not belong to this journey"));
            }

            shareLinkRepository.delete(shareLink);

            return ResponseEntity.ok(Map.of("message", "Share link deleted successfully"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("error", "Failed to delete share link: " + e.getMessage()));
        }
    }

    private String generateShareToken() {
        SecureRandom random = new SecureRandom();
        byte[] bytes = new byte[24]; // 24 bytes = 32 characters when base64 encoded
        random.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private ShareLinkResponse convertToShareLinkResponse(ShareLink shareLink) {
        ShareLinkResponse response = new ShareLinkResponse();
        response.setId(shareLink.getId());
        response.setShareToken(shareLink.getShareToken());
        response.setCreatedAt(shareLink.getCreatedAt());
        response.setExpiresAt(shareLink.getExpiresAt());
        response.setIsExpired(shareLink.getExpiresAt().isBefore(LocalDateTime.now()));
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