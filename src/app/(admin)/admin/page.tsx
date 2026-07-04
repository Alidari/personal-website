import { prisma } from "@/lib/db";
import Link from "next/link";
import { 
  BookOpen, 
  FolderGit2, 
  Wrench, 
  Briefcase, 
  PlusCircle, 
  ArrowRight,
  TrendingUp,
  Activity,
  FileText,
  Mail
} from "lucide-react";

export const revalidate = 0; // Disable static rendering for admin dashboard, always load fresh!

export default async function AdminDashboard() {
  let stats = { blogs: 0, projects: 0, skills: 0, experiences: 0, subscribers: 0 };
  let recentBlogs: any[] = [];
  let recentProjects: any[] = [];

  try {
    const [blogsCount, projectsCount, skillsCount, experiencesCount, subscribersCount] = await Promise.all([
      prisma.blog.count(),
      prisma.project.count(),
      prisma.skill.count(),
      prisma.experience.count(),
      prisma.subscriber.count(),
    ]);

    stats = {
      blogs: blogsCount,
      projects: projectsCount,
      skills: skillsCount,
      experiences: experiencesCount,
      subscribers: subscribersCount,
    };

    recentBlogs = await prisma.blog.findMany({
      take: 3,
      orderBy: { createdAt: "desc" },
    });

    recentProjects = await prisma.project.findMany({
      take: 3,
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);
  }

  const statCards = [
    { title: "Total Blog Posts", value: stats.blogs, icon: BookOpen, color: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-zinc-900" },
    { title: "Total Projects", value: stats.projects, icon: FolderGit2, color: "text-blue-400", bg: "bg-blue-500/10", border: "border-zinc-900" },
    { title: "Total Skills", value: stats.skills, icon: Wrench, color: "text-amber-400", bg: "bg-amber-500/10", border: "border-zinc-900" },
    { title: "Experiences", value: stats.experiences, icon: Briefcase, color: "text-rose-400", bg: "bg-rose-500/10", border: "border-zinc-900" },
    { title: "Subscribers", value: stats.subscribers, icon: Mail, color: "text-cyan-400", bg: "bg-cyan-500/10", border: "border-zinc-900" },
  ];

  return (
    <div className="space-y-6 animate-fade-in font-sans select-none">
      
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div 
              key={idx} 
              className={`bg-zinc-900/30 backdrop-blur-xl border ${card.border} rounded-2xl p-5 transition-all duration-300 hover:border-zinc-800 flex items-center justify-between shadow-sm`}
            >
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">{card.title}</span>
                <p className="text-2xl font-extrabold text-zinc-100 tracking-tight leading-none">{card.value}</p>
              </div>
              <div className={`size-9 rounded-xl ${card.bg} border border-zinc-800/30 flex items-center justify-center`}>
                <Icon className={`size-4.5 ${card.color}`} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions Panel */}
      <div className="bg-zinc-900/20 border border-zinc-900 rounded-2xl p-5 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-[80px] pointer-events-none" />
        <h3 className="text-xs font-extrabold text-zinc-400 mb-3 flex items-center gap-2 tracking-wider uppercase font-mono">
          <Activity className="size-3.5 text-zinc-500" />
          Quick Manager Actions
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3.5">
          <Link href="/admin/blogs?action=new" className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-950/60 border border-zinc-900 hover:bg-zinc-900/80 hover:border-zinc-800 transition-all duration-200 cursor-pointer group shadow-sm">
            <span className="text-xs font-semibold text-zinc-300 group-hover:text-zinc-100">New Blog Post</span>
            <PlusCircle className="size-4 text-emerald-400" />
          </Link>
          <Link href="/admin/projects" className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-950/60 border border-zinc-900 hover:bg-zinc-900/80 hover:border-zinc-800 transition-all duration-200 cursor-pointer group shadow-sm">
            <span className="text-xs font-semibold text-zinc-300 group-hover:text-zinc-100">Add Project</span>
            <PlusCircle className="size-4 text-blue-400" />
          </Link>
          <Link href="/admin/experiences" className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-950/60 border border-zinc-900 hover:bg-zinc-900/80 hover:border-zinc-800 transition-all duration-200 cursor-pointer group shadow-sm">
            <span className="text-xs font-semibold text-zinc-300 group-hover:text-zinc-100">Add Experience</span>
            <PlusCircle className="size-4 text-rose-400" />
          </Link>
          <Link href="/admin/skills" className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-950/60 border border-zinc-900 hover:bg-zinc-900/80 hover:border-zinc-800 transition-all duration-200 cursor-pointer group shadow-sm">
            <span className="text-xs font-semibold text-zinc-300 group-hover:text-zinc-100">Add Skill</span>
            <PlusCircle className="size-4 text-amber-400" />
          </Link>
        </div>
      </div>

      {/* Recent Updates Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Recent Blogs */}
        <div className="bg-zinc-900/30 backdrop-blur-xl border border-zinc-900 rounded-2xl p-5 flex flex-col min-h-[300px] shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs font-extrabold text-zinc-400 flex items-center gap-2 tracking-wider uppercase font-mono">
              <BookOpen className="size-3.5 text-emerald-400" />
              Recent Blog Posts
            </h3>
            <Link href="/admin/blogs" className="text-[10px] font-bold text-zinc-500 hover:text-zinc-300 transition-colors flex items-center gap-1">
              Manage all <ArrowRight className="size-3" />
            </Link>
          </div>

          <div className="flex-1 space-y-3">
            {recentBlogs.length > 0 ? (
              recentBlogs.map((blog) => (
                <div key={blog.id} className="p-3.5 rounded-xl bg-zinc-950/40 border border-zinc-900 flex items-center justify-between gap-4">
                  <div className="min-w-0 flex-1 flex gap-3.5 items-center">
                    {blog.coverImage ? (
                      <img 
                        src={blog.coverImage} 
                        alt={blog.title} 
                        className="size-11 rounded-lg object-cover border border-zinc-800 bg-zinc-900 shrink-0"
                      />
                    ) : (
                      <div className="size-11 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center shrink-0">
                        <BookOpen className="size-4 text-zinc-600" />
                      </div>
                    )}
                    <div className="min-w-0 space-y-1">
                      <span className={`text-[8px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-md font-mono ${
                        blog.status === "Published" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/10" : "bg-zinc-800 text-zinc-400"
                      }`}>
                        {blog.status}
                      </span>
                      <h4 className="text-xs font-bold text-zinc-200 truncate mt-1 leading-tight">{blog.title}</h4>
                      <p className="text-[10px] text-zinc-500 line-clamp-1 leading-normal">{blog.summary}</p>
                    </div>
                  </div>
                  <Link href={`/admin/blogs?id=${blog.id}`} className="text-[10px] font-bold text-zinc-400 hover:text-zinc-100 hover:underline shrink-0">
                    Edit
                  </Link>
                </div>
              ))
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-zinc-600 py-12">
                No blog posts created yet.
              </div>
            )}
          </div>
        </div>

        {/* Recent Projects */}
        <div className="bg-zinc-900/30 backdrop-blur-xl border border-zinc-900 rounded-2xl p-5 flex flex-col min-h-[300px] shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs font-extrabold text-zinc-400 flex items-center gap-2 tracking-wider uppercase font-mono">
              <FolderGit2 className="size-3.5 text-blue-400" />
              Recent Projects
            </h3>
            <Link href="/admin/projects" className="text-[10px] font-bold text-zinc-500 hover:text-zinc-300 transition-colors flex items-center gap-1">
              Manage all <ArrowRight className="size-3" />
            </Link>
          </div>

          <div className="flex-1 space-y-3">
            {recentProjects.length > 0 ? (
              recentProjects.map((project) => (
                <div key={project.id} className="p-3.5 rounded-xl bg-zinc-950/40 border border-zinc-900 flex items-center justify-between gap-4">
                  <div className="min-w-0 flex-1 flex gap-3.5 items-center">
                    {project.imageUrl ? (
                      <img 
                        src={project.imageUrl} 
                        alt={project.title} 
                        className="size-11 rounded-lg object-cover border border-zinc-800 bg-zinc-900 shrink-0"
                      />
                    ) : (
                      <div className="size-11 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center shrink-0">
                        <FolderGit2 className="size-4 text-zinc-600" />
                      </div>
                    )}
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-xs font-bold text-zinc-200 truncate leading-tight">{project.title}</h4>
                        {project.featured && (
                          <span className="text-[8px] font-bold tracking-widest uppercase bg-blue-500/10 border border-blue-500/10 text-blue-400 px-1.5 py-0.5 rounded font-mono leading-none">Featured</span>
                        )}
                      </div>
                      <p className="text-[10px] text-zinc-500 line-clamp-1 leading-normal">{project.description}</p>
                      <div className="flex gap-1 overflow-hidden pt-0.5">
                        {project.tags.slice(0, 3).map((tag: string, idx: number) => (
                          <span key={idx} className="text-[8px] font-bold text-zinc-400 bg-zinc-900/80 px-2 py-0.5 rounded-full border border-zinc-800/40 font-mono leading-none">{tag}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <Link href={`/admin/projects`} className="text-[10px] font-bold text-zinc-400 hover:text-zinc-100 hover:underline shrink-0">
                    Manage
                  </Link>
                </div>
              ))
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-zinc-600 py-12">
                No projects added yet.
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
