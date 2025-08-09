package com.travelmate.repository;

import com.travelmate.model.JourneyPhoto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.Modifying; 

import java.util.List;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
@Repository
public interface JourneyPhotoRepository extends JpaRepository<JourneyPhoto, Long> {
    List<JourneyPhoto> findByJourneyIdOrderByUploadedAtAsc(Long journeyId);
    @Modifying
    @Query("DELETE FROM JourneyPhoto jp WHERE jp.journey.id IN (SELECT j.id FROM Journey j WHERE j.user.id = :userId)")
    void deleteByUserId(@Param("userId") Long userId);
    
    @Modifying
    @Query("DELETE FROM JourneyPhoto jp WHERE jp.journey.id = :journeyId")
    void deleteByJourneyId(@Param("journeyId") Long journeyId);
}