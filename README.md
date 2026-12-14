# ⚡ Solder & Syntax — Production-Ready Educational Platform OS

**Solder & Syntax** is a startup-grade, bilingual (🇬🇧 English & 🇬🇪 Georgian), full-stack educational engineering platform designed for teaching modern programming, backend architectures, AI systems, and hardware-software integration. Built with modern high-performance tools, it features glassmorphic dark/light aesthetics, interactive code execution playgrounds, JWT authentication, course management, payment verifications, homework code reviews, and academic certificate generation.

---

## 🎨 Architecture & Tech Stack

### Frontend
- **Framework**: React 19 + TypeScript + Vite 6
- **Styling**: Tailwind CSS v4 with custom Glassmorphism & Orange (`#ff8c1a`) accent palette
- **Animations**: Framer Motion (`motion/react`) for smooth micro-interactions, page transitions, and interactive code syntax animations
- **Icons**: Lucide React
- **Internationalization (i18n)**: Instant bilingual switching (English 🇬🇧 & Georgian 🇬🇪 ქართული) with local storage persistence
- **Theme Engine**: Dark mode (default) and Light mode with glassmorphic blur layers

### Backend & API
- **Runtime**: Node.js + Express 4
- **Language**: TypeScript (`tsx` for dev, `esbuild` bundled CJS for production)
- **Security**: Security headers (Helmet), Rate Limiting (express-rate-limit), CORS, and bcrypt password hashing
- **Authentication**: Stateless JWT tokens via Authorization Bearer headers
- **Data Layer**: High-performance embedded JSON database with relational schema (Prisma/PostgreSQL-ready structure)
- **API Endpoints**: RESTful APIs for User management, Courses, Payments, Homework reviews, Contact messages, and Broadcast announcements

---

## ✨ Key Features & Capabilities

1. **Interactive Hero Code Playground**:
   - Live code editor simulation with syntax highlighting in Python, TypeScript, and Rust.
   - Interactive execution console simulating real-time compiler outputs.
2. **Bilingual Switcher (EN / KA)**:
   - Full translation of all headers, hero banners, course descriptions, specs, and footer links.
3. **Course Catalog & Classroom Engine**:
   - Rich course cards with available vs. coming soon statuses.
   - Interactive module curriculums, lesson breakdown, price tags, and instant checkout.
4. **Student Portal OS (Dashboard)**:
   - Real-time progress bars and course completion stats.
   - **Homework Submissions**: Paste GitHub repository links for mentor code grading and reviews.
   - **Verified PDF Certificates**: View and unlock official academic certificates with serial verification numbers.
   - **Live Announcements Feed**: Broadcast updates directly from instructors.
5. **Root Administrator OS**:
   - Manage and create new courses instantly.
   - **Bank Payment Verifications**: One-click approval system for student bank transfers (TBC / Bank of Georgia) or Stripe simulations, automatically unlocking course access.
   - View student rosters, contact inbox, and publish system announcements.

---

## 🚀 Getting Started & Local Development

### 1. Prerequisites
- **Node.js** v18+ or v20+
- **npm** v9+

### 2. Installation
Clone the repository and install dependencies:
```bash
npm install
```

### 3. Environment Configuration
Create a `.env` file or copy from `.env.example`:
```env
PORT=3000
NODE_ENV=development
JWT_SECRET=change_this_to_a_long_random_secret_before_production
GEMINI_API_KEY=your_google_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
```

### 4. Running the Development Server
Start the full-stack development server (Express backend + Vite React dev middleware):
```bash
npm run dev
```
Open your browser at: **http://localhost:3000**

---

## 🏗️ Production Build & Deployment

The application is structured for seamless Docker and Cloud Run containerization:
```bash
# Compile client static assets and bundle backend server into dist/server.cjs
npm run build

# Start production server
npm run start
```

---

## 🔐 Demo Credentials for Testing

The embedded database comes pre-seeded with test accounts:

### Root Administrator Account
- **Email**: `admin@solderandsyntax.com`
- **Password**: `admin123`
- *Access*: Full access to `/api/admin` endpoints, payment verifications, course creations, and system stats.

### Student Demo Account
- **Email**: `student@solderandsyntax.com`
- **Password**: `student123`
- *Access*: Student portal, enrolled courses (Python Mastery), certificate view, and homework submission tool.

---

## 🇬🇪 Tbilisi Campus Information
**Solder & Syntax Headquarters**  
Ilia Chavchavadze Ave #37, Vake, Tbilisi, Georgia  
Admissions Desk: `admissions@solderandsyntax.com`  
Working Hours: Mon - Sat (10:00 - 21:00 GET)


## Teacher homework and Gemini AI review

- Sign in with an administrator account and open **Create Homework** in the admin panel.
- Choose a course and lesson, add a title, instructions and optional deadline, then publish. Students see the task in their Homework tab and in the matching classroom lesson.
- Students can paste a code sample into the Homework form and request a Gemini first-pass review. A teacher remains responsible for the official grade.
- Set `GEMINI_API_KEY` in the server `.env` file. The key is read only by the backend; do not add it to frontend variables such as `VITE_GEMINI_API_KEY` and do not commit `.env`.
- If no key is configured, the AI review endpoint returns a clear configuration message and the rest of the platform continues to work.

The included `STRIPE_CARD` flow is a demonstration/simulation, not a live card processor. Do not use it to collect real payments.
