package com.campusconnect.repository;

import com.campusconnect.entity.AnnouncementComment;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface AnnouncementCommentRepository extends MongoRepository<AnnouncementComment, Long> {
    List<AnnouncementComment> findByAnnouncementId(Long announcementId);
}
