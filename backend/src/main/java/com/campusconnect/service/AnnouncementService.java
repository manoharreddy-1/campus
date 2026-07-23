package com.campusconnect.service;

import com.campusconnect.dto.AnnouncementDto;
import com.campusconnect.dto.CommentDto;
import com.campusconnect.entity.*;
import com.campusconnect.exception.BadRequestException;
import com.campusconnect.exception.ResourceNotFoundException;
import com.campusconnect.mapper.DtoMapper;
import com.campusconnect.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AnnouncementService {
    private final AnnouncementRepository announcementRepository;
    private final AnnouncementCommentRepository commentRepository;
    private final AnnouncementLikeRepository likeRepository;
    private final ClubRepository clubRepository;
    private final ClubMemberRepository clubMemberRepository;
    private final NotificationService notificationService;

    @Transactional
    public AnnouncementDto createAnnouncement(AnnouncementDto dto, User currentUser) {
        Club club = clubRepository.findById(dto.getClubId())
                .orElseThrow(() -> new ResourceNotFoundException("Club not found"));

        // Verify user is ADMIN or a LEAD of this club
        boolean isAdmin = currentUser.getRoles().stream().anyMatch(r -> r.getName().equals("ADMIN"));
        boolean isLead = clubMemberRepository.findByClubIdAndUserId(club.getId(), currentUser.getId())
                .map(m -> m.getRoleInClub().equals("LEAD")).orElse(false);
        if (!isAdmin && !isLead) {
            throw new BadRequestException("Only admins and club leads can post announcements");
        }

        Announcement ann = new Announcement();
        ann.setClub(club);
        ann.setTitle(dto.getTitle());
        ann.setContent(dto.getContent());
        ann.setImageUrl(dto.getImageUrl());
        ann.setCategory(dto.getCategory() != null ? dto.getCategory() : "ANNOUNCEMENT");
        ann.setCreatedBy(currentUser);

        Announcement saved = announcementRepository.save(ann);

        // Notify all club members of the new announcement
        List<ClubMember> members = clubMemberRepository.findByClubId(club.getId());
        for (ClubMember member : members) {
            notificationService.createNotification(
                member.getUser(),
                "New Club Announcement in " + club.getName(),
                club.getName() + " posted a new circular: \"" + saved.getTitle() + "\"",
                "ANNOUNCEMENT_POSTED"
            );
        }

        return DtoMapper.toAnnouncementDto(saved, 0, 0, false);
    }

    @Transactional
    public void deleteAnnouncement(Long id) {
        if (!announcementRepository.existsById(id)) {
            throw new ResourceNotFoundException("Announcement not found");
        }
        announcementRepository.deleteById(id);
    }

    public List<AnnouncementDto> getAllAnnouncements(User currentUser) {
        return announcementRepository.findAll().stream().map(ann -> {
            long likes = likeRepository.countByAnnouncementId(ann.getId());
            long comments = commentRepository.findByAnnouncementId(ann.getId()).size();
            boolean liked = false;
            if (currentUser != null) {
                liked = likeRepository.existsByAnnouncementIdAndUserId(ann.getId(), currentUser.getId());
            }
            return DtoMapper.toAnnouncementDto(ann, likes, comments, liked);
        }).collect(Collectors.toList());
    }

    public List<AnnouncementDto> getAnnouncementsByClub(Long clubId, User currentUser) {
        if (!clubRepository.existsById(clubId)) {
            throw new ResourceNotFoundException("Club not found");
        }
        return announcementRepository.findByClubId(clubId).stream().map(ann -> {
            long likes = likeRepository.countByAnnouncementId(ann.getId());
            long comments = commentRepository.findByAnnouncementId(ann.getId()).size();
            boolean liked = false;
            if (currentUser != null) {
                liked = likeRepository.existsByAnnouncementIdAndUserId(ann.getId(), currentUser.getId());
            }
            return DtoMapper.toAnnouncementDto(ann, likes, comments, liked);
        }).collect(Collectors.toList());
    }

    @Transactional
    public CommentDto addComment(Long announcementId, CommentDto dto, User currentUser) {
        Announcement ann = announcementRepository.findById(announcementId)
                .orElseThrow(() -> new ResourceNotFoundException("Announcement not found"));

        AnnouncementComment comment = new AnnouncementComment();
        comment.setAnnouncement(ann);
        comment.setUser(currentUser);
        comment.setCommentText(dto.getCommentText());
        
        AnnouncementComment saved = commentRepository.save(comment);
        return DtoMapper.toCommentDto(saved);
    }

    @Transactional
    public void deleteComment(Long commentId, User currentUser) {
        AnnouncementComment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new ResourceNotFoundException("Comment not found"));
        // Only author or admin can delete
        boolean isAdmin = currentUser.getRoles().stream().anyMatch(r -> r.getName().equals("ADMIN"));
        if (!comment.getUser().getId().equals(currentUser.getId()) && !isAdmin) {
            throw new BadRequestException("You are not authorized to delete this comment");
        }
        commentRepository.delete(comment);
    }

    @Transactional
    public void likeAnnouncement(Long announcementId, User currentUser) {
        Announcement ann = announcementRepository.findById(announcementId)
                .orElseThrow(() -> new ResourceNotFoundException("Announcement not found"));
        
        if (likeRepository.existsByAnnouncementIdAndUserId(announcementId, currentUser.getId())) {
            throw new BadRequestException("You already liked this announcement");
        }

        AnnouncementLike like = new AnnouncementLike();
        like.setAnnouncement(ann);
        like.setUser(currentUser);
        likeRepository.save(like);
    }

    @Transactional
    public void unlikeAnnouncement(Long announcementId, User currentUser) {
        AnnouncementLike like = likeRepository.findByAnnouncementIdAndUserId(announcementId, currentUser.getId())
                .orElseThrow(() -> new BadRequestException("You have not liked this announcement yet"));
        likeRepository.delete(like);
    }

    public List<CommentDto> getComments(Long announcementId) {
        if (!announcementRepository.existsById(announcementId)) {
            throw new ResourceNotFoundException("Announcement not found");
        }
        return commentRepository.findByAnnouncementId(announcementId).stream()
                .map(DtoMapper::toCommentDto)
                .collect(Collectors.toList());
    }
}
