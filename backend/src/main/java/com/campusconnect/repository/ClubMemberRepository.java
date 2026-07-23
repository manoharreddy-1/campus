package com.campusconnect.repository;

import com.campusconnect.entity.ClubMember;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;
import java.util.Optional;

public interface ClubMemberRepository extends MongoRepository<ClubMember, Long> {
    Optional<ClubMember> findByClubIdAndUserId(Long clubId, Long userId);
    List<ClubMember> findByUserId(Long userId);
    List<ClubMember> findByClubId(Long clubId);
    boolean existsByClubIdAndUserId(Long clubId, Long userId);
    long countByClubId(Long clubId);
}
