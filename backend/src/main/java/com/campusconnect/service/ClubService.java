package com.campusconnect.service;

import com.campusconnect.dto.ClubDto;
import com.campusconnect.dto.ClubMemberDto;
import com.campusconnect.dto.ClubWingDto;
import com.campusconnect.entity.*;
import com.campusconnect.exception.BadRequestException;
import com.campusconnect.exception.ResourceNotFoundException;
import com.campusconnect.mapper.DtoMapper;
import com.campusconnect.repository.ClubMemberRepository;
import com.campusconnect.repository.ClubRepository;
import com.campusconnect.repository.ClubWingRepository;
import com.campusconnect.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ClubService {
    private final ClubRepository clubRepository;
    private final ClubWingRepository clubWingRepository;
    private final ClubMemberRepository clubMemberRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    @Transactional
    public ClubDto createClub(ClubDto dto) {
        if (clubRepository.existsByName(dto.getName())) {
            throw new BadRequestException("Club name already exists");
        }
        Club club = new Club();
        club.setName(dto.getName());
        club.setDescription(dto.getDescription());
        club.setFacultyCoordinator(dto.getFacultyCoordinator());
        club.setLogoUrl(dto.getLogoUrl());
        club.setFacebookLink(dto.getFacebookLink());
        club.setTwitterLink(dto.getTwitterLink());
        club.setInstagramLink(dto.getInstagramLink());
        club.setLinkedinLink(dto.getLinkedinLink());

        Club savedClub = clubRepository.save(club);
        
        // Auto add wings if any
        if (dto.getWings() != null) {
            for (ClubWingDto wingDto : dto.getWings()) {
                ClubWing wing = new ClubWing();
                wing.setClub(savedClub);
                wing.setName(wingDto.getName());
                wing.setDescription(wingDto.getDescription());
                clubWingRepository.save(wing);
            }
        }
        
        return DtoMapper.toClubDto(savedClub, 0, false, null);
    }

    @Transactional
    public ClubDto updateClub(Long id, ClubDto dto) {
        Club club = clubRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Club not found with id: " + id));
        
        club.setName(dto.getName());
        club.setDescription(dto.getDescription());
        club.setFacultyCoordinator(dto.getFacultyCoordinator());
        club.setLogoUrl(dto.getLogoUrl());
        club.setFacebookLink(dto.getFacebookLink());
        club.setTwitterLink(dto.getTwitterLink());
        club.setInstagramLink(dto.getInstagramLink());
        club.setLinkedinLink(dto.getLinkedinLink());

        Club savedClub = clubRepository.save(club);
        long count = clubMemberRepository.countByClubId(id);
        return DtoMapper.toClubDto(savedClub, count, false, null);
    }

    @Transactional
    public void deleteClub(Long id) {
        if (!clubRepository.existsById(id)) {
            throw new ResourceNotFoundException("Club not found with id: " + id);
        }
        clubRepository.deleteById(id);
    }

    public List<ClubDto> getAllClubs(User currentUser) {
        return clubRepository.findAll().stream().map(club -> {
            long count = clubMemberRepository.countByClubId(club.getId());
            boolean joined = false;
            String myRole = null;
            if (currentUser != null) {
                var memberOpt = clubMemberRepository.findByClubIdAndUserId(club.getId(), currentUser.getId());
                if (memberOpt.isPresent()) {
                    joined = true;
                    myRole = memberOpt.get().getRoleInClub();
                }
            }
            return DtoMapper.toClubDto(club, count, joined, myRole);
        }).collect(Collectors.toList());
    }

    public ClubDto getClubById(Long id, User currentUser) {
        Club club = clubRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Club not found with id: " + id));
        long count = clubMemberRepository.countByClubId(id);
        boolean joined = false;
        String myRole = null;
        if (currentUser != null) {
            var memberOpt = clubMemberRepository.findByClubIdAndUserId(club.getId(), currentUser.getId());
            if (memberOpt.isPresent()) {
                joined = true;
                myRole = memberOpt.get().getRoleInClub();
            }
        }
        return DtoMapper.toClubDto(club, count, joined, myRole);
    }

    @Transactional
    public ClubWingDto addClubWing(Long clubId, ClubWingDto wingDto) {
        Club club = clubRepository.findById(clubId)
                .orElseThrow(() -> new ResourceNotFoundException("Club not found with id: " + clubId));
        ClubWing wing = new ClubWing();
        wing.setClub(club);
        wing.setName(wingDto.getName());
        wing.setDescription(wingDto.getDescription());
        ClubWing saved = clubWingRepository.save(wing);
        return DtoMapper.toClubWingDto(saved);
    }

    @Transactional
    public ClubDto joinClub(Long clubId, Long wingId, User currentUser) {
        Club club = clubRepository.findById(clubId)
                .orElseThrow(() -> new ResourceNotFoundException("Club not found with id: " + clubId));
        
        if (clubMemberRepository.existsByClubIdAndUserId(clubId, currentUser.getId())) {
            throw new BadRequestException("You are already a member of this club");
        }

        ClubWing wing = null;
        if (wingId != null) {
            wing = clubWingRepository.findById(wingId)
                    .orElseThrow(() -> new ResourceNotFoundException("Wing not found with id: " + wingId));
        }

        ClubMember member = new ClubMember();
        member.setClub(club);
        member.setUser(currentUser);
        member.setWing(wing);
        member.setRoleInClub("MEMBER");
        clubMemberRepository.save(member);

        // Notify member and admin/leads
        notificationService.createNotification(
            currentUser, 
            "Joined Club: " + club.getName(), 
            "Welcome to the " + club.getName() + "! We are glad to have you with us.", 
            "CLUB_JOINED"
        );

        long count = clubMemberRepository.countByClubId(clubId);
        return DtoMapper.toClubDto(club, count, true, "MEMBER");
    }

    @Transactional
    public ClubDto leaveClub(Long clubId, User currentUser) {
        Club club = clubRepository.findById(clubId)
                .orElseThrow(() -> new ResourceNotFoundException("Club not found with id: " + clubId));
        
        ClubMember member = clubMemberRepository.findByClubIdAndUserId(clubId, currentUser.getId())
                .orElseThrow(() -> new BadRequestException("You are not a member of this club"));

        clubMemberRepository.delete(member);
        long count = clubMemberRepository.countByClubId(clubId);
        return DtoMapper.toClubDto(club, count, false, null);
    }

    public List<ClubMemberDto> getClubMembers(Long clubId) {
        if (!clubRepository.existsById(clubId)) {
            throw new ResourceNotFoundException("Club not found with id: " + clubId);
        }
        return clubMemberRepository.findByClubId(clubId).stream()
                .map(DtoMapper::toClubMemberDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public void promoteMember(Long clubId, Long memberUserId, String role) {
        ClubMember member = clubMemberRepository.findByClubIdAndUserId(clubId, memberUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Membership record not found"));
        if (!role.equals("LEAD") && !role.equals("MEMBER")) {
            throw new BadRequestException("Invalid role. Role must be LEAD or MEMBER");
        }
        member.setRoleInClub(role);
        clubMemberRepository.save(member);

        // Notify user
        notificationService.createNotification(
            member.getUser(),
            "Role Updated in " + member.getClub().getName(),
            "Your role has been updated to " + role + " in " + member.getClub().getName() + ".",
            "CLUB_JOINED"
        );
    }
}
