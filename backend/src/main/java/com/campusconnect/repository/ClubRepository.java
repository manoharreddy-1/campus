package com.campusconnect.repository;

import com.campusconnect.entity.Club;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.Optional;

public interface ClubRepository extends MongoRepository<Club, Long> {
    Optional<Club> findByName(String name);
    boolean existsByName(String name);
}
