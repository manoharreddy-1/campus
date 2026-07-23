package com.campusconnect.repository;

import com.campusconnect.entity.Event;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface EventRepository extends MongoRepository<Event, Long> {
    List<Event> findByConductingClubId(Long clubId);
}
