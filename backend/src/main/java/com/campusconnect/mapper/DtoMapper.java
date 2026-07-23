package com.campusconnect.mapper;

import com.campusconnect.dto.*;
import com.campusconnect.entity.*;
import java.util.stream.Collectors;

public class DtoMapper {

    public static UserResponse toUserResponse(User user) {
        return toUserResponse(user, null);
    }

    public static UserResponse toUserResponse(User user, Integer points) {
        if (user == null) return null;
        UserResponse response = new UserResponse();
        response.setId(user.getId());
        response.setName(user.getName());
        response.setRollNumber(user.getRollNumber());
        response.setEmail(user.getEmail());
        response.setDepartment(user.getDepartment());
        response.setYear(user.getYear());
        response.setRoles(user.getRoles().stream().map(Role::getName).collect(Collectors.toSet()));
        response.setPoints(points);
        
        if (user.getProfile() != null) {
            ProfileDto profileDto = new ProfileDto(
                user.getProfile().getBio(),
                user.getProfile().getProfilePicUrl(),
                user.getProfile().getGithubLink(),
                user.getProfile().getLinkedinLink(),
                user.getProfile().getContactNumber()
            );
            response.setProfile(profileDto);
        }
        return response;
    }

    public static ClubWingDto toClubWingDto(ClubWing wing) {
        if (wing == null) return null;
        return new ClubWingDto(wing.getId(), wing.getName(), wing.getDescription());
    }

    public static ClubDto toClubDto(Club club, long membersCount, boolean joined, String myRoleInClub) {
        if (club == null) return null;
        ClubDto dto = new ClubDto();
        dto.setId(club.getId());
        dto.setName(club.getName());
        dto.setDescription(club.getDescription());
        dto.setFacultyCoordinator(club.getFacultyCoordinator());
        dto.setLogoUrl(club.getLogoUrl());
        dto.setFacebookLink(club.getFacebookLink());
        dto.setTwitterLink(club.getTwitterLink());
        dto.setInstagramLink(club.getInstagramLink());
        dto.setLinkedinLink(club.getLinkedinLink());
        if (club.getWings() != null) {
            dto.setWings(club.getWings().stream().map(DtoMapper::toClubWingDto).collect(Collectors.toList()));
        }
        dto.setMembersCount(membersCount);
        dto.setJoined(joined);
        dto.setMyRoleInClub(myRoleInClub);
        return dto;
    }

    public static ClubMemberDto toClubMemberDto(ClubMember member) {
        if (member == null) return null;
        ClubMemberDto dto = new ClubMemberDto();
        dto.setId(member.getId());
        dto.setUserId(member.getUser().getId());
        dto.setUserName(member.getUser().getName());
        dto.setUserEmail(member.getUser().getEmail());
        dto.setRollNumber(member.getUser().getRollNumber());
        dto.setDepartment(member.getUser().getDepartment());
        dto.setYear(member.getUser().getYear());
        dto.setRoleInClub(member.getRoleInClub());
        if (member.getWing() != null) {
            dto.setWingId(member.getWing().getId());
            dto.setWingName(member.getWing().getName());
        }
        dto.setJoinedAt(member.getJoinedAt());
        return dto;
    }

    public static EventDto toEventDto(Event event, long registrationsCount, boolean bookmarked, boolean registered, String attendanceStatus, String qrCodeData) {
        if (event == null) return null;
        EventDto dto = new EventDto();
        dto.setId(event.getId());
        dto.setName(event.getName());
        dto.setDescription(event.getDescription());
        dto.setBannerUrl(event.getBannerUrl());
        dto.setDate(event.getDate());
        dto.setTime(event.getTime());
        dto.setVenue(event.getVenue());
        if (event.getCategory() != null) {
            dto.setCategoryId(event.getCategory().getId());
            dto.setCategoryName(event.getCategory().getName());
        }
        dto.setRegistrationDeadline(event.getRegistrationDeadline());
        dto.setRegistrationLink(event.getRegistrationLink());
        dto.setMaxParticipants(event.getMaxParticipants());
        if (event.getConductingClub() != null) {
            dto.setConductingClubId(event.getConductingClub().getId());
            dto.setConductingClubName(event.getConductingClub().getName());
        }
        dto.setRegistrationsCount(registrationsCount);
        dto.setBookmarked(bookmarked);
        dto.setRegistered(registered);
        dto.setAttendanceStatus(attendanceStatus);
        dto.setQrCodeData(qrCodeData);
        dto.setCreatedAt(event.getCreatedAt());
        return dto;
    }

    public static RegistrationDto toRegistrationDto(EventRegistration reg) {
        if (reg == null) return null;
        RegistrationDto dto = new RegistrationDto();
        dto.setId(reg.getId());
        dto.setEventId(reg.getEvent().getId());
        dto.setEventName(reg.getEvent().getName());
        dto.setEventDate(reg.getEvent().getDate());
        dto.setUserId(reg.getUser().getId());
        dto.setUserName(reg.getUser().getName());
        dto.setUserEmail(reg.getUser().getEmail());
        dto.setUserRollNumber(reg.getUser().getRollNumber());
        dto.setUserDepartment(reg.getUser().getDepartment());
        dto.setUserYear(reg.getUser().getYear());
        dto.setRegistrationDate(reg.getRegistrationDate());
        dto.setAttendanceStatus(reg.getAttendanceStatus());
        dto.setQrCodeData(reg.getQrCodeData());
        dto.setFeedbackRating(reg.getFeedbackRating());
        dto.setFeedbackComment(reg.getFeedbackComment());
        return dto;
    }

    public static AnnouncementDto toAnnouncementDto(Announcement announcement, long likesCount, long commentsCount, boolean likedByMe) {
        if (announcement == null) return null;
        AnnouncementDto dto = new AnnouncementDto();
        dto.setId(announcement.getId());
        dto.setClubId(announcement.getClub().getId());
        dto.setClubName(announcement.getClub().getName());
        dto.setClubLogo(announcement.getClub().getLogoUrl());
        dto.setTitle(announcement.getTitle());
        dto.setContent(announcement.getContent());
        dto.setImageUrl(announcement.getImageUrl());
        dto.setCategory(announcement.getCategory());
        if (announcement.getCreatedBy() != null) {
            dto.setCreatedByName(announcement.getCreatedBy().getName());
        }
        dto.setCreatedAt(announcement.getCreatedAt());
        dto.setLikesCount(likesCount);
        dto.setCommentsCount(commentsCount);
        dto.setLikedByMe(likedByMe);
        return dto;
    }

    public static CommentDto toCommentDto(AnnouncementComment comment) {
        if (comment == null) return null;
        CommentDto dto = new CommentDto();
        dto.setId(comment.getId());
        dto.setAnnouncementId(comment.getAnnouncement().getId());
        dto.setUserId(comment.getUser().getId());
        dto.setUserName(comment.getUser().getName());
        dto.setUserRollNumber(comment.getUser().getRollNumber());
        dto.setUserDepartment(comment.getUser().getDepartment());
        if (comment.getUser().getProfile() != null) {
            dto.setUserProfilePic(comment.getUser().getProfile().getProfilePicUrl());
        }
        dto.setCommentText(comment.getCommentText());
        dto.setCreatedAt(comment.getCreatedAt());
        return dto;
    }

    public static AchievementDto toAchievementDto(Achievement ach) {
        if (ach == null) return null;
        return new AchievementDto(
            ach.getId(),
            ach.getTitle(),
            ach.getDescription(),
            ach.getCategory(),
            ach.getStudentName(),
            ach.getStudentRollNumber(),
            ach.getDate(),
            ach.getImageUrl(),
            ach.getCreatedAt()
        );
    }

    public static NotificationDto toNotificationDto(Notification n) {
        if (n == null) return null;
        return new NotificationDto(
            n.getId(),
            n.getTitle(),
            n.getMessage(),
            n.getIsRead(),
            n.getType(),
            n.getCreatedAt()
        );
    }
}
