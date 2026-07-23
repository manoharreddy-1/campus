package com.campusconnect.repository;

import com.campusconnect.entity.AnnouncementLike;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.Optional;

public interface AnnouncementLikeRepository extends MongoRepository<AnnouncementLike, Long> {
    Optional<AnnouncementLike> findByAnnouncementIdAndUserId(Long announcementId, Long userId);
    boolean existsByAnnouncementIdAndUserId(Long announcementId, Long userId);
    long countByAnnouncementId(Long announcementId);
}
