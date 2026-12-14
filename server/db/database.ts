import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

// Database Interfaces matching User Requirements
export interface User {
  id: string; 
  email: string;
  name: string;
  passwordHash: string;
  role: 'STUDENT' | 'ADMIN';
  createdAt: string;
  avatar?: string;
  phone?: string;
}

export interface Admin {
  id: string;
  userId: string;
  department: string;
  permissions: string[];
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
  curriculum: {
    titleEn: string;
    titleKa: string;
    topicsEn: string[];
    topicsKa: string[];
    durationWeeks: number;
  }[];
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
}

export interface Assignment {
  id: string; courseId: string; lessonTitle: string; title: string; description: string; deadline?: string; createdAt: string; createdBy: string;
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

export interface Session {
  id: string;
  userId: string;
  token: string;
  ipAddress: string;
  userAgent: string;
  expiresAt: string;
}

export interface WaitlistEntry {
  id: string;
  email: string;
  courseId: string;
  courseTitle: string;
  createdAt: string;
}

export interface PasswordResetToken {
  id: string;
  userId: string;
  email: string;
  codeHash: string;
  expiresAt: string;
  used: boolean;
  createdAt: string;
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

export interface DatabaseSchema {
  users: User[];
  admins: Admin[];
  courses: Course[];
  purchases: Purchase[];
  payments: Payment[];
  homework: Homework[];
  assignments: Assignment[];
  certificates: Certificate[];
  messages: Message[];
  announcements: Announcement[];
  sessions: Session[];
  waitlist: WaitlistEntry[];
  passwordResets: PasswordResetToken[];
}

const getDbDir = () => process.env.DB_DIR ? path.resolve(process.env.DB_DIR) : process.cwd();
const getDbFilePath = () => path.join(getDbDir(), '.solder_syntax_db.json');
const getRegisteredStudentsDbPath = () => path.join(getDbDir(), '.registered_students_db.json');
const getBackupsDir = () => path.join(getDbDir(), 'backups');

// Initial Dev Seed Data
const getInitialSeed = (): DatabaseSchema => {
  const adminId = 'usr_admin_001';
  const studentId = 'usr_student_001';
  const pythonCourseId = 'crs_python_001';
  const htmlCourseId = 'crs_html_002';
  const jsCourseId = 'crs_js_003';
  const aiCourseId = 'crs_ai_004';

  const adminPasswordHash = bcrypt.hashSync('admin123', 10);
  const studentPasswordHash = bcrypt.hashSync('student123', 10);

  return {
    users: [
      {
        id: adminId,
        email: 'admin@solderandsyntax.com',
        name: 'Alex (Head Instructor)',
        passwordHash: adminPasswordHash,
        role: 'ADMIN',
        createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
        phone: '+995 599 00 11 22',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
      },
      {
        id: studentId,
        email: 'student@solderandsyntax.com',
        name: 'Giorgi Maisuradze',
        passwordHash: studentPasswordHash,
        role: 'STUDENT',
        createdAt: new Date(Date.now() - 15 * 86400000).toISOString(),
        phone: '+995 555 12 34 56',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80'
      }
    ],
    admins: [
      {
        id: 'adm_001',
        userId: adminId,
        department: 'Curriculum & Management',
        permissions: ['CREATE_COURSE', 'EDIT_COURSE', 'DELETE_COURSE', 'APPROVE_PAYMENTS', 'MANAGE_USERS']
      }
    ],
    courses: [
      {
        id: pythonCourseId,
        titleEn: 'Python From Scratch to Pro',
        titleKa: 'პითონი ნულიდან პროფესიონალამდე',
        descriptionEn: 'Master Python programming, algorithms, automation, web scraping, and backend API development with Django and FastAPI. Complete real-world projects and earn your certificate.',
        descriptionKa: 'შეისწავლე პითონის დაპროგრამება, ალგორითმები, ავტომატიზაცია, web scraping-ი და ბექენდ API დეველოპმენტი Django და FastAPI-თი. შეასრულე რეალური პროექტები და აიღე სერტიფიკატი.',
        status: 'AVAILABLE',
        priceGel: 80,
        durationEn: '3 Months (Intensive)',
        durationKa: '3 თვე (ინტენსიური)',
        lessonsCount: 25,
        projectsCount: 12,
        category: 'Backend & Data',
        instructorName: 'Dr. Giorgi Beridze',
        instructorRoleEn: 'Senior Python Engineer & Tech Lead',
        instructorRoleKa: 'უფროსი პითონ ინჟინერი და ტექ-ლიდი',
        createdAt: new Date(Date.now() - 60 * 86400000).toISOString(),
        curriculum: [
          {
            titleEn: 'Module 1: Syntax, Variables & Control Flow',
            titleKa: 'მოდული 1: სინტაქსი, ცვლადები და კონტროლი',
            topicsEn: ['Python Setup & IDLE/VSCode', 'Variables, Data Types & Memory', 'Conditional Statements (if/elif/else)', 'Loops (for & while loops)', 'Functions & Scope'],
            topicsKa: ['პითონის ინსტალაცია & VSCode', 'ცვლადები, მონაცემთა ტიპები', 'პირობითი ოპერატორები', 'ციკლები (for და while)', 'ფუნქციები და ხილვადობის არე'],
            durationWeeks: 3
          },
          {
            titleEn: 'Module 2: Data Structures & Algorithms',
            titleKa: 'მოდული 2: მონაცემთა სტრუქტურები & ალგორითმები',
            topicsEn: ['Lists, Tuples & Sets', 'Dictionaries & Hash Maps', 'List Comprehensions & Generators', 'File Handling & JSON parsing', 'Error Handling & Exceptions'],
            topicsKa: ['სიები, ტაპლები და სეტები', 'ლექსიკონები & Hash Maps', 'List Comprehensions', 'ფაილებთან მუშაობა & JSON', 'შეცდომების მართვა & Exception-ები'],
            durationWeeks: 3
          },
          {
            titleEn: 'Module 3: Object-Oriented Programming (OOP)',
            titleKa: 'მოდული 3: ობიექტზე ორიენტირებული დაპროგრამება',
            topicsEn: ['Classes, Objects & Constructors', 'Inheritance & Polymorphism', 'Encapsulation & Magic Methods', 'Design Patterns in Python', 'Unit Testing with pytest'],
            topicsKa: ['კლასები, ობიექტები & კონსტრუქტორები', 'მემკვიდრეობითობა და პოლიმორფიზმი', 'ენკაფსულაცია & Magic მეთოდები', 'დიზაინ პატერნები პითონში', 'ტესტირება pytest-ით'],
            durationWeeks: 3
          },
          {
            titleEn: 'Module 4: Web Automation & API Backend',
            titleKa: 'მოდული 4: ვებ ავტომატიზაცია & API ბექენდი',
            topicsEn: ['Web Scraping with BeautifulSoup & Playwright', 'RESTful APIs with FastAPI & Pydantic', 'SQL Database Connection (PostgreSQL/SQLite)', 'Authentication & JWT tokens', 'Final Capstone Project Defense'],
            topicsKa: ['Web Scraping-ი BeautifulSoup & Playwright-ით', 'RESTful API-ები FastAPI-თი', 'SQL ბაზასთან კავშირი (PostgreSQL)', 'ავთენტიფიკაცია და JWT ტოკენები', 'ფინალური პროექტის დაცვა'],
            durationWeeks: 3
          }
        ]
      },
      {
        id: htmlCourseId,
        titleEn: 'HTML5 & Modern CSS3 Architecture',
        titleKa: 'HTML5 & თანამედროვე CSS3 არქიტექტურა',
        descriptionEn: 'Learn responsive web design, Grid, Flexbox, Tailwind CSS, custom animations, and accessibility standards.',
        descriptionKa: 'შეისწავლე რესპონსიული ვებ დიზაინი, Grid, Flexbox, Tailwind CSS, ანიმაციები და ხელმისაწვდომობის სტანდარტები.',
        status: 'COMING_SOON',
        priceGel: 50,
        durationEn: '6 Weeks',
        durationKa: '6 კვირა',
        lessonsCount: 16,
        projectsCount: 8,
        category: 'Frontend',
        instructorName: 'Nino Kalandadze',
        instructorRoleEn: 'Lead UI/UX & Frontend Architect',
        instructorRoleKa: 'წამყვანი UI/UX და ფრონტენდ არქიტექტორი',
        createdAt: new Date(Date.now() - 45 * 86400000).toISOString(),
        curriculum: []
      },
      {
        id: jsCourseId,
        titleEn: 'JavaScript & TypeScript Mastery',
        titleKa: 'JavaScript & TypeScript ოსტატობა',
        descriptionEn: 'Deep dive into ES6+, asynchronous programming, closures, DOM manipulation, and TypeScript type systems for modern React applications.',
        descriptionKa: 'ღრმა შესწავლა ES6+, ასინქრონული დაპროგრამების, closure-ების, DOM-ის და TypeScript ტიპების თანამედროვე React აპებისთვის.',
        status: 'COMING_SOON',
        priceGel: 70,
        durationEn: '2 Months',
        durationKa: '2 თვე',
        lessonsCount: 22,
        projectsCount: 10,
        category: 'Fullstack Core',
        instructorName: 'David Tsiklauri',
        instructorRoleEn: 'Principal JavaScript Engineer',
        instructorRoleKa: 'მთავარი JavaScript ინჟინერი',
        createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
        curriculum: []
      },
      {
        id: aiCourseId,
        titleEn: 'AI & Neural Networks Fundamentals',
        titleKa: 'ხელოვნური ინტელექტი & ნეირონული ქსელები',
        descriptionEn: 'Build AI apps using Python, PyTorch, LLMs, Vector Databases, and Google Gemini APIs. Understand transformers and fine-tuning.',
        descriptionKa: 'ააგე AI აპლიკაციები Python-ით, PyTorch-ით, LLM-ებით და Google Gemini API-ებით. გაიგე ტრანსფორმერების მუშაობა.',
        status: 'COMING_SOON',
        priceGel: 120,
        durationEn: '3 Months',
        durationKa: '3 თვე',
        lessonsCount: 28,
        projectsCount: 15,
        category: 'AI & Machine Learning',
        instructorName: 'Dr. Giorgi Beridze & Sarah Jenkins',
        instructorRoleEn: 'AI Researchers & Deep Learning Engineers',
        instructorRoleKa: 'AI მკვლევარები და Deep Learning ინჟინრები',
        createdAt: new Date(Date.now() - 10 * 86400000).toISOString(),
        curriculum: []
      }
    ],
    purchases: [
      {
        id: 'pur_001',
        userId: studentId,
        courseId: pythonCourseId,
        status: 'ACTIVE',
        enrolledAt: new Date(Date.now() - 10 * 86400000).toISOString(),
        progressPercentage: 40,
        completedLessons: 10
      }
    ],
    payments: [
      {
        id: 'pay_001',
        userId: studentId,
        courseId: pythonCourseId,
        amountGel: 80,
        method: 'MANUAL_BANK_TRANSFER',
        status: 'APPROVED',
        referenceNumber: 'REF-GE29TB-89412',
        screenshotUrl: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=400&q=80',
        createdAt: new Date(Date.now() - 11 * 86400000).toISOString(),
        approvedAt: new Date(Date.now() - 10 * 86400000).toISOString(),
        approvedBy: adminId
      }
    ],
    assignments: [],
    homework: [
      {
        id: 'hw_001',
        userId: studentId,
        courseId: pythonCourseId,
        lessonTitle: 'Module 1: Loops & Functions Automation Script',
        submissionUrl: 'https://github.com/giorgi-m/python-module1-homework',
        notes: 'Implemented Fibonacci generator and file cleaner script as required.',
        status: 'GRADED',
        grade: 98,
        feedback: 'Excellent work Giorgi! Clean code structure and great type hinting.',
        submittedAt: new Date(Date.now() - 5 * 86400000).toISOString()
      },
      {
        id: 'hw_002',
        userId: studentId,
        courseId: pythonCourseId,
        lessonTitle: 'Module 2: REST API Scraper with BeautifulSoup',
        submissionUrl: 'https://github.com/giorgi-m/python-scraper-task',
        notes: 'Scraped 500 items and saved to JSON cleanly.',
        status: 'SUBMITTED',
        submittedAt: new Date(Date.now() - 1 * 86400000).toISOString()
      }
    ],
    certificates: [
      {
        id: 'cert_sample_001',
        userId: studentId,
        courseId: pythonCourseId,
        certificateNumber: 'SNS-PY-2026-8894',
        issueDate: new Date().toISOString(),
        pdfUrl: 'https://solderandsyntax.com/verify/SNS-PY-2026-8894'
      }
    ],
    messages: [
      {
        id: 'msg_001',
        name: 'Lasha Tskhadadze',
        email: 'lasha.dev@gmail.com',
        subject: 'Inquiry about corporate training discounts',
        message: 'Hello, we have a team of 6 junior QA engineers who want to take the Python From Scratch course. Do you offer B2B invoicing and team progress tracking?',
        status: 'NEW',
        createdAt: new Date(Date.now() - 2 * 86400000).toISOString()
      }
    ],
    announcements: [
      {
        id: 'ann_001',
        titleEn: '🚀 Welcome to Solder & Syntax Summer Batch!',
        titleKa: '🚀 მოგესალმებით Solder & Syntax-ის ზაფხულის ნაკადზე!',
        contentEn: 'All Python lectures are now unlocked for active enrollments. Join our weekly live Q&A Discord channel every Thursday at 20:00!',
        contentKa: 'პითონის ყველა ლექცია უკვე გახსნილია აქტიური სტუდენტებისთვის. შემოგვიერთდით კვირის Q&A Discord არხზე ყოველ ხუთშაბათს, 20:00 საათზე!',
        authorName: 'Admin Portal',
        targetRole: 'ALL',
        createdAt: new Date(Date.now() - 3 * 86400000).toISOString()
      },
      {
        id: 'ann_002',
        titleEn: '💡 New Payment Screenshot Approval System',
        titleKa: '💡 გადახდის სქრინშოტის დადასტურების ახალი სისტემა',
        contentEn: 'When paying via TBC Bank or Bank of Georgia bank transfer, simply upload your transaction screenshot or reference number. Our admin team verifies access within 15 minutes!',
        contentKa: 'TBC ბანკით ან საქართველოს ბანკით გადახდისას, უბრალოდ ატვირთეთ ტრანზაქციის სქრინშოტი ან რეფერენს კოდი. ადმინისტრაცია წვდომას 15 წუთში გაგიაქტიურებთ!',
        authorName: 'Admin Portal',
        targetRole: 'ALL',
        createdAt: new Date(Date.now() - 14 * 86400000).toISOString()
      }
    ],
    sessions: [],
    waitlist: [],
    passwordResets: []
  };
};

function writeJsonAtomic(filePath: string, payload: unknown): void {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(payload, null, 2), 'utf-8');
  fs.renameSync(tmpPath, filePath);
}

class DatabaseManager {
  private data: DatabaseSchema;

  constructor() {
    this.data = this.loadDatabase();
    this.syncRegisteredStudentsDatabase();
  }

  private loadDatabase(): DatabaseSchema {
    const dbPath = getDbFilePath();
    try {
      if (fs.existsSync(dbPath)) {
        const raw = fs.readFileSync(dbPath, 'utf-8');
        const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
        const seed = getInitialSeed();
        return {
          ...seed,
          ...parsed,
          waitlist: Array.isArray(parsed.waitlist) ? parsed.waitlist : [],
          passwordResets: Array.isArray(parsed.passwordResets) ? parsed.passwordResets : [],
          assignments: Array.isArray(parsed.assignments) ? parsed.assignments : [],
          sessions: Array.isArray(parsed.sessions) ? parsed.sessions : []
        };
      }
    } catch (err) {
      console.error('Error reading db file, regenerating seed:', err);
    }
    const initial = getInitialSeed();
    this.saveDatabase(initial);
    return initial;
  }

  public saveDatabase(dataToSave?: DatabaseSchema): void {
    if (dataToSave) this.data = dataToSave;
    try {
      writeJsonAtomic(getDbFilePath(), this.data);
      this.syncRegisteredStudentsDatabase();
    } catch (err) {
      console.error('Error writing to db file:', err);
    }
  }

  public get<K extends keyof DatabaseSchema>(table: K): DatabaseSchema[K] {
    return this.data[table];
  }

  // Prisma-styled User Helpers
  public findUserByEmail(email: string): User | undefined {
    return this.data.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  public findUserById(id: string): User | undefined {
    return this.data.users.find(u => u.id === id);
  }

  public createUser(user: Omit<User, 'id' | 'createdAt'>): User {
    const newUser: User = {
      ...user,
      id: 'usr_' + crypto.randomUUID().slice(0, 8),
      createdAt: new Date().toISOString()
    };
    this.data.users.push(newUser);
    this.saveDatabase();
    return newUser;
  }

  // Courses
  public getAllCourses(): Course[] {
    return this.data.courses;
  }

  public getCourseById(id: string): Course | undefined {
    return this.data.courses.find(c => c.id === id);
  }

  public createCourse(courseData: Omit<Course, 'id' | 'createdAt'>): Course {
    const newCourse: Course = {
      ...courseData,
      id: 'crs_' + crypto.randomUUID().slice(0, 8),
      createdAt: new Date().toISOString()
    };
    this.data.courses.push(newCourse);
    this.saveDatabase();
    return newCourse;
  }

  public updateCourse(id: string, updates: Partial<Course>): Course | null {
    const idx = this.data.courses.findIndex(c => c.id === id);
    if (idx === -1) return null;
    this.data.courses[idx] = { ...this.data.courses[idx], ...updates };
    this.saveDatabase();
    return this.data.courses[idx];
  }

  public deleteCourse(id: string): boolean {
    const initialLen = this.data.courses.length;
    this.data.courses = this.data.courses.filter(c => c.id !== id);
    if (this.data.courses.length !== initialLen) {
      this.saveDatabase();
      return true;
    }
    return false;
  }

  // Payments & Purchases
  public createPayment(pay: Omit<Payment, 'id' | 'createdAt'>): Payment {
    const newPay: Payment = {
      ...pay,
      id: 'pay_' + crypto.randomUUID().slice(0, 8),
      createdAt: new Date().toISOString()
    };
    this.data.payments.push(newPay);
    this.saveDatabase();
    return newPay;
  }

  public approvePayment(paymentId: string, adminId: string): { payment: Payment; purchase: Purchase } | null {
    const pay = this.data.payments.find(p => p.id === paymentId);
    if (!pay) return null;
    pay.status = 'APPROVED';
    pay.approvedAt = new Date().toISOString();
    pay.approvedBy = adminId;

    // Check if purchase already exists
    let purchase = this.data.purchases.find(p => p.userId === pay.userId && p.courseId === pay.courseId);
    if (!purchase) {
      purchase = {
        id: 'pur_' + crypto.randomUUID().slice(0, 8),
        userId: pay.userId,
        courseId: pay.courseId,
        status: 'ACTIVE',
        enrolledAt: new Date().toISOString(),
        progressPercentage: 5,
        completedLessons: 1
      };
      this.data.purchases.push(purchase);
    } else {
      purchase.status = 'ACTIVE';
    }

    this.saveDatabase();
    return { payment: pay, purchase };
  }

  public rejectPayment(paymentId: string): Payment | null {
    const pay = this.data.payments.find(p => p.id === paymentId);
    if (!pay) return null;
    pay.status = 'REJECTED';
    this.saveDatabase();
    return pay;
  }

  public getUserPurchases(userId: string): Purchase[] {
    return this.data.purchases.filter(p => p.userId === userId && p.status === 'ACTIVE');
  }

  public getAllPayments(): Payment[] {
    return this.data.payments.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  // Teacher-created lesson assignments
  public createAssignment(data: Omit<Assignment, 'id' | 'createdAt'>): Assignment {
    const assignment: Assignment = { ...data, id: 'asg_' + crypto.randomUUID().slice(0, 8), createdAt: new Date().toISOString() };
    this.data.assignments.push(assignment);
    this.saveDatabase();
    return assignment;
  }

  public getAssignments(courseId?: string): Assignment[] {
    return this.data.assignments.filter(a => !courseId || a.courseId === courseId).sort((a,b) => b.createdAt.localeCompare(a.createdAt));
  }

  // Homework
  public createHomework(hw: Omit<Homework, 'id' | 'submittedAt' | 'status'>): Homework {
    const newHw: Homework = {
      ...hw,
      id: 'hw_' + crypto.randomUUID().slice(0, 8),
      status: 'SUBMITTED',
      submittedAt: new Date().toISOString()
    };
    this.data.homework.push(newHw);
    this.saveDatabase();
    return newHw;
  }

  public getHomeworkForUser(userId: string): Homework[] {
    return this.data.homework.filter(h => h.userId === userId);
  }

  // Messages
  public createMessage(msg: Omit<Message, 'id' | 'createdAt' | 'status'>): Message {
    const newMsg: Message = {
      ...msg,
      id: 'msg_' + crypto.randomUUID().slice(0, 8),
      status: 'NEW',
      createdAt: new Date().toISOString()
    };
    this.data.messages.push(newMsg);
    this.saveDatabase();
    return newMsg;
  }

  public getAllMessages(): Message[] {
    return this.data.messages.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  // Announcements
  public createAnnouncement(ann: Omit<Announcement, 'id' | 'createdAt'>): Announcement {
    const newAnn: Announcement = {
      ...ann,
      id: 'ann_' + crypto.randomUUID().slice(0, 8),
      createdAt: new Date().toISOString()
    };
    this.data.announcements.unshift(newAnn);
    this.saveDatabase();
    return newAnn;
  }

  public getAnnouncements(role: string): Announcement[] {
    if (role === 'ADMIN') return this.data.announcements;
    return this.data.announcements.filter(a => a.targetRole === 'ALL' || a.targetRole === 'STUDENT');
  }

  // Certificates
  public createCertificate(cert: Omit<Certificate, 'id' | 'issueDate' | 'certificateNumber' | 'pdfUrl'>): Certificate {
    const num = 'SNS-PY-' + new Date().getFullYear() + '-' + Math.floor(1000 + Math.random() * 9000);
    const newCert: Certificate = {
      ...cert,
      id: 'cert_' + crypto.randomUUID().slice(0, 8),
      certificateNumber: num,
      issueDate: new Date().toISOString(),
      pdfUrl: `https://solderandsyntax.com/verify/${num}`
    };
    this.data.certificates.push(newCert);
    this.saveDatabase();
    return newCert;
  }

  public getUserCertificates(userId: string): Certificate[] {
    return this.data.certificates.filter(c => c.userId === userId);
  }

  public getAllCertificates(): Certificate[] {
    return this.data.certificates;
  }

  /** Build the unified registry of website-registered and course-registered students. */
  public getRegisteredStudentsDatabase(): RegisteredStudentsDatabase {
    const students = this.data.users.filter(u => u.role === 'STUDENT');
    const courseById = new Map(this.data.courses.map(c => [c.id, c]));

    const websiteRegisteredStudents: WebsiteRegisteredStudent[] = [];
    const courseRegisteredStudents: CourseRegisteredEntry[] = [];

    for (const student of students) {
      const studentPurchases = this.data.purchases.filter(p => p.userId === student.id);
      const studentPayments = [...this.data.payments]
        .filter(p => p.userId === student.id)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

      const courseIds = new Set<string>([
        ...studentPurchases.map(p => p.courseId),
        ...studentPayments.map(p => p.courseId)
      ]);

      const studentCourses: StudentCourseRegistration[] = [];

      for (const courseId of courseIds) {
        const course = courseById.get(courseId);
        const courseTitle = course ? course.titleEn : courseId;
        const courseTitleKa = course ? course.titleKa : courseId;
        const purchase = studentPurchases.find(p => p.courseId === courseId);
        const latestPayment = studentPayments.find(p => p.courseId === courseId);

        const registrationStatus: StudentCourseRegistration['registrationStatus'] = purchase
          ? (purchase.status === 'PENDING' || purchase.status === 'ACTIVE' || purchase.status === 'REVOKED'
              ? purchase.status
              : 'ACTIVE')
          : (latestPayment?.status === 'APPROVED'
              ? 'ACTIVE'
              : latestPayment?.status === 'REJECTED'
                ? 'REJECTED'
                : 'PENDING');

        const registeredOnCourseAt = purchase?.enrolledAt || latestPayment?.createdAt || student.createdAt;

        const reg: StudentCourseRegistration = {
          courseId,
          courseTitle,
          courseTitleKa,
          registrationStatus,
          registeredOnCourseAt,
          paymentMethod: latestPayment?.method,
          amountGel: latestPayment?.amountGel ?? course?.priceGel,
          progressPercentage: purchase?.progressPercentage
        };

        studentCourses.push(reg);

        courseRegisteredStudents.push({
          studentId: student.id,
          studentName: student.name,
          studentEmail: student.email,
          studentPhone: student.phone || '',
          courseId,
          courseTitle,
          courseTitleKa,
          status: registrationStatus,
          registeredOnWebsiteAt: student.createdAt,
          registeredOnCourseAt,
          paymentMethod: latestPayment?.method,
          amountGel: latestPayment?.amountGel ?? course?.priceGel,
          progressPercentage: purchase?.progressPercentage
        });
      }

      websiteRegisteredStudents.push({
        userId: student.id,
        name: student.name,
        email: student.email,
        phone: student.phone || '',
        registeredOnWebsiteAt: student.createdAt,
        isCourseRegistered: studentCourses.some(c => c.registrationStatus === 'ACTIVE' || c.registrationStatus === 'PENDING'),
        coursesCount: studentCourses.length,
        courses: studentCourses
      });
    }

    const whoRegisteredOnWhichCourse: CourseEnrollmentSummary[] = this.data.courses.map(course => {
      const entries = courseRegisteredStudents.filter(e => e.courseId === course.id);
      return {
        courseId: course.id,
        courseTitle: course.titleEn,
        courseTitleKa: course.titleKa,
        totalRegistered: entries.length,
        activeCount: entries.filter(e => e.status === 'ACTIVE').length,
        pendingCount: entries.filter(e => e.status === 'PENDING').length,
        students: entries.map(e => ({
          studentId: e.studentId,
          studentName: e.studentName,
          studentEmail: e.studentEmail,
          studentPhone: e.studentPhone,
          status: e.status,
          registeredOnCourseAt: e.registeredOnCourseAt
        }))
      };
    });

    const uniqueCourseStudentIds = new Set(
      courseRegisteredStudents
        .filter(e => e.status === 'ACTIVE' || e.status === 'PENDING')
        .map(e => e.studentId)
    );

    return {
      updatedAt: new Date().toISOString(),
      summary: {
        totalWebsiteRegisteredStudents: websiteRegisteredStudents.length,
        totalCourseRegisteredStudents: uniqueCourseStudentIds.size,
        totalActiveCourseEnrollments: courseRegisteredStudents.filter(e => e.status === 'ACTIVE').length,
        totalPendingCourseRegistrations: courseRegisteredStudents.filter(e => e.status === 'PENDING').length
      },
      websiteRegisteredStudents,
      courseRegisteredStudents,
      whoRegisteredOnWhichCourse
    };
  }

  private syncRegisteredStudentsDatabase(): void {
    if (!this.data) return;
    try {
      const snapshot = this.getRegisteredStudentsDatabase();
      writeJsonAtomic(getRegisteredStudentsDbPath(), snapshot);
    } catch (err) {
      console.error('Error writing registered students db file:', err);
    }
  }

  // Waitlist (Coming Soon notifications)
  public addWaitlistEntry(email: string, courseId: string): { entry: WaitlistEntry; alreadySubscribed: boolean } {
    const normalizedEmail = email.trim().toLowerCase();
    const existing = this.data.waitlist.find(
      w => w.email.toLowerCase() === normalizedEmail && w.courseId === courseId
    );
    if (existing) {
      return { entry: existing, alreadySubscribed: true };
    }
    const course = this.getCourseById(courseId);
    const entry: WaitlistEntry = {
      id: 'wl_' + crypto.randomUUID().slice(0, 8),
      email: normalizedEmail,
      courseId,
      courseTitle: course ? course.titleEn : courseId,
      createdAt: new Date().toISOString()
    };
    this.data.waitlist.unshift(entry);
    this.saveDatabase();
    return { entry, alreadySubscribed: false };
  }

  public getAllWaitlist(): WaitlistEntry[] {
    return this.data.waitlist;
  }

  // Password Reset Tokens
  public createPasswordResetCode(email: string): { code: string; expiresAt: string } | null {
    const user = this.findUserByEmail(email);
    if (!user) return null;

    // Invalidate previous unused codes for this user
    this.data.passwordResets = this.data.passwordResets.filter(r => r.userId !== user.id);

    const code = String(crypto.randomInt(100000, 999999));
    const codeHash = crypto.createHash('sha256').update(code).digest('hex');
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

    this.data.passwordResets.push({
      id: 'rst_' + crypto.randomUUID().slice(0, 8),
      userId: user.id,
      email: user.email,
      codeHash,
      expiresAt,
      used: false,
      createdAt: new Date().toISOString()
    });
    this.saveDatabase();
    return { code, expiresAt };
  }

  public resetPasswordWithCode(email: string, code: string, newPasswordHash: string): boolean {
    const user = this.findUserByEmail(email);
    if (!user) return false;

    const codeHash = crypto.createHash('sha256').update(code.trim()).digest('hex');
    const resetRecord = this.data.passwordResets.find(
      r => r.userId === user.id && !r.used && r.codeHash === codeHash
    );
    if (!resetRecord) return false;
    if (new Date(resetRecord.expiresAt).getTime() < Date.now()) return false;

    resetRecord.used = true;
    user.passwordHash = newPasswordHash;
    this.saveDatabase();
    return true;
  }

  // Course Progress Tracking
  public updatePurchaseProgress(
    userId: string,
    courseId: string,
    completedLessonIds: string[],
    totalLessonsInCourse?: number
  ): Purchase | null {
    const purchase = this.data.purchases.find(
      p => p.userId === userId && p.courseId === courseId && p.status === 'ACTIVE'
    );
    if (!purchase) return null;

    const course = this.getCourseById(courseId);
    const uniqueIds = Array.from(new Set(completedLessonIds));
    const denominator = Math.max(1, totalLessonsInCourse || course?.lessonsCount || uniqueIds.length || 1);
    const completedCount = uniqueIds.length;
    const percentage = Math.min(100, Math.round((completedCount / denominator) * 100));

    purchase.completedLessonIds = uniqueIds;
    purchase.completedLessons = completedCount;
    purchase.progressPercentage = percentage;
    this.saveDatabase();
    return purchase;
  }

  // Certificate Public Verification
  public verifyCertificate(certificateNumber: string) {
    const normalized = certificateNumber.trim().toUpperCase();
    const cert = this.data.certificates.find(c => c.certificateNumber.toUpperCase() === normalized);
    if (!cert) return null;

    const user = this.findUserById(cert.userId);
    const course = this.getCourseById(cert.courseId);
    return {
      valid: true,
      certificateNumber: cert.certificateNumber,
      issueDate: cert.issueDate,
      studentName: user ? user.name : 'Verified Student',
      courseId: cert.courseId,
      courseTitle: course ? course.titleEn : 'Engineering Track',
      courseTitleKa: course ? course.titleKa : 'საინჟინრო კურსი',
      category: course?.category || 'Software Engineering',
      instructorName: course?.instructorName || 'Solder & Syntax Faculty'
    };
  }

  // Database Backups
  public createBackup(): { fileName: string; filePath: string; createdAt: string; sizeBytes: number } {
    const backupsDir = getBackupsDir();
    if (!fs.existsSync(backupsDir)) {
      fs.mkdirSync(backupsDir, { recursive: true });
    }
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const fileName = `solder_syntax_backup_${timestamp}.json`;
    const filePath = path.join(backupsDir, fileName);
    const payload = {
      backedUpAt: new Date().toISOString(),
      database: this.data,
      registeredStudents: this.getRegisteredStudentsDatabase()
    };
    writeJsonAtomic(filePath, payload);

    // Keep last 20 backups to avoid unbounded disk growth
    const files = fs.readdirSync(backupsDir)
      .filter(f => f.startsWith('solder_syntax_backup_') && f.endsWith('.json'))
      .sort();
    while (files.length > 20) {
      const oldest = files.shift();
      if (oldest) {
        try {
          fs.unlinkSync(path.join(backupsDir, oldest));
        } catch {
          // ignore cleanup failure
        }
      }
    }

    const stat = fs.statSync(filePath);
    return {
      fileName,
      filePath,
      createdAt: payload.backedUpAt,
      sizeBytes: stat.size
    };
  }

  public getRawDatabaseSnapshot(): DatabaseSchema {
    return this.data;
  }

  // Stats for Admin Panel
  public getPlatformStats() {
    const totalStudents = this.data.users.filter(u => u.role === 'STUDENT').length;
    const totalCourses = this.data.courses.length;
    const totalPurchases = this.data.purchases.filter(p => p.status === 'ACTIVE').length;
    const totalRevenueGel = this.data.payments
      .filter(p => p.status === 'APPROVED')
      .reduce((sum, p) => sum + p.amountGel, 0);
    const pendingPayments = this.data.payments.filter(p => p.status === 'PENDING').length;

    return {
      totalStudents,
      totalCourses,
      totalPurchases,
      totalRevenueGel,
      pendingPayments,
      totalMessages: this.data.messages.length,
      totalCertificates: this.data.certificates.length
    };
  }
}

export const db = new DatabaseManager();
