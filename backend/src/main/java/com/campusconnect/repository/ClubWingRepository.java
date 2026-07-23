package com.campusconnect.repository;

import com.campusconnect.entity.ClubWing;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface ClubWingRepository extends MongoRepository<ClubWing, Long> {
    List<ClubWing> findByClubId(Long clubId);
}
