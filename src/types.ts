export type Language = 'en' | 'ka';
export type ThemeMode = 'dark' | 'light';

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'STUDENT' | 'ADMIN';
  phone?: string;
  avatar?: string;
  createdAt: string;
}

export interface CourseCurriculumModule {
  titleEn: string;
  titleKa: string;
  topicsEn: string[];
  topicsKa: string[];
  durationWeeks: number;
}

export interface Course {
  id: string;
  titleEn: string;
  titleKa: string;
  descriptionEn: string;
  descriptionKa: string;
  status: 'AVAILABLE' | 'COMING_SOON';
  priceGel: number;
  durationEn: string;
  durationKa: string;
  lessonsCount: number;
  projectsCount: number;
  category: string;
  instructorName: string;
  instructorRoleEn: string;
  instructorRoleKa: string;
  curriculum: CourseCurriculumModule[];
  createdAt: string;
}

export interface Purchase {
  id: string;
  userId: string;
  courseId: string;
  status: 'PENDING' | 'ACTIVE' | 'REVOKED';
  enrolledAt: string;
  progressPercentage: number;
  completedLessons: number;
  completedLessonIds?: string[];
}

export interface Payment {
  id: string;
  userId: string;
  courseId: string;
  amountGel: number;
  method: 'STRIPE_CARD' | 'MANUAL_BANK_TRANSFER';
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  referenceNumber?: string;
  screenshotUrl?: string;
  cardLastFour?: string;
  createdAt: string;
  approvedAt?: string;
  approvedBy?: string;
  userName?: string;
  userEmail?: string;
  courseTitle?: string;
}

export interface Homework {
  id: string;
  userId: string;
  courseId: string;
  lessonTitle: string;
  submissionUrl: string;
  notes?: string;
  status: 'SUBMITTED' | 'GRADED' | 'REVISION_NEEDED';
  grade?: number;
  feedback?: string;
  submittedAt: string;
  userName?: string;
  userEmail?: string;
}

export interface Certificate {
  id: string;
  userId: string;
  courseId: string;
  certificateNumber: string;
  issueDate: string;
  pdfUrl: string;
}

export interface Message {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'NEW' | 'READ' | 'REPLIED';
  createdAt: string;
}

export interface Announcement {
  id: string;
  titleEn: string;
  titleKa: string;
  contentEn: string;
  contentKa: string;
  authorName: string;
  targetRole: 'ALL' | 'STUDENT' | 'ADMIN';
  createdAt: string;
}

export interface PlatformStats {
  totalStudents: number;
  totalCourses: number;
  totalPurchases: number;
  totalRevenueGel: number;
  pendingPayments: number;
  totalMessages: number;
  totalCertificates: number;
}

export interface StudentCourseRegistration {
  courseId: string;
  courseTitle: string;
  courseTitleKa: string;
  registrationStatus: 'ACTIVE' | 'PENDING' | 'REJECTED' | 'REVOKED';
  registeredOnCourseAt: string;
  paymentMethod?: 'STRIPE_CARD' | 'MANUAL_BANK_TRANSFER';
  amountGel?: number;
  progressPercentage?: number;
}

export interface WebsiteRegisteredStudent {
  userId: string;
  name: string;
  email: string;
  phone: string;
  registeredOnWebsiteAt: string;
  isCourseRegistered: boolean;
  coursesCount: number;
  courses: StudentCourseRegistration[];
}

export interface CourseRegisteredEntry {
  studentId: string;
  studentName: string;
  studentEmail: string;
  studentPhone: string;
  courseId: string;
  courseTitle: string;
  courseTitleKa: string;
  status: 'ACTIVE' | 'PENDING' | 'REJECTED' | 'REVOKED';
  registeredOnWebsiteAt: string;
  registeredOnCourseAt: string;
  paymentMethod?: 'STRIPE_CARD' | 'MANUAL_BANK_TRANSFER';
  amountGel?: number;
  progressPercentage?: number;
}

export interface CourseEnrollmentSummary {
  courseId: string;
  courseTitle: string;
  courseTitleKa: string;
  totalRegistered: number;
  activeCount: number;
  pendingCount: number;
  students: {
    studentId: string;
    studentName: string;
    studentEmail: string;
    studentPhone: string;
    status: 'ACTIVE' | 'PENDING' | 'REJECTED' | 'REVOKED';
    registeredOnCourseAt: string;
  }[];
}

export interface WaitlistEntry {
  id: string;
  email: string;
  courseId: string;
  courseTitle: string;
  createdAt: string;
}

export interface VerifiedCertificate {
  valid: boolean;
  certificateNumber: string;
  issueDate: string;
  studentName: string;
  courseId: string;
  courseTitle: string;
  courseTitleKa: string;
  category: string;
  instructorName: string;
}

export interface RegisteredStudentsDatabase {
  updatedAt: string;
  summary: {
    totalWebsiteRegisteredStudents: number;
    totalCourseRegisteredStudents: number;
    totalActiveCourseEnrollments: number;
    totalPendingCourseRegistrations: number;
  };
  websiteRegisteredStudents: WebsiteRegisteredStudent[];
  courseRegisteredStudents: CourseRegisteredEntry[];
  whoRegisteredOnWhichCourse: CourseEnrollmentSummary[];
}
