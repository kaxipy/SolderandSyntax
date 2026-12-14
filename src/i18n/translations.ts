import { Language } from '../types';

export interface TranslationDictionary {
  [key: string]: {
    en: string;
    ka: string;
  };
}

export const translations: TranslationDictionary = {
  // Brand & Navbar
  appTitle: { en: 'Solder & Syntax', ka: 'Solder & Syntax' },
  navHome: { en: 'Home', ka: 'მთავარი' },
  navCourses: { en: 'Courses', ka: 'კურსები' },
  navAbout: { en: 'About Us', ka: 'ჩვენს შესახებ' },
  navFaq: { en: 'FAQ', ka: 'ხშირად დასმული კითხვები' },
  navContact: { en: 'Contact', ka: 'კონტაქტი' },
  navLogin: { en: 'Login', ka: 'შესვლა' },
  navRegister: { en: 'Register', ka: 'რეგისტრაცია' },
  navDashboard: { en: 'Dashboard', ka: 'პირადი კაბინეტი' },
  navAdmin: { en: 'Admin Portal', ka: 'ადმინ პანელი' },
  navLogout: { en: 'Logout', ka: 'გასვლა' },
  languageSwitch: { en: 'English (UK)', ka: 'ქართული (GE)' },

  // Hero Section
  heroBadge: { en: '✨ Next-Gen Online Engineering Academy', ka: '✨ ახალი თაობის ონლაინ საინჟინრო აკადემია' },
  heroHeadline: { en: 'Learn Programming From Scratch', ka: 'ისწავლე დაპროგრამება ნულიდან' },
  heroSubtitle: { en: 'Master production-grade Python, JavaScript, HTML/CSS, and Artificial Intelligence with interactive coding environments, live mentorship, and real-world project portfolios.', ka: 'შეისწავლე პროფესიონალური Python, JavaScript, HTML/CSS და ხელოვნური ინტელექტი ინტერაქტიული კოდირების გარემოთი, მენტორობით და რეალური პროექტების პორტფოლიოთი.' },
  heroCtaEnroll: { en: 'Enroll Now', ka: 'კურსზე დარეგისტრირება' },
  heroCtaExplore: { en: 'Explore Curriculum', ka: 'სილაბუსის ნახვა' },
  editorTitle: { en: 'main.py — Interactive Code Playground', ka: 'main.py — ინტერაქტიული კოდის ტერმინალი' },
  editorComment1: { en: '# Welcome to Solder & Syntax Core Engine', ka: '# მოგესალმებით Solder & Syntax-ის ძრავში' },
  editorComment2: { en: '# Let us build your future in tech, line by line.', ka: '# მოდი ერთად ავაშენოთ შენი ტექ-მომავალი.' },
  editorRunBtn: { en: 'Run Code 🚀', ka: 'კოდის გაშვება 🚀' },

  // Stats Section
  statsStudents: { en: 'Active Students', ka: 'აქტიური სტუდენტი' },
  statsProjects: { en: 'Projects Built', ka: 'შესრულებული პროექტი' },
  statsLessons: { en: 'Interactive Lessons', ka: 'ინტერაქტიული გაკვეთილი' },
  statsCertificates: { en: 'Certificates Awarded', ka: 'გაცემული სერტიფიკატი' },

  // Courses Section
  coursesTitle: { en: 'Featured Programming Courses', ka: 'პროგრამირების ფლაგმანი კურსები' },
  coursesSubtitle: { en: 'Designed by senior engineers from top tech firms. Step-by-step guidance from zero knowledge to high-paying developer careers.', ka: 'შექმნილია წამყვანი ტექ-კომპანიების უფროსი ინჟინრების მიერ. ნაბიჯ-ნაბიჯ სწავლება ნულიდან მაღალანაზღაურებად კარიერამდე.' },
  statusAvailable: { en: 'Available Now', ka: 'ხელმისაწვდომია' },
  statusComingSoon: { en: 'Coming Soon', ka: 'მალე დაემატება' },
  priceGelMonth: { en: 'GEL / month', ka: 'ლარი / თვეში' },
  btnEnrollNow: { en: 'Enroll Now', ka: 'კურსზე ჩარიცხვა' },
  btnComingSoon: { en: 'Coming Soon', ka: 'მალე დაემატება' },

  // Course Detail Page (Python)
  courseDetailLessons: { en: 'Lessons', ka: 'გაკვეთილი' },
  courseDetailDuration: { en: 'Duration', ka: 'ხანგრძლივობა' },
  courseDetailProjects: { en: 'Real Projects', ka: 'რეალური პროექტი' },
  courseDetailCert: { en: 'Verified Certificate', ka: 'ოფიციალური სერტიფიკატი' },
  curriculumTitle: { en: 'Course Curriculum Timeline', ka: 'სასწავლო პროგრამა და სილაბუსი' },
  instructorTitle: { en: 'Your Lead Instructor', ka: 'თქვენი მთავარი ლექტორი' },
  homeworkIncluded: { en: 'Homework & Code Reviews Included', ka: 'შედის საშინაო დავალებები & კოდის განხილვა' },
  btnBuyAccess: { en: 'Buy Course Access — 80 GEL/mo', ka: 'კურსის შეძენა — 80 ლარი/თვეში' },

  // Auth Modals
  loginTitle: { en: 'Welcome Back to Solder & Syntax', ka: 'მოგესალმებით Solder & Syntax-ზე' },
  registerTitle: { en: 'Create Your Student Account', ka: 'სტუდენტის ანგარიშის შექმნა' },
  emailLabel: { en: 'Email Address', ka: 'ელ. ფოსტა' },
  passwordLabel: { en: 'Password', ka: 'პაროლი' },
  nameLabel: { en: 'Full Name', ka: 'სრული სახელი და გვარი' },
  phoneLabel: { en: 'Phone Number (Optional)', ka: 'ტელეფონის ნომერი (არასავალდებულო)' },
  rememberMe: { en: 'Remember Me', ka: 'დამახსოვრება' },
  forgotPassword: { en: 'Forgot Password?', ka: 'დაგავიწყდათ პაროლი?' },
  btnLoginSubmit: { en: 'Sign In to Portal', ka: 'სისტემაში შესვლა' },
  btnRegisterSubmit: { en: 'Create Account & Start Learning', ka: 'რეგისტრაცია და სწავლის დაწყება' },
  noAccount: { en: "Don't have an account?", ka: 'არ გაქვთ ანგარიში?' },
  hasAccount: { en: 'Already have an account?', ka: 'უკვე გაქვთ ანგარიში?' },
  forgotPasswordMsg: { en: 'Please enter your registered email. We will send you a secure password reset link within minutes.', ka: 'გთხოვთ შეიყვანოთ რეგისტრირებული ელ. ფოსტა. ჩვენ გამოგიგზავნით პაროლის აღდგენის ბმულს.' },

  // Payment System
  paymentTitle: { en: 'Secure Checkout & Payment Verification', ka: 'უსაფრთხო გადახდა და აქტივაცია' },
  paymentOptionStripe: { en: 'Option 1: Instant Card Payment (Stripe Ready)', ka: 'ვარიანტი 1: ბარათით მყისიერი გადახდა (Stripe)' },
  paymentOptionManual: { en: 'Option 2: Manual Bank Transfer (TBC / Bank of Georgia)', ka: 'ვარიანტი 2: საბანკო გადარიცხვა (TBC / საქართველოს ბანკი)' },
  cardNumber: { en: 'Bank Card Number', ka: 'საბანკო ბარათის ნომერი' },
  cardExpiry: { en: 'Expiry Date', ka: 'მოქმედების ვადა' },
  cardCvc: { en: 'CVC / CVV', ka: 'CVC / CVV კოდი' },
  cardOwner: { en: 'Cardholder Name', ka: 'ბარათის მფლობელის სახელი' },
  btnPayStripe: { en: 'Pay 80 GEL & Unlock Course Instantly ⚡', ka: '80 ლარის გადახდა და მყისიერი გააქტიურება ⚡' },
  bankNameLabel: { en: 'Beneficiary Bank Name:', ka: 'მიმღები ბანკი:' },
  bankNameValue: { en: 'TBC Bank / Bank of Georgia (GE)', ka: 'თიბისი ბანკი / საქართველოს ბანკი (GE)' },
  accountOwnerLabel: { en: 'Account Owner:', ka: 'ანგარიშის მფლობელი:' },
  accountOwnerValue: { en: 'Solder & Syntax LLC (სოლდერ ენდ სინტაქს შპს)', ka: 'შპს Solder & Syntax (სოლდერ ენდ სინტაქს)' },
  ibanLabel: { en: 'IBAN Account Number:', ka: 'IBAN ანგარიშის ნომერი:' },
  paymentInstructions: { en: 'Transfer 80 GEL to the IBAN above. In the transfer purpose, specify your student email address. Upload a screenshot of the transaction below for fast admin approval.', ka: 'გადარიცხეთ 80 ლარი მითითებულ IBAN-ზე. დანიშნულებაში მიუთითეთ თქვენი ელ. ფოსტა. ატვირთეთ გადახდის სქრინშოტი ადმინისტრაციის მიერ სწრაფი დადასტურებისთვის.' },
  uploadScreenshot: { en: 'Upload Payment Screenshot or Receipt URL', ka: 'გადახდის სქრინშოტის ან ქვითრის ატვირთვა' },
  refNumberLabel: { en: 'Transaction Reference / Order ID', ka: 'ტრანზაქციის კოდი / რეფერენს ნომერი' },
  btnSubmitManual: { en: 'Submit Screenshot for Admin Approval', ka: 'სქრინშოტის გაგზავნა დასადასტურებლად' },

  // Dashboard
  dashboardTitle: { en: 'Student Dashboard & Workspace', ka: 'სტუდენტის პირადი კაბინეტი' },
  welcomeStudent: { en: 'Welcome back to your engineering journey,', ka: 'მოგესალმებით თქვენს სამუშაო სივრცეში,' },
  myCourses: { en: 'My Purchased Courses', ka: 'ჩემი შეძენილი კურსები' },
  progressLabel: { en: 'Course Completion Progress:', ka: 'კურსის ათვისების პროგრესი:' },
  submitHomeworkBtn: { en: 'Submit Homework Code', ka: 'საშინაო დავალების გაგზავნა' },
  homeworkUrlLabel: { en: 'GitHub / Repl.it Submission URL', ka: 'GitHub / Repl.it ბმული' },
  homeworkNotesLabel: { en: 'Student Notes / Comments', ka: 'კომენტარი ან შენიშვნა მენტორისთვის' },
  myCertificates: { en: 'My Earned Certificates', ka: 'ჩემი სერტიფიკატები' },
  downloadCertBtn: { en: 'View & Download Official Certificate 🏆', ka: 'ოფიციალური სერტიფიკატის ნახვა 🏆' },
  announcementsTitle: { en: 'Campus Announcements & Updates', ka: 'აკადემიის სიახლეები და განცხადებები' },
  noCoursesYet: { en: 'You have not enrolled in any active courses yet. Explore our catalog to start!', ka: 'თქვენ ჯერ არ გაქვთ აქტიური კურსი. დაათვალიერეთ კატალოგი სწავლის დასაწყებად!' },

  // Contact Page
  contactTitle: { en: 'Get in Touch With Our Team', ka: 'დაგვიკავშირდით' },
  contactSubtitle: { en: 'Have questions about syllabus, GEL discounts, or corporate training? Message our admission team.', ka: 'გაქვთ კითხვები სილაბუსზე, გადახდაზე ან კორპორატიულ ტრენინგებზე? მოგვწერეთ.' },
  contactName: { en: 'Your Name', ka: 'თქვენი სახელი და გვარი' },
  contactEmail: { en: 'Your Email', ka: 'თქვენი ელ. ფოსტა' },
  contactSubject: { en: 'Subject / Inquiry Type', ka: 'თემა / საკითხი' },
  contactMessage: { en: 'Message Content', ka: 'შეტყობინების ტექსტი' },
  btnSendContact: { en: 'Send Message ✉️', ka: 'შეტყობინების გაგზავნა ✉️' },
  contactSuccess: { en: 'Your message has been sent successfully! We will reply within 2 hours.', ka: 'თქვენი შეტყობინება წარმატებით გაიგზავნა! ჩვენი გუნდი 2 საათის განმავლობაში გიპასუხებთ.' },

  // FAQ
  faqTitle: { en: 'Frequently Asked Questions', ka: 'ხშირად დასმული კითხვები' },
  faqSubtitle: { en: 'Everything you need to know about learning at Solder & Syntax.', ka: 'ყველაფერი, რაც უნდა იცოდეთ Solder & Syntax-ზე სწავლის შესახებ.' },
  faqQ1: { en: 'Do I need prior programming experience to enroll in Python?', ka: 'მჭირდება თუ არა წინასწარი გამოცდილება პითონის კურსისთვის?' },
  faqA1: { en: 'No! Our Python course is designed specifically from scratch. We begin with how a computer processor works, basic syntax, variables, and guide you all the way to advanced web scraping and REST APIs.', ka: 'არა! ჩვენი პითონის კურსი შექმნილია სრულიად ნულიდან. ვიწყებთ კომპიუტერის მუშაობის პრინციპებით, ცვლადებით და მივდივართ რთულ ვებ სკრეიპინგამდე და REST API-ებამდე.' },
  faqQ2: { en: 'How does the payment and admin approval process work?', ka: 'როგორ მუშაობს გადახდის და ადმინისტრაციის დადასტურების პროცესი?' },
  faqA2: { en: 'You can either pay instantly using our Stripe card simulator, or choose Manual Bank Transfer to our TBC Bank / Bank of Georgia account. After uploading your transfer screenshot, our admin team verifies and unlocks your course within 15 minutes!', ka: 'შეგიძლიათ გადაიხადოთ მყისიერად Stripe ბარათის სიმულატორით, ან აირჩიოთ საბანკო გადარიცხვა TBC-ს ან საქართველოს ბანკის ანგარიშზე. გადარიცხვის სქრინშოტის ატვირთვის შემდეგ, ადმინისტრაცია 15 წუთში გიაქტიურებთ კურსს!' },
  faqQ3: { en: 'Will I receive a recognized certificate upon completion?', ka: 'მივიღებ თუ არა ოფიციალურ სერტიფიკატს კურსის დასრულებისას?' },
  faqA3: { en: 'Yes! After completing at least 80% of the lessons and defending your final capstone project, you receive a cryptographically verified PDF certificate with a unique QR verification code.', ka: 'დიახ! გაკვეთილების მინიმუმ 80%-ის გავლის და ფინალური პროექტის დაცვის შემდეგ, მიიღებთ ოფიციალურ სერტიფიკატს უნიკალური სერიული ნომრით და QR კოდით.' },
  faqQ4: { en: 'What if I need help with homework or debugging my code?', ka: 'რა ხდება, თუ დახმარება დამჭირდება საშინაო დავალებაზე ან კოდში?' },
  faqA4: { en: 'Every student gets direct access to our private Discord community and interactive Q&A sessions with direct code review and personalized feedback.', ka: 'თითოეულ სტუდენტს აქვს წვდომა ჩვენს დახურულ Discord საზოგადოებასთან და Q&A სესიებთან, სადაც განიხილება თქვენი კოდი.' },

  // About Section
  aboutTitle: { en: 'About Solder & Syntax', ka: 'Solder & Syntax-ის შესახებ' },
  aboutSubtitle: { en: 'Bridging the gap between theoretical computer science and modern software engineering craftsmanship.', ka: 'ხიდი თეორიულ კომპიუტერულ მეცნიერებასა და თანამედროვე პროგრამული უზრუნველყოფის ინჟინერიას შორის.' },
  missionTitle: { en: 'Our Mission 🎯', ka: 'ჩვენი მისია 🎯' },
  missionDesc: { en: 'To make elite software engineering education accessible, practical, and bilingual, empowering aspiring developers in Georgia and worldwide to build world-class technology.', ka: 'გავხადოთ უმაღლესი დონის პროგრამირების განათლება ხელმისაწვდომი, პრაქტიკული და ორენოვანი, რათა დავეხმაროთ დეველოპერებს საქართველოში და მსოფლიოში შექმნან გლობალური პროდუქტები.' },
  visionTitle: { en: 'Our Vision 👁️', ka: 'ჩვენი ხედვა 👁️' },
  visionDesc: { en: 'A future where passion and discipline matter more than university diplomas. Where every student graduates with an active GitHub portfolio of real production applications.', ka: 'მომავალი, სადაც მონდომება და დისციპლინა უფრო მნიშვნელოვანია, ვიდრე დიპლომი. სადაც ყველა კურსდამთავრებული ქმნის რეალურ პროექტებს.' },
  whyChooseUs: { en: 'Why Choose Us? ⭐', ka: 'რატომ ჩვენ? ⭐' },
  why1: { en: '100% Practical Portfolio: No boring lectures. You code every single day.', ka: '100% პრაქტიკული პორტფოლიო: არანაირი მოსაწყენი თეორია. კოდს წერ ყოველდღე.' },
  why2: { en: 'Bilingual Excellence: Learn technical English terms while understanding deep concepts in Georgian.', ka: 'ორენოვანი უპირატესობა: ისწავლე ტექნიკური ინგლისური და გაიღრმავე ცოდნა ქართულად.' },
  why3: { en: 'Career Mentorship: CV preparation, mock technical interviews, and partner company referrals.', ka: 'კარიერული მენტორობა: CV-ს მომზადება, ტექნიკური ინტერვიუების სიმულაცია და რეკომენდაციები.' },

  // Footer
  footerDesc: { en: 'Solder & Syntax is a premium engineering platform empowering the next generation of software developers. Crafted with precision.', ka: 'Solder & Syntax არის პრემიუმ საგანმანათლებლო პლატფორმა, რომელიც ქმნის ახალი თაობის ინჟინრებს.' },
  footerLinks: { en: 'Quick Navigation', ka: 'სწრაფი ნავიგაცია' },
  footerLegal: { en: 'Legal & Privacy', ka: 'სამართლებრივი ინფორმაცია' },
  privacyPolicy: { en: 'Privacy Policy', ka: 'კონფიდენციალურობის პოლიტიკა' },
  termsOfService: { en: 'Terms of Service', ka: 'მოხმარების წესები' },
  copyright: { en: '© 2026 Solder & Syntax LLC. All rights reserved.', ka: '© 2026 შპს Solder & Syntax. ყველა უფლება დაცულია.' },

  // Admin Panel
  adminTitle: { en: 'Admin Portal & Platform OS', ka: 'ადმინისტრატორის მართვის პანელი' },
  adminTabStats: { en: '📊 Platform Overview', ka: '📊 პლატფორმის მიმოხილვა' },
  adminTabCourses: { en: '📚 Manage Courses', ka: '📚 კურსების მართვა' },
  adminTabPayments: { en: '💳 Approve Payments', ka: '💳 გადახდების დადასტურება' },
  adminTabStudents: { en: '👥 Students & Users', ka: '👥 სტუდენტები და მომხმარებლები' },
  adminTabMessages: { en: '✉️ Contact Inbox', ka: '✉️ კონტაქტის შეტყობინებები' },
  adminTabAnnouncements: { en: '📢 Broadcast Announcements', ka: '📢 განცხადების გაგზავნა' },
  btnApprovePayment: { en: 'Approve & Unlock Access ✅', ka: 'დადასტურება & წვდომის გახსნა ✅' },
  btnRejectPayment: { en: 'Reject Payment ❌', ka: 'უარყოფა ❌' },
  statTotalRevenue: { en: 'Total GEL Revenue', ka: 'სრული შემოსავალი (GEL)' },
  statTotalEnrollments: { en: 'Active Course Purchases', ka: 'აქტიური შეძენილი კურსები' },
  statPendingApprovals: { en: 'Pending Bank Transfers', ka: 'მოსალოდნელი გადარიცხვები' },

  // Coming Soon Modal
  comingSoonTitle: { en: 'Course Currently Under Development! 🚧', ka: 'კურსი მზადების პროცესშია! 🚧' },
  comingSoonDesc: { en: 'Our senior engineering team is putting the final touches on this curriculum. Get notified instantly when early-bird registration opens!', ka: 'ჩვენი ინჟინრების გუნდი ასრულებს სილაბუსზე მუშაობას. დარეგისტრირდით, რომ პირველებმა გაიგოთ კურსის გახსნის შესახებ!' },
  notifyMeBtn: { en: 'Notify Me On Release 🔔', ka: 'შემატყობინეთ კურსის გახსნისას 🔔' }
};

export const getTranslation = (key: string, lang: Language): string => {
  const entry = translations[key];
  if (!entry) return key;
  return entry[lang] || entry.en || key;
};
