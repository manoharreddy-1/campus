package com.campusconnect.repository;

import com.campusconnect.entity.Announcement;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface AnnouncementRepository extends MongoRepository<Announcement, Long> {
    List<Announcement> findByClubId(Long clubId);
}
