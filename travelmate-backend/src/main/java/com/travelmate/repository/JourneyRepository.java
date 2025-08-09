package com.travelmate.repository;

import com.travelmate.model.Journey;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.Modifying; 

import java.util.List;

@Repository
public interface JourneyRepository extends JpaRepository<Journey, Long> {
    
    List<Journey> findByUserIdOrderByCreatedAtDesc(Long userId);
       List<Journey> findByUserId(Long userId);
       @Query("SELECT j FROM Journey j WHERE j.user.username = :username")
    List<Journey> findByUserName(@Param("username") String username);
    
    
    Page<Journey> findByVisibilityOrderByCreatedAtDesc(String visibility, Pageable pageable);
    
    @Query("SELECT j FROM Journey j WHERE j.location LIKE %:location% ORDER BY j.createdAt DESC")
    List<Journey> findByLocationContainingIgnoreCase(@Param("location") String location);
    
    @Query("SELECT j FROM Journey j WHERE j.tags LIKE %:tag% ORDER BY j.createdAt DESC")
    List<Journey> findByTagsContaining(@Param("tag") String tag);
     @Modifying
    @Query("DELETE FROM Journey j WHERE j.user.id = :userId")
    void deleteByUserId(@Param("userId") Long userId);
}