package com.campusconnect.config;

import com.campusconnect.entity.*;
import com.campusconnect.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Collections;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {
    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    
    // Clubs repositories
    private final ClubRepository clubRepository;
    private final ClubWingRepository clubWingRepository;
    private final ClubMemberRepository clubMemberRepository;

    // Events repositories
    private final EventCategoryRepository eventCategoryRepository;
    private final EventRepository eventRepository;
    private final EventRegistrationRepository eventRegistrationRepository;
    private final EventBookmarkRepository eventBookmarkRepository;
    private final GalleryRepository galleryRepository;

    // Notices & Achievements
    private final AnnouncementRepository announcementRepository;
    private final AnnouncementCommentRepository announcementCommentRepository;
    private final AnnouncementLikeRepository announcementLikeRepository;
    private final AchievementRepository achievementRepository;
    
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // 1. Roles
        Role studentRole = roleRepository.findByName("STUDENT")
                .orElseGet(() -> roleRepository.save(new Role(null, "STUDENT")));
        Role adminRole = roleRepository.findByName("ADMIN")
                .orElseGet(() -> roleRepository.save(new Role(null, "ADMIN")));

        // 2. Event Categories
        EventCategory hackathonCat = eventCategoryRepository.findByName("Hackathon")
                .orElseGet(() -> eventCategoryRepository.save(new EventCategory(null, "Hackathon", "Competitive coding and prototyping tournaments")));
        EventCategory sportsCat = eventCategoryRepository.findByName("Sports")
                .orElseGet(() -> eventCategoryRepository.save(new EventCategory(null, "Sports", "Athletic and outdoor campus leagues")));
        EventCategory culturalCat = eventCategoryRepository.findByName("Cultural")
                .orElseGet(() -> eventCategoryRepository.save(new EventCategory(null, "Cultural", "Music, dance, and arts festivals")));

        // 3. Default Users
        User adminUser = null;
        if (userRepository.findByEmail("admin@college.com").isEmpty()) {
            User admin = new User();
            admin.setName("System Admin");
            admin.setRollNumber("ADM01");
            admin.setEmail("admin@college.com");
            admin.setDepartment("ADMINISTRATION");
            admin.setYear(4);
            admin.setPassword(passwordEncoder.encode("password"));
            admin.setRoles(Collections.singleton(adminRole));

            Profile profile = new Profile();
            profile.setUser(admin);
            profile.setBio("CampusNexus Administration Coordinator.");
            profile.setProfilePicUrl("https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&q=80&w=150");
            admin.setProfile(profile);
            adminUser = userRepository.save(admin);
        } else {
            adminUser = userRepository.findByEmail("admin@college.com").orElse(null);
        }

        User studentUser = null;
        if (userRepository.findByEmail("student@college.com").isEmpty()) {
            User student = new User();
            student.setName("Manohar Reddy");
            student.setRollNumber("20CSE04");
            student.setEmail("student@college.com");
            student.setDepartment("CSE");
            student.setYear(3);
            student.setPassword(passwordEncoder.encode("password"));
            student.setRoles(Collections.singleton(studentRole));

            Profile profile = new Profile();
            profile.setUser(student);
            profile.setBio("Enthusiastic developer and tech lead.");
            profile.setProfilePicUrl("https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150");
            student.setProfile(profile);
            studentUser = userRepository.save(student);
        }

        // --- CLEAR OLD DATA IN THE CORRECT FOREIGN KEY ORDER ---
        announcementCommentRepository.deleteAll();
        announcementLikeRepository.deleteAll();
        announcementRepository.deleteAll();

        eventRegistrationRepository.deleteAll();
        eventBookmarkRepository.deleteAll();
        galleryRepository.deleteAll();
        eventRepository.deleteAll();

        clubMemberRepository.deleteAll();
        clubWingRepository.deleteAll();
        clubRepository.deleteAll();

        achievementRepository.deleteAll();

        // 4. Seed new clubs: MLSC, GFG, and Google Club
        
        // Club 1: MLSC
        Club mlsc = new Club();
        mlsc.setName("MLSC");
        mlsc.setDescription("Microsoft Learn Student Club - Empowering students to build developer skills with Microsoft technologies, cloud computing, and community hackathons.");
        mlsc.setFacultyCoordinator("Dr. A. K. Verma (IT Dept)");
        mlsc.setLogoUrl("https://img.icons8.com/color/512/microsoft.png");
        mlsc.setFacebookLink("https://facebook.com/mlsc");
        mlsc.setTwitterLink("https://twitter.com/mlsc");
        mlsc.setInstagramLink("https://instagram.com/mlsc");
        mlsc.setLinkedinLink("https://linkedin.com/company/mlsc");
        mlsc = clubRepository.save(mlsc);

        ClubWing azureWing = new ClubWing(null, mlsc, "Azure Cloud Development", "Focuses on cloud services, hosting architectures, and virtual network setups.");
        ClubWing dotnetWing = new ClubWing(null, mlsc, "DotNet Development", "Focuses on backend systems building with C# and Web APIs.");
        clubWingRepository.save(azureWing);
        clubWingRepository.save(dotnetWing);

        // Club 2: GFG
        Club gfg = new Club();
        gfg.setName("GFG");
        gfg.setDescription("Geeks for Geeks Club - Dedicated to competitive programming, data structures, algorithms, and technical interview preparation.");
        gfg.setFacultyCoordinator("Prof. S. R. Mehta (CSE Dept)");
        gfg.setLogoUrl("https://upload.wikimedia.org/wikipedia/commons/e/eb/GeeksForGeeks_logo.png");
        gfg.setFacebookLink("https://facebook.com/gfg");
        gfg.setInstagramLink("https://instagram.com/gfg");
        gfg.setLinkedinLink("https://linkedin.com/company/gfg");
        gfg = clubRepository.save(gfg);

        ClubWing dsaWing = new ClubWing(null, gfg, "Algorithms & DS", "Weekly competitive reviews of binary trees, graphs, and dynamic programming.");
        ClubWing interviewWing = new ClubWing(null, gfg, "Interview Prep", "Mock coding interviews and resume building workshops.");
        clubWingRepository.save(dsaWing);
        clubWingRepository.save(interviewWing);

        // Club 3: Google Club
        Club googleClub = new Club();
        googleClub.setName("Google Club");
        googleClub.setDescription("Google Developer Student Club - Focuses on Google developer technologies, mobile development (Flutter/Android), cloud infrastructure, and the Solution Challenge initiative.");
        googleClub.setFacultyCoordinator("Dr. P. V. Rao (ECE Dept)");
        googleClub.setLogoUrl("https://img.icons8.com/color/512/google-logo.png");
        googleClub.setInstagramLink("https://instagram.com/gdsc");
        googleClub.setLinkedinLink("https://linkedin.com/company/gdsc");
        googleClub = clubRepository.save(googleClub);

        ClubWing flutterWing = new ClubWing(null, googleClub, "Flutter & Mobile Dev", "Teaches cross-platform application building with Dart.");
        ClubWing gcpWing = new ClubWing(null, googleClub, "Google Cloud Platform", "Focuses on Serverless APIs, Kubernetes clusters, and Firebase DB models.");
        clubWingRepository.save(flutterWing);
        clubWingRepository.save(gcpWing);

        // 5. Seed Events linked to new clubs
        Event codesprint = new Event();
        codesprint.setName("MLSC CodeSprint Hackathon 2026");
        codesprint.setDescription("Join the largest hackathon on campus conducted by MLSC! 24 hours of coding, building, and presenting prototype systems for Microsoft Azure tracks.");
        codesprint.setBannerUrl("https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=800&q=80");
        codesprint.setDate(LocalDate.now().plusDays(2)); 
        codesprint.setTime(LocalTime.of(10, 0, 0));
        codesprint.setVenue("APJ Abdul Kalam Auditorium");
        codesprint.setCategory(hackathonCat);
        codesprint.setConductingClub(mlsc);
        codesprint.setMaxParticipants(200);
        codesprint.setRegistrationDeadline(LocalDate.now().plusDays(1));
        codesprint.setCreatedBy(adminUser);
        eventRepository.save(codesprint);

        Event dsaWorkshop = new Event();
        dsaWorkshop.setName("GFG Dynamic Programming Bootcamp");
        dsaWorkshop.setDescription("Struggling with DP? Join Geeks for Geeks for a 3-hour intensive session breaking down knapsack problems, LCS, and matrix chains.");
        dsaWorkshop.setBannerUrl("https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80");
        dsaWorkshop.setDate(LocalDate.now().plusDays(6));
        dsaWorkshop.setTime(LocalTime.of(14, 0, 0));
        dsaWorkshop.setVenue("CSE Seminar Hall");
        dsaWorkshop.setCategory(hackathonCat);
        dsaWorkshop.setConductingClub(gfg);
        dsaWorkshop.setMaxParticipants(120);
        dsaWorkshop.setRegistrationDeadline(LocalDate.now().plusDays(5));
        dsaWorkshop.setCreatedBy(adminUser);
        eventRepository.save(dsaWorkshop);

        // 6. Announcements Linked to New Clubs
        Announcement mlscNotice = new Announcement();
        mlscNotice.setClub(mlsc);
        mlscNotice.setTitle("Cloud Architect Core recruitment open!");
        mlscNotice.setContent("MLSC is looking for Cloud Architecture leads. Check the requirements in the handbook and submit your nomination form by this Friday!");
        mlscNotice.setCategory("ANNOUNCEMENT");
        mlscNotice.setImageUrl("https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=800&q=80");
        mlscNotice.setCreatedBy(adminUser);
        mlscNotice.setCreatedAt(java.time.LocalDateTime.now());
        announcementRepository.save(mlscNotice);

        Announcement googleNotice = new Announcement();
        googleNotice.setClub(googleClub);
        googleNotice.setTitle("Solution Challenge Ideation Session");
        googleNotice.setContent("Google Developer Student Club is organizing an brainstorming session on sustainable development goals. Join us this Saturday at ECE Lab 3!");
        googleNotice.setCategory("ANNOUNCEMENT");
        googleNotice.setCreatedBy(adminUser);
        googleNotice.setCreatedAt(java.time.LocalDateTime.now());
        announcementRepository.save(googleNotice);

        // 7. Seed Achievements
        Achievement icpc = new Achievement();
        icpc.setTitle("GFG Members Bag 1st Rank at ICPC Regionals!");
        icpc.setDescription("Our university GFG team 'Runtime Terror' secured the 1st position in the ACM ICPC Regional competition held at Kolkata!");
        icpc.setCategory("HACKATHON");
        icpc.setStudentName("John Doe, Alice Smith, Bob Roy");
        icpc.setStudentRollNumber("20CSE01, 20CSE02, 20CSE03");
        icpc.setDate(LocalDate.now().minusDays(15));
        icpc.setImageUrl("https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=800&q=80");
        achievementRepository.save(icpc);

        Achievement placement = new Achievement();
        placement.setTitle("Premium Placements: CSE Student Hired at Google!");
        placement.setDescription("Hearty congratulations to Manohar Reddy (Department of Computer Science & Engineering) for bagging a software engineering internship role at Google with a pre-placement offer!");
        placement.setCategory("PLACEMENT");
        placement.setStudentName("Manohar Reddy");
        placement.setStudentRollNumber("20CSE04");
        placement.setDate(LocalDate.now().minusDays(3));
        placement.setImageUrl("https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=800&q=80");
        achievementRepository.save(placement);
    }
}
