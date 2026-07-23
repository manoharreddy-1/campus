package com.campusconnect.repository;

import com.campusconnect.entity.EventCategory;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.Optional;

public interface EventCategoryRepository extends MongoRepository<EventCategory, Long> {
    Optional<EventCategory> findByName(String name);
}
