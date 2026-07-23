package com.campusconnect.repository;

import com.campusconnect.entity.EventBookmark;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;
import java.util.Optional;

public interface EventBookmarkRepository extends MongoRepository<EventBookmark, Long> {
    Optional<EventBookmark> findByEventIdAndUserId(Long eventId, Long userId);
    List<EventBookmark> findByUserId(Long userId);
    boolean existsByEventIdAndUserId(Long eventId, Long userId);
}
