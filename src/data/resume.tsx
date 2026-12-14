import { Icons } from "@/components/icons";
import { HomeIcon, NotebookIcon } from "lucide-react";
import {
  SiPython,
  SiJavascript,
  SiTypescript,
  SiPhp,
  SiRuby,
  SiNextdotjs,
  SiReact,
  SiLaravel,
  SiNestjs,
  SiFastapi,
  SiFlutter,
  SiYolo,
  SiPytorch,
  SiTensorflow,
  SiOpencv,
  SiPostgresql,
  SiDocker,
  SiN8N
} from "react-icons/si";

export const DATA = {
  name: "Ali DARI",
  initials: "AD",
  url: "https://alidari.dev",
  location: "Alanya, Turkey",
  locationLink: "https://www.google.com/maps/place/alanya",
  description:
    "Full-Stack Software Developer | Building web, mobile and backend systems — and nourishing the soul with music.",
  summary:
    "Hi, I'm Ali. I am a Computer Engineer and Full-Stack Software Developer currently working at Summerhomes in Alanya. I graduated from Bursa Technical University — Computer Science, ranking **4th in my department with a GPA of 3.76/4.00**.\n\nI specialize in building robust, scalable web applications and taking ownership of the infrastructure behind them. From developing corporate Next.js platforms and scaling complex Laravel-based CRM architectures to maintaining React Native mobile apps, I bridge the gap between frontend, backend, and system infrastructure. I architect, deploy, and scale robust staging and production environments, database systems, and security firewalls using Coolify and Docker to ensure maximum uptime and performance.\n\nBeyond standard web development, I have a deep passion for Artificial Intelligence and Machine Learning. I have successfully delivered end-to-end AI solutions, including a **TÜBİTAK-funded Deepfake Detection system**, an NLP-powered WhatsApp Chat Analyzer, and an automated tire text recognition mobile app utilizing YOLO models and Vertex AI.",
  avatarUrl: "/images/profil.webp",
  skills: [
    { name: "Python", icon: SiPython, color: "#3776AB" },
    { name: "JavaScript", icon: SiJavascript, color: "#F7DF1E" },
    { name: "TypeScript", icon: SiTypescript, color: "#3178C6" },
    { name: "PHP", icon: SiPhp, color: "#777BB4" },
    { name: "Ruby", icon: SiRuby, color: "#CC342D" },
    { name: "Next.js", icon: SiNextdotjs, color: "currentColor" },
    { name: "React", icon: SiReact, color: "#61DAFB" },
    { name: "Laravel", icon: SiLaravel, color: "#FF2D20" },
    { name: "NestJS", icon: SiNestjs, color: "#E0234E" },
    { name: "FastAPI", icon: SiFastapi, color: "#05998B" },
    { name: "React Native", icon: SiReact, color: "#61DAFB" },
    { name: "Flutter", icon: SiFlutter, color: "#02569B" },
    { name: "YOLO", icon: SiYolo, color: "#00FFFF" },
    { name: "PyTorch", icon: SiPytorch, color: "#EE4C2C" },
    { name: "TensorFlow", icon: SiTensorflow, color: "#FF6F00" },
    { name: "OpenCV", icon: SiOpencv, color: "#5C3EE8" },
    { name: "PostgreSQL", icon: SiPostgresql, color: "#4169E1" },
    { name: "Docker", icon: SiDocker, color: "#2496ED" },
    { name: "Coolify", icon: SiDocker, color: "#6B16FF" },
    { name: "n8n", icon: SiN8N, color: "#FF6D5B" },
  ],
  navbar: [
    { href: "/", icon: HomeIcon, label: "Home" },
    { href: "/blog", icon: NotebookIcon, label: "Blog" },
  ],
  contact: {
    email: "ali2002dari@gmail.com",
    tel: "+90 505 099 50 19",
    social: {
      GitHub: {
        name: "GitHub",
        url: "https://github.com/Alidari",
        icon: Icons.github,
        navbar: true,
      },
      LinkedIn: {
        name: "LinkedIn",
        url: "https://linkedin.com/in/alidari",
        icon: Icons.linkedin,
        navbar: true,
      },
      X: {
        name: "X",
        url: "",
        icon: Icons.x,
        navbar: false,
      },
      Youtube: {
        name: "Youtube",
        url: "",
        icon: Icons.youtube,
        navbar: false,
      },
      email: {
        name: "Send Email",
        url: "mailto:ali2002dari@gmail.com",
        icon: Icons.email,
        navbar: true,
      },
    },
  },

  work: [
    {
      company: "Summerhomes",
      href: "#",
      badges: [],
      location: "Alanya, Turkey",
      title: "Full-Stack Software Developer",
      logoUrl: "/images/summer_homes_logo.png",
      start: "August 2025",
      end: "Present",
      description:
        "Managed corporate website with Next.js and integrated a Ruby-based portfolio panel into the main platform.\nBuilt critical modules (live chat, analytics dashboards, WhatsApp & e-mail newsletter automations) from scratch for a Laravel-based CRM web application.\nMaintained a React Native mobile app used by the sales team and ensured real-time data synchronisation with the CRM backend.\nLed DevOps operations using Coolify; configured staging & production environments, database management, and database firewall setups.\nDesigned and implemented automated workflows using n8n, integrating tools like Telegram, Google Drive, Mail, and Google Sheets to streamline business processes.",
    },
    {
      company: "Canovate Ballistics",
      href: "#",
      badges: [],
      location: "İstanbul, Turkey",
      title: "Computer Engineer",
      logoUrl: "/images/canovate_logo.jpeg",
      start: "July 2024",
      end: "July 2025",
      description:
        "Worked on image processing, object detection, and designing & implementing server-client architectures for live and offline data transmissions.\nDesigned and developed web services with comprehensive frontend and backend API integration experience.",
    },
  ],
  education: [
    {
      school: "Bursa Technical University",
      href: "https://www.btu.edu.tr",
      degree: "Bachelor of Science in Computer Science (GPA: 3.76 / 4.00) - Graduated 4th in Department",
      logoUrl: "/images/btu_logo.png",
      start: "2021",
      end: "2025",
    }
  ],
  projects: [
    {
      title: "Orwion CRM",
      href: "#",
      dates: "",
      active: true,
      description:
        "Full-stack SaaS platform for hotel and IT consulting management; covers guest requests, IT ticketing, asset tracking, reservations, bar stock, proposals and more under role-based access.",
      technologies: [
        "NestJS",
        "PostgreSQL",
        "Prisma ORM",
        "React",
        "TailwindCSS",
        "WhatsApp Cloud API",
        "Gemini AI",
        "Docker"
      ],
      links: [],
      image: "",
      video: "",
    },
    {
      title: "WhatsApp Chat Analyzer",
      href: "https://github.com/Alidari",
      dates: "",
      active: true,
      description:
        "Web application that analyses WhatsApp chat histories using NLP models and visualises extracted insights (sentiment, activity heatmaps, keyword frequency, wrapped-style stories).",
      technologies: [
        "Python",
        "FastAPI",
        "React",
        "NLP",
        "Hugging Face Transformers",
        "Docker"
      ],
      links: [
        {
          type: "Source",
          href: "https://github.com/Alidari",
          icon: <Icons.github className="size-3" />,
        }
      ],
      image: "",
      video: "",
    },
    {
      title: "Deepfake Video and Audio Detection",
      href: "https://alidari.github.io/doc/2209.pdf",
      dates: "2023",
      active: true,
      description:
        "Deepfake detection system for videos and audios using deep learning; completed as a funded TÜBİTAK 2209-A research project (3-person team).",
      technologies: [
        "PyTorch",
        "Computer Vision",
        "Deep Learning",
        "Video Analysis"
      ],
      links: [
        {
          type: "Report",
          href: "https://alidari.github.io/doc/2209.pdf",
          icon: <Icons.globe className="size-3" />,
        }
      ],
      image: "",
      video: "",
    },
    {
      title: "Automated Tire Text & Code Recognition",
      href: "https://drive.google.com/file/d/1dwfX6lexI6q3qAMYAfD8WqxAh6CKXz4k/view?usp=sharing",
      dates: "",
      active: true,
      description:
        "Mobile app that reads tire information (DOT codes, dimensions, speed-load ratings) from a photo, eliminating manual data entry for automotive industry workflows.",
      technologies: [
        "YOLOv11",
        "trOCR",
        "Transformer Models",
        "Flutter",
        "ML Kit",
        "Vertex AI"
      ],
      links: [
        {
          type: "Report",
          href: "https://drive.google.com/file/d/1dwfX6lexI6q3qAMYAfD8WqxAh6CKXz4k/view?usp=sharing",
          icon: <Icons.globe className="size-3" />,
        }
      ],
      image: "",
      video: "",
    }
  ],
  hackathons: [], // Cleaned out to match the page configuration we have
} as const;
