package com.travelmate.repository;

import com.travelmate.model.ShareLink;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
// import org.springframework.data.jpa.repository.Param;
import org.springframework.data.jpa.repository.Modifying;

@Repository
public interface ShareLinkRepository extends JpaRepository<ShareLink, Long> {
    
    Optional<ShareLink> findByShareToken(String shareToken);
    
    Optional<ShareLink> findByJourneyIdAndExpiresAtAfter(Long journeyId, LocalDateTime dateTime);
    
    List<ShareLink> findByJourneyIdOrderByCreatedAtDesc(Long journeyId);
    @Modifying
    @Query("DELETE FROM ShareLink sl WHERE sl.journey.user.id = :userId")
   void deleteByUserId( Long userId);
    
    void deleteByExpiresAtBefore(LocalDateTime dateTime);
}