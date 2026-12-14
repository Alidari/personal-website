/* eslint-disable @next/next/no-img-element */
import BlurFade from "@/components/magicui/blur-fade";
import BlurFadeText from "@/components/magicui/blur-fade-text";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DATA } from "@/data/resume";
import { DiaTextReveal } from "@/components/magicui/dia-text-reveal";
import Blog3DCarousel from "@/components/blog-3d-carousel";
import Link from "next/link";
import Markdown from "react-markdown";
import ContactSection from "@/components/section/contact-section";

import ProjectsSection from "@/components/section/projects-section";
import WorkSection from "@/components/section/work-section";
import { GitHubActivity } from "@/components/section/github-activity";
import { ArrowUpRight } from "lucide-react";
import {
  ScrollVelocityContainer,
  ScrollVelocityRow,
} from "@/components/magicui/scroll-based-velocity";
import { Highlighter } from "@/components/ui/highlighter";
import { prisma } from "@/lib/db";
import { IconMapper, getIconColor } from "@/components/icon-mapper";
import type { Metadata } from "next";

const BLUR_FADE_DELAY = 0.04;

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

// Structured data so search engines understand who this site is about
const personJsonLd = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "Person",
  name: DATA.name,
  url: DATA.url,
  image: `${DATA.url}${DATA.avatarUrl}`,
  jobTitle: "Full-Stack Software Developer",
  worksFor: { "@type": "Organization", name: DATA.work[0]?.company },
  alumniOf: DATA.education.map((e) => ({ "@type": "CollegeOrUniversity", name: e.school })),
  address: { "@type": "PostalAddress", addressLocality: "Alanya", addressCountry: "TR" },
  email: `mailto:${DATA.contact.email}`,
  sameAs: Object.values(DATA.contact.social)
    .map((s) => s.url)
    .filter((u) => u.startsWith("https://")),
}).replace(/</g, "\\u003c");

export default async function Page() {
  // Fetch experiences
  let experiences: any[] = [];
  try {
    experiences = await prisma.experience.findMany({
      orderBy: { order: "asc" },
    });
  } catch (e) {
    console.error("Database connection failed for experiences:", e);
  }

  // Fetch projects
  let projects: any[] = [];
  try {
    projects = await prisma.project.findMany({
      orderBy: { order: "asc" },
    });
  } catch (e) {
    console.error("Database connection failed for projects:", e);
  }

  // Fetch skills
  let dbSkills: any[] = [];
  try {
    dbSkills = await prisma.skill.findMany({
      orderBy: { order: "asc" },
    });
  } catch (e) {
    console.error("Database connection failed for skills:", e);
  }

  // Fetch latest 6 blogs
  let latestBlogs: any[] = [];
  try {
    latestBlogs = await prisma.blog.findMany({
      where: { status: "Published" },
      orderBy: { publishedAt: "desc" },
      take: 6,
    });
  } catch (e) {
    console.error("Database connection failed for latest blogs:", e);
  }

  return (
    <main className="min-h-dvh flex flex-col gap-14 relative max-w-2xl mx-auto w-full">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: personJsonLd }}
      />
      <section id="hero">
        <div className="mx-auto w-full max-w-2xl space-y-8">
          <div className="gap-2 gap-y-6 flex flex-col md:flex-row justify-between">
            <div className="gap-2 flex flex-col order-2 md:order-1">
              <h1 className="text-3xl font-semibold tracking-tighter sm:text-4xl lg:text-5xl select-none leading-none mb-1">
                <DiaTextReveal
                  className="text-3xl font-semibold tracking-tighter sm:text-4xl lg:text-5xl"
                  text={`Hi, I'm ${DATA.name}`}
                  colors={["#A97CF8", "#F38CB8", "#FDCC92"]}
                />
              </h1>
              <BlurFadeText
                className="text-muted-foreground max-w-[600px] md:text-lg lg:text-xl"
                delay={BLUR_FADE_DELAY + 0.15}
                text={DATA.description}
              />
            </div>
            <BlurFade delay={BLUR_FADE_DELAY} className="order-1 md:order-2">
              <Avatar className="size-24 md:size-32 border rounded-full shadow-lg ring-4 ring-muted">
                <AvatarImage alt={DATA.name} src={DATA.avatarUrl} />
                <AvatarFallback>{DATA.initials}</AvatarFallback>
              </Avatar>
            </BlurFade>
          </div>
        </div>
      </section>
      <section id="about">
        <div className="flex min-h-0 flex-col gap-y-4">
          <BlurFade delay={BLUR_FADE_DELAY * 3}>
            <h2 className="text-xl font-bold">About</h2>
          </BlurFade>
          <BlurFade delay={BLUR_FADE_DELAY * 4}>
            <div className="prose max-w-full text-pretty font-sans leading-relaxed text-muted-foreground dark:prose-invert">
              <Markdown
                components={{
                  strong: ({ node, ref, ...props }: any) => (
                    <Highlighter action="underline" color="#FF9800" strokeWidth={2}>
                      <strong {...props} className="font-bold text-foreground mx-1" />
                    </Highlighter>
                  ),
                }}
              >
                {DATA.summary}
              </Markdown>
            </div>
          </BlurFade>
        </div>
      </section>
      <section id="github">
        <BlurFade delay={BLUR_FADE_DELAY * 4.5}>
          <GitHubActivity />
        </BlurFade>
      </section>
      <section id="work">
        <div className="flex min-h-0 flex-col gap-y-6">
          <BlurFade delay={BLUR_FADE_DELAY * 5}>
            <h2 className="text-xl font-bold">Work Experience</h2>
          </BlurFade>
          <BlurFade delay={BLUR_FADE_DELAY * 6}>
            <WorkSection experiences={experiences} />
          </BlurFade>
        </div>
      </section>
      <section id="education">
        <div className="flex min-h-0 flex-col gap-y-6">
          <BlurFade delay={BLUR_FADE_DELAY * 7}>
            <h2 className="text-xl font-bold">Education</h2>
          </BlurFade>
          <div className="flex flex-col gap-8">
            {DATA.education.map((education, index) => (
              <BlurFade
                key={education.school}
                delay={BLUR_FADE_DELAY * 8 + index * 0.05}
              >
                <Link
                  href={education.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-x-3 justify-between group"
                >
                  <div className="flex items-center gap-x-3 flex-1 min-w-0">
                    {education.logoUrl ? (
                      <img
                        src={education.logoUrl}
                        alt={education.school}
                        className="bg-white size-8 md:size-10 p-1 border rounded-full shadow ring-2 ring-border overflow-hidden object-contain flex-none"
                      />
                    ) : (
                      <div className="size-8 md:size-10 p-1 border rounded-full shadow ring-2 ring-border bg-muted flex-none" />
                    )}
                    <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                      <div className="font-semibold leading-none flex items-center gap-2">
                        {education.school}
                        <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200" aria-hidden />
                      </div>
                      <div className="font-sans text-sm text-muted-foreground">
                        {education.degree}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-xs tabular-nums text-muted-foreground text-right flex-none">
                    <span>
                      {education.start} - {education.end}
                    </span>
                  </div>
                </Link>
              </BlurFade>
            ))}
          </div>
        </div>
      </section>
      <section id="skills">
        <div className="flex min-h-0 flex-col gap-y-4">
          <BlurFade delay={BLUR_FADE_DELAY * 9}>
            <h2 className="text-xl font-bold">Skills</h2>
          </BlurFade>
          <div className="flex flex-wrap gap-2">
            {dbSkills.length > 0 ? (
              dbSkills.map((skill: any, id: number) => (
                <BlurFade key={skill.id} delay={BLUR_FADE_DELAY * 10 + id * 0.05}>
                  <div className="border bg-background border-border ring-2 ring-border/20 rounded-xl h-8 w-fit px-4 flex items-center gap-2">
                    <IconMapper
                      name={skill.icon}
                      className="size-4 rounded overflow-hidden object-contain"
                      color={getIconColor(skill.icon)}
                    />
                    <span className="text-foreground text-sm font-medium">{skill.name}</span>
                  </div>
                </BlurFade>
              ))
            ) : (
              DATA.skills.map((skill: any, id: number) => (
                <BlurFade key={skill.name} delay={BLUR_FADE_DELAY * 10 + id * 0.05}>
                  <div className="border bg-background border-border ring-2 ring-border/20 rounded-xl h-8 w-fit px-4 flex items-center gap-2">
                    {skill.icon && <skill.icon className="size-4 rounded overflow-hidden object-contain" color={skill.color} />}
                    <span className="text-foreground text-sm font-medium">{skill.name}</span>
                  </div>
                </BlurFade>
              ))
            )}
          </div>
        </div>
      </section>
      <section id="velocity-banner" className="w-full -mx-4 sm:-mx-0">
        <BlurFade delay={BLUR_FADE_DELAY * 10.8}>
          <div className="relative flex w-full flex-col items-center justify-center overflow-hidden py-2 opacity-50">
            <ScrollVelocityContainer className="text-3xl font-bold tracking-[-0.02em] md:text-5xl md:leading-14 text-foreground/20">
              <ScrollVelocityRow baseVelocity={3} direction={1}>
                {" Ali DARI • Full-Stack Developer • React Native • Next.js •"}
              </ScrollVelocityRow>
              <ScrollVelocityRow baseVelocity={3} direction={-1}>
                {" Artificial Intelligence • Machine Learning • Docker • DevOps •"}
              </ScrollVelocityRow>
            </ScrollVelocityContainer>
            <div className="from-background pointer-events-none absolute inset-y-0 left-0 w-1/6 bg-gradient-to-r"></div>
            <div className="from-background pointer-events-none absolute inset-y-0 right-0 w-1/6 bg-gradient-to-l"></div>
          </div>
        </BlurFade>
      </section>
      <section id="projects">
        <BlurFade delay={BLUR_FADE_DELAY * 11}>
          <ProjectsSection projects={projects} />
        </BlurFade>
      </section>

      {latestBlogs.length > 0 && (
        <section id="latest-blogs">
          <div className="flex min-h-0 flex-col gap-y-6">
            <BlurFade delay={BLUR_FADE_DELAY * 12}>
              <div className="flex items-center w-full">
                <div className="flex-1 h-px bg-linear-to-r from-transparent from-5% via-border via-95% to-transparent" />
                <div className="border bg-primary z-10 rounded-xl px-4 py-1">
                  <span className="text-background text-sm font-medium">Latest Writing</span>
                </div>
                <div className="flex-1 h-px bg-linear-to-l from-transparent from-5% via-border via-95% to-transparent" />
              </div>
            </BlurFade>
            
            <div className="flex flex-col gap-y-3 items-center justify-center">
              <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl text-center">From the Blog</h2>
              <p className="text-muted-foreground text-sm sm:text-base text-balance text-center max-w-lg">
                I share high-fidelity technical tutorials, software architectures, systems design, and AI integrations.
              </p>
            </div>

            <BlurFade delay={BLUR_FADE_DELAY * 13}>
              <Blog3DCarousel blogs={latestBlogs} />
            </BlurFade>

            <div className="flex justify-center mt-3">
              <BlurFade delay={BLUR_FADE_DELAY * 14}>
                <Link
                  href="/blog"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-all duration-200 border border-border/80 hover:border-border px-4 py-2.5 rounded-xl bg-background hover:bg-accent/40 shadow-xs group"
                >
                  Explore All Articles
                  <ArrowUpRight className="size-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </Link>
              </BlurFade>
            </div>
          </div>
        </section>
      )}

      <section id="contact">
        <BlurFade delay={BLUR_FADE_DELAY * 16}>
          <ContactSection />
        </BlurFade>
      </section>
    </main>
  );
}
