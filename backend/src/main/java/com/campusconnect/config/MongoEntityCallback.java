package com.campusconnect.config;

import com.campusconnect.entity.*;
import com.campusconnect.service.SequenceGeneratorService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.mongodb.core.mapping.event.BeforeConvertCallback;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class MongoEntityCallback implements BeforeConvertCallback<Object> {
    private final SequenceGeneratorService sequenceGenerator;

    @Override
    public Object onBeforeConvert(Object entity, String collection) {
        if (entity instanceof User u && (u.getId() == null || u.getId() == 0)) {
            u.setId(sequenceGenerator.generateSequence("users_sequence"));
        } else if (entity instanceof Role r && (r.getId() == null || r.getId() == 0)) {
            r.setId(sequenceGenerator.generateSequence("roles_sequence"));
        } else if (entity instanceof Profile p && (p.getId() == null || p.getId() == 0)) {
            p.setId(sequenceGenerator.generateSequence("profiles_sequence"));
        } else if (entity instanceof Club c && (c.getId() == null || c.getId() == 0)) {
            c.setId(sequenceGenerator.generateSequence("clubs_sequence"));
        } else if (entity instanceof ClubWing w && (w.getId() == null || w.getId() == 0)) {
            w.setId(sequenceGenerator.generateSequence("club_wings_sequence"));
        } else if (entity instanceof ClubMember m && (m.getId() == null || m.getId() == 0)) {
            m.setId(sequenceGenerator.generateSequence("club_members_sequence"));
        } else if (entity instanceof EventCategory ec && (ec.getId() == null || ec.getId() == 0)) {
            ec.setId(sequenceGenerator.generateSequence("event_categories_sequence"));
        } else if (entity instanceof Event ev && (ev.getId() == null || ev.getId() == 0)) {
            ev.setId(sequenceGenerator.generateSequence("events_sequence"));
        } else if (entity instanceof EventRegistration reg && (reg.getId() == null || reg.getId() == 0)) {
            reg.setId(sequenceGenerator.generateSequence("event_registrations_sequence"));
        } else if (entity instanceof EventBookmark b && (b.getId() == null || b.getId() == 0)) {
            b.setId(sequenceGenerator.generateSequence("event_bookmarks_sequence"));
        } else if (entity instanceof GalleryItem gi && (gi.getId() == null || gi.getId() == 0)) {
            gi.setId(sequenceGenerator.generateSequence("gallery_items_sequence"));
        } else if (entity instanceof Announcement a && (a.getId() == null || a.getId() == 0)) {
            a.setId(sequenceGenerator.generateSequence("announcements_sequence"));
        } else if (entity instanceof AnnouncementComment ac && (ac.getId() == null || ac.getId() == 0)) {
            ac.setId(sequenceGenerator.generateSequence("announcement_comments_sequence"));
        } else if (entity instanceof AnnouncementLike al && (al.getId() == null || al.getId() == 0)) {
            al.setId(sequenceGenerator.generateSequence("announcement_likes_sequence"));
        } else if (entity instanceof Achievement ach && (ach.getId() == null || ach.getId() == 0)) {
            ach.setId(sequenceGenerator.generateSequence("achievements_sequence"));
        } else if (entity instanceof Notification n && (n.getId() == null || n.getId() == 0)) {
            n.setId(sequenceGenerator.generateSequence("notifications_sequence"));
        }
        return entity;
    }
}
