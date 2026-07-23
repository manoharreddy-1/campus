export interface Profile {
  bio: string;
  profilePicUrl: string;
  githubLink: string;
  linkedinLink: string;
  contactNumber: string;
}

export interface User {
  id: number;
  name: string;
  rollNumber: string;
  email: string;
  department: string;
  year: number;
  roles: string[];
  profile: Profile | null;
  points?: number;
}

export interface ClubWing {
  id: number;
  name: string;
  description: string;
}

export interface Club {
  id: number;
  name: string;
  description: string;
  facultyCoordinator: string;
  logoUrl: string;
  facebookLink: string;
  twitterLink: string;
  instagramLink: string;
  linkedinLink: string;
  wings: ClubWing[];
  membersCount: number;
  joined: boolean;
  myRoleInClub: string | null; // 'LEAD' | 'MEMBER'
}

export interface ClubMember {
  id: number;
  userId: number;
  userName: string;
  userEmail: string;
  rollNumber: string;
  department: string;
  year: number;
  roleInClub: string; // 'LEAD' | 'MEMBER'
  wingId: number | null;
  wingName: string | null;
  joinedAt: string;
}

export interface EventCategory {
  id: number;
  name: string;
  description: string;
}

export interface Event {
  id: number;
  name: string;
  description: string;
  bannerUrl: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM:SS
  venue: string;
  categoryId: number;
  categoryName: string;
  registrationDeadline: string; // YYYY-MM-DD
  registrationLink: string;
  maxParticipants: number;
  conductingClubId: number;
  conductingClubName: string;
  registrationsCount: number;
  bookmarked: boolean;
  registered: boolean;
  attendanceStatus: string | null; // 'PRESENT' | 'ABSENT'
  qrCodeData: string | null;
  createdAt: string;
}

export interface Registration {
  id: number;
  eventId: number;
  eventName: string;
  eventDate: string;
  userId: number;
  userName: string;
  userEmail: string;
  userRollNumber: string;
  userDepartment: string;
  userYear: number;
  registrationDate: string;
  attendanceStatus: string; // 'PRESENT' | 'ABSENT'
  qrCodeData: string;
  feedbackRating: number | null;
  feedbackComment: string | null;
}

export interface Announcement {
  id: number;
  clubId: number;
  clubName: string;
  clubLogo: string;
  title: string;
  content: string;
  imageUrl: string;
  category: string; // 'ANNOUNCEMENT' | 'RESULT' | 'CIRCULAR' | 'MEETING'
  createdByName: string;
  createdAt: string;
  likesCount: number;
  commentsCount: number;
  likedByMe: boolean;
}

export interface Comment {
  id: number;
  announcementId: number;
  userId: number;
  userName: string;
  userRollNumber: string;
  userDepartment: string;
  userProfilePic: string | null;
  commentText: string;
  createdAt: string;
}

export interface Achievement {
  id: number;
  title: string;
  description: string;
  category: string; // 'HACKATHON' | 'PLACEMENT' | 'CERTIFICATION' | 'CLUB' | 'SPORTS'
  studentName: string;
  studentRollNumber: string;
  date: string;
  imageUrl: string;
  createdAt: string;
}

export interface Notification {
  id: number;
  title: string;
  message: string;
  read: boolean;
  type: string; // 'EVENT_ADDED' | 'DEADLINE_NEAR' | 'ANNOUNCEMENT_POSTED' | 'CLUB_JOINED'
  createdAt: string;
}

export interface ClubStat {
  id: number;
  name: string;
  membersCount: number;
  eventsCount: number;
  announcementsCount: number;
  score: number;
  rank: number;
}

export interface DepartmentStat {
  department: string;
  studentsCount: number;
}

export interface DashboardStats {
  upcomingEventsCount?: number;
  joinedClubsCount?: number;
  registeredEventsCount?: number;
  unreadNotificationsCount?: number;

  totalUsers?: number;
  totalClubs?: number;
  totalEvents?: number;
  totalRegistrations?: number;
  clubStatistics?: ClubStat[];
  departmentStatistics?: DepartmentStat[];
}

export interface LoginRequest {
  email: string;
  password?: string;
}

export interface SignupRequest {
  name: string;
  rollNumber: string;
  email: string;
  department: string;
  year: number;
  password?: string;
}
