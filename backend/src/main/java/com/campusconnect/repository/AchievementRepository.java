package com.campusconnect.repository;

import com.campusconnect.entity.Achievement;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface AchievementRepository extends MongoRepository<Achievement, Long> {
}
