import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import * as fs from "fs";
import * as path from "path";
import { webcrypto } from "crypto";

const connectionString = process.env.DATABASE_URL || "postgresql://postgres:postgres@localhost:5433/personal_website?schema=public";
const pool = new pg.Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

// PBKDF2 Password Hashing
async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const passwordBuffer = encoder.encode(password);
  const salt = webcrypto.getRandomValues(new Uint8Array(16));
  
  const key = await webcrypto.subtle.importKey(
    "raw",
    passwordBuffer,
    { name: "PBKDF2" },
    false,
    ["deriveBits", "deriveKey"]
  );
  
  const derivedKey = await webcrypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: salt,
      iterations: 100000,
      hash: "SHA-256"
    },
    key,
    256
  );
  
  const hashHex = Buffer.from(derivedKey).toString("hex");
  const saltHexStr = Buffer.from(salt).toString("hex");
  return `${saltHexStr}:${hashHex}`;
}

async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const [saltHex, hashHex] = storedHash.split(":");
  if (!saltHex || !hashHex) return false;
  const key = await webcrypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveBits"]
  );
  const derived = await webcrypto.subtle.deriveBits(
    { name: "PBKDF2", salt: Buffer.from(saltHex, "hex"), iterations: 100000, hash: "SHA-256" },
    key,
    256
  );
  return Buffer.from(derived).toString("hex") === hashHex;
}

// Simple Markdown frontmatter parser
interface ParsedPost {
  title: string;
  publishedAt: string;
  summary: string;
  coverImage?: string;
  tags: string[];
  content: string;
}

function parseMDXFile(filePath: string): ParsedPost {
  const fileContent = fs.readFileSync(filePath, "utf-8");
  const frontmatterRegex = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/;
  const match = fileContent.match(frontmatterRegex);

  if (!match) {
    return {
      title: path.basename(filePath, ".mdx"),
      publishedAt: new Date().toISOString().split("T")[0],
      summary: "",
      tags: [],
      content: fileContent,
    };
  }

  const yamlBlock = match[1];
  const content = match[2];
  
  const metadata: Record<string, string> = {};
  yamlBlock.split("\n").forEach((line) => {
    const colonIndex = line.indexOf(":");
    if (colonIndex > -1) {
      const key = line.substring(0, colonIndex).trim().replace(/^['"]|['"]$/g, "");
      const value = line.substring(colonIndex + 1).trim().replace(/^['"]|['"]$/g, "");
      metadata[key] = value;
    }
  });

  return {
    title: metadata.title || path.basename(filePath, ".mdx"),
    publishedAt: metadata.publishedAt || new Date().toISOString().split("T")[0],
    summary: metadata.summary || "",
    coverImage: metadata.image || undefined,

    tags: metadata.tags ? metadata.tags.split(",").map(t => t.trim()) : ["Software"],
    content: content.trim(),
  };
}

async function main() {
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword || adminPassword.length < 12) {
    throw new Error("ADMIN_PASSWORD environment variable is required and must be at least 12 characters.");
  }

  let existingAdmin: { id: string; passwordHash: string } | null = null;
  try {
    existingAdmin = await prisma.adminUser.findFirst();
  } catch (e) {
    // Table might not exist yet during the first migration, proceed with seeding
  }

  if (existingAdmin) {
    // Keep the admin password in sync with ADMIN_PASSWORD on every build,
    // so rotating the env var actually rotates the password.
    const stillValid = await verifyPassword(adminPassword, existingAdmin.passwordHash);
    if (!stillValid) {
      await prisma.adminUser.update({
        where: { id: existingAdmin.id },
        data: { passwordHash: await hashPassword(adminPassword) },
      });
      console.log("🔐 Admin password updated from ADMIN_PASSWORD.");
    }
    return;
  }

  console.log("🌱 First-time setup: Seeding database...");

  // Clean existing records (only if no admin exists, just in case of stale partial setups)
  await prisma.adminUser.deleteMany({});
  await prisma.experience.deleteMany({});
  await prisma.project.deleteMany({});
  await prisma.skill.deleteMany({});
  await prisma.blog.deleteMany({});

  // 2. Create Admin User
  const passwordHash = await hashPassword(adminPassword);

  await prisma.adminUser.create({
    data: {
      username: "admin",
      passwordHash: passwordHash,
    },
  });
  console.log("✅ Admin user created. Username: admin (password from ADMIN_PASSWORD).");

  // 3. Seed Skills
  const skillsData = [
    // Languages
    { name: "Python", category: "Languages", icon: "SiPython", order: 1 },
    { name: "JavaScript", category: "Languages", icon: "SiJavascript", order: 2 },
    { name: "TypeScript", category: "Languages", icon: "SiTypescript", order: 3 },
    { name: "PHP", category: "Languages", icon: "SiPhp", order: 4 },
    { name: "Ruby", category: "Languages", icon: "SiRuby", order: 5 },
    // Frameworks
    { name: "Next.js", category: "Frameworks", icon: "SiNextdotjs", order: 6 },
    { name: "React", category: "Frameworks", icon: "SiReact", order: 7 },
    { name: "Laravel", category: "Frameworks", icon: "SiLaravel", order: 8 },
    { name: "NestJS", category: "Frameworks", icon: "SiNestjs", order: 9 },
    { name: "FastAPI", category: "Frameworks", icon: "SiFastapi", order: 10 },
    { name: "React Native", category: "Frameworks", icon: "SiReact", order: 11 },
    { name: "Flutter", category: "Frameworks", icon: "SiFlutter", order: 12 },
    // AI
    { name: "YOLO", category: "AI & Machine Learning", icon: "SiYolo", order: 13 },
    { name: "PyTorch", category: "AI & Machine Learning", icon: "SiPytorch", order: 14 },
    { name: "TensorFlow", category: "AI & Machine Learning", icon: "SiTensorflow", order: 15 },
    { name: "OpenCV", category: "AI & Machine Learning", icon: "SiOpencv", order: 16 },
    // Tools / DevOps
    { name: "PostgreSQL", category: "DevOps & Tools", icon: "SiPostgresql", order: 17 },
    { name: "Docker", category: "DevOps & Tools", icon: "SiDocker", order: 18 },
    { name: "Coolify", category: "DevOps & Tools", icon: "SiDocker", order: 19 },
    { name: "n8n", category: "DevOps & Tools", icon: "SiN8N", order: 20 },
  ];

  for (const skill of skillsData) {
    await prisma.skill.create({ data: skill });
  }
  console.log(`✅ Seeded ${skillsData.length} skills.`);

  // 4. Seed Experiences
  const experiencesData = [
    {
      role: "Full-Stack Software Developer",
      company: "Summerhomes",
      location: "Alanya, Turkey",
      startDate: "August 2025",
      endDate: "Present",
      description: "Managed corporate website with Next.js and integrated a Ruby-based portfolio panel into the main platform.\nBuilt critical modules (live chat, analytics dashboards, WhatsApp & e-mail newsletter automations) from scratch for a Laravel-based CRM web application.\nMaintained a React Native mobile app used by the sales team and ensured real-time data synchronisation with the CRM backend.\nLed DevOps operations using Coolify; configured staging & production environments, database management, and database firewall setups.\nDesigned and implemented automated workflows using n8n, integrating tools like Telegram, Google Drive, Mail, and Google Sheets to streamline business processes.",
      logoUrl: "/images/summer_homes_logo.png",
      order: 1,
    },
    {
      role: "Computer Engineer",
      company: "Canovate Ballistics",
      location: "İstanbul, Turkey",
      startDate: "July 2024",
      endDate: "July 2025",
      description: "Worked on image processing, object detection, and designing & implementing server-client architectures for live and offline data transmissions.\nDesigned and developed web services with comprehensive frontend and backend API integration experience.",
      logoUrl: "/images/canovate_logo.jpeg",
      order: 2,
    },
  ];

  for (const exp of experiencesData) {
    await prisma.experience.create({ data: exp });
  }
  console.log(`✅ Seeded ${experiencesData.length} experiences.`);

  // 5. Seed Projects
  const projectsData = [
    {
      title: "Orwion CRM",
      description: "Full-stack SaaS platform for hotel and IT consulting management; covers guest requests, IT ticketing, asset tracking, reservations, bar stock, proposals and more under role-based access.",
      longDescription: "Orwion CRM is a enterprise-grade SaaS designed to streamline operations across guest interactions, asset management, and ticketing workflows. Featuring real-time WhatsApp notifications, detailed charts, and AI-driven automated reports.",
      tags: ["NestJS", "PostgreSQL", "Prisma ORM", "React", "TailwindCSS", "WhatsApp Cloud API", "Gemini AI", "Docker"],
      githubUrl: "",
      liveUrl: "",
      imageUrl: "",
      featured: true,
      order: 1,
    },
    {
      title: "WhatsApp Chat Analyzer",
      description: "Web application that analyses WhatsApp chat histories using NLP models and visualises extracted insights (sentiment, activity heatmaps, keyword frequency, wrapped-style stories).",
      longDescription: "A modern analytics engine built to parse exported chat records, clean message formatting, perform NLP sentiment analysis, keyword scoring, activity tracking, and output beautifully formatted reports including wrapped-style slides.",
      tags: ["Python", "FastAPI", "React", "NLP", "Hugging Face Transformers", "Docker"],
      githubUrl: "https://github.com/Alidari",
      liveUrl: "",
      imageUrl: "",
      featured: true,
      order: 2,
    },
    {
      title: "Deepfake Video and Audio Detection",
      description: "Deepfake detection system for videos and audios using deep learning; completed as a funded TÜBİTAK 2209-A research project (3-person team).",
      longDescription: "Under funded research sponsorship from TÜBİTAK, built an enterprise-grade AI system using PyTorch to detect manipulation artifacts in media streams, reaching high precision by combining Spatial CNNs and Temporal LSTM networks.",
      tags: ["PyTorch", "Computer Vision", "Deep Learning", "Video Analysis"],
      githubUrl: "",
      liveUrl: "https://alidari.github.io/doc/2209.pdf",
      imageUrl: "",
      featured: true,
      order: 3,
    },
    {
      title: "Automated Tire Text & Code Recognition",
      description: "Mobile app that reads tire information (DOT codes, dimensions, speed-load ratings) from a photo, eliminating manual data entry for automotive industry workflows.",
      longDescription: "Leveraged YOLOv11 and custom-fine-tuned transformers (trOCR) to read dot codes, dimensions, speed-load ratings directly via an dynamic flutter app interface, drastically scaling performance metrics in corporate warehouses.",
      tags: ["YOLOv11", "trOCR", "Transformer Models", "Flutter", "ML Kit", "Vertex AI"],
      githubUrl: "",
      liveUrl: "https://drive.google.com/file/d/1dwfX6lexI6q3qAMYAfD8WqxAh6CKXz4k/view?usp=sharing",
      imageUrl: "",
      featured: true,
      order: 4,
    },
  ];

  for (const proj of projectsData) {
    await prisma.project.create({ data: proj });
  }
  console.log(`✅ Seeded ${projectsData.length} projects.`);

  // 6. Seed Blogs from content directory
  const contentDir = path.join(process.cwd(), "content");
  if (fs.existsSync(contentDir)) {
    const files = fs.readdirSync(contentDir).filter((file) => file.endsWith(".mdx"));
    console.log(`Found ${files.length} blog posts in content directory. Parsing...`);

    for (const file of files) {
      const filePath = path.join(contentDir, file);
      const slug = file.replace(/\.mdx$/, "");
      const parsed = parseMDXFile(filePath);

      await prisma.blog.create({
        data: {
          title: parsed.title,
          slug: slug,
          summary: parsed.summary,
          content: parsed.content,
          coverImage: parsed.coverImage,
          tags: parsed.tags,
          status: "Published",
          publishedAt: new Date(parsed.publishedAt),
        },
      });
      console.log(`- Seeded blog: ${parsed.title} (${slug})`);
    }
    console.log("✅ Seeded blog posts.");
  } else {
    console.log("⚠️ No content directory found. Skipping blog seeding.");
  }

  console.log("Database seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
