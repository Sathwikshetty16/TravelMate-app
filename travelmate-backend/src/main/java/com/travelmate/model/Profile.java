package com.travelmate.model;

import jakarta.persistence.*;
import org.hibernate.annotations.Type;

@Entity
@Table(name = "profiles")
public class Profile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer profile_id;

    @OneToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    private String headline;
    private String cover_image_url;

    @Column(columnDefinition = "jsonb")
    private String social_links;

    @Column(columnDefinition = "jsonb")
    private String travel_preferences;

    // Getters and Setters

    public Integer getProfile_id() {
        return profile_id;
    }

    public void setProfile_id(Integer profile_id) {
        this.profile_id = profile_id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public String getHeadline() {
        return headline;
    }

    public void setHeadline(String headline) {
        this.headline = headline;
    }

    public String getCover_image_url() {
        return cover_image_url;
    }

    public void setCover_image_url(String cover_image_url) {
        this.cover_image_url = cover_image_url;
    }

    public String getSocial_links() {
        return social_links;
    }

    public void setSocial_links(String social_links) {
        this.social_links = social_links;
    }

    public String getTravel_preferences() {
        return travel_preferences;
    }

    public void setTravel_preferences(String travel_preferences) {
        this.travel_preferences = travel_preferences;
    }
}
