# 🌐 Full-Stack Personal Portfolio & CMS Dashboard

A premium, modern portfolio and blogging platform built for developers. This project features a dynamic, responsive frontend for showcasing professional experience, projects, skills, and articles, coupled with a robust, secured **Admin CMS Dashboard** for real-time content management.

---

## 🚀 Key Features

### 💻 Portfolio Frontend
- **Dynamic Layout:** Responsive design powered by **Next.js 16 (App Router)** and **Tailwind CSS v4**.
- **Interactive Visuals:** Premium animations using **Framer Motion** and **Magic UI** components (dock navbar, interactive cards, orbit effects).
- **Projects Showcase:** Clean grid listing of key personal and professional works.
- **Skills Directory:** Categorized skills featuring modern tech icons.
- **Education & Experience Timeline:** A clear chronological record of professional history.

### ✍️ MDX Blog Engine
- **Markdown & MDX Integration:** Write blog posts in MDX with full support for frontmatter metadata, custom components, and layouts.
- **Syntax Highlighting:** Beautiful code syntax rendering using **Shiki** and **rehype-pretty-code**.
- **Performance Optimized:** Statically-optimized blog rendering with incremental hydration.

### 🛡️ Admin CMS Dashboard (`/admin`)
- **Secured Authentication:** JWT-based secure session cookies protecting administrative routes.
- **Complete CRUD Interface:**
  - **Skills Management:** Add, edit, or remove technical skills.
  - **Experience Management:** Manage employment timeline entries.
  - **Projects Management:** Add, modify, or feature development projects.
  - **Blog Editor:** A powerful rich text and MDX blog editor to publish or draft articles.
- **Modern UI Dashboard:** Built using **Shadcn UI** components, providing a clean, accessible interface for managing all portfolio data.

---

## 🛠️ Tech Stack

- **Framework:** [Next.js 16](https://nextjs.org/) (App Router, Server Actions)
- **Library:** [React 19](https://react.dev/)
- **Database & ORM:** [PostgreSQL](https://www.postgresql.org/) & [Prisma ORM](https://www.prisma.io/)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/) & [Shadcn UI](https://ui.shadcn.com/)
- **Animations:** [Framer Motion (Motion)](https://www.framer.com/motion/) & [Magic UI](https://magicui.design/)
- **Content Parsing:** [Content Collections](https://www.content-collections.dev/) & [MDX](https://mdxjs.com/)
- **Authentication:** JWT (JSON Web Tokens) with secure HTTP-only cookies
- **Language:** [TypeScript](https://www.typescriptlang.org/)

---

## 📦 Getting Started

### 📋 Prerequisites
Ensure you have the following installed on your system:
- **Node.js** (v18.0.0 or higher)
- **pnpm** (preferred) or npm
- **PostgreSQL** database instance

### 🔧 Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Alidari/personal-website.git
   cd personal-website
   ```

2. **Install dependencies:**
   ```bash
   pnpm install
   ```

3. **Configure Environment Variables:**
   Create a `.env` file in the root directory and add the following keys:
   ```env
   DATABASE_URL="postgresql://username:password@localhost:5432/database_name?schema=public"
   JWT_SECRET="your_secure_jwt_secret_key"
   ADMIN_PASSWORD="your_admin_dashboard_password"
   GEMINI_API_KEY="your_gemini_api_key_if_applicable"
   ```

4. **Initialize Database & Seed Data:**
   This project uses Prisma to manage database tables and includes a seeding script that imports configuration data and parses default MDX blog posts:
   ```bash
   npx prisma db push
   npx prisma db seed
   ```

5. **Run the Development Server:**
   ```bash
   pnpm dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.

---

## 📂 Project Structure

```text
├── content/               # MDX blog posts (seeding source)
├── prisma/                # Prisma schema definition and seed scripts
├── public/                # Static assets (images, logos, fonts)
└── src/
    ├── app/               # Next.js App Router pages
    │   ├── (admin)/       # Secure Admin panel routes & auth
    │   └── (portfolio)/   # Public portfolio & blog views
    ├── components/        # Reusable UI component library (Shadcn & Magic UI)
    ├── data/              # Static frontend configurations (resume data fallback)
    └── lib/               # Database connection, auth handlers, and helper utilities
```

---

## 🔒 Security Best Practices
- **Session Protection:** Administrative endpoints require verification of signed JWTs stored in secure, HttpOnly, SameSite browser cookies.
- **Password Hashing:** PBKDF2 hashing algorithm utilizing high iteration counts to secure admin credentials.
- **ORM-based Queries:** Database queries utilize Prisma ORM, providing native parameterization that protects against SQL Injection (SQLi).
- **Environment Isolation:** Hardcoded secrets are avoided; all database credentials and secret keys are managed strictly via environment variables.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
