package com.campusconnect.repository;

import com.campusconnect.entity.GalleryItem;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface GalleryRepository extends MongoRepository<GalleryItem, Long> {
    List<GalleryItem> findByEventId(Long eventId);
}
