"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { 
  getBlogs, 
  createBlog, 
  updateBlog, 
  deleteBlog 
} from "@/app/actions/blogs";
import { uploadImage } from "@/app/actions/upload";
import { 
  improveText, 
  continueWriting, 
  generateSummaryAndSlug, 
  generateDraft 
} from "@/app/actions/ai";
import { 
  PlusCircle, 
  Trash2, 
  Edit, 
  Loader2, 
  Save, 
  X, 
  BookOpen, 
  Eye, 
  Sparkles, 
  Upload, 
  Heading, 
  Settings, 
  List, 
  Calendar,
  AlertCircle,
  FileText,
  FileUp
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function BlogsAdminPage() {
  return (
    <Suspense fallback={
      <div className="h-64 border border-white/5 rounded-3xl bg-slate-900/10 flex items-center justify-center">
        <Loader2 className="size-8 animate-spin text-slate-500" />
      </div>
    }>
      <BlogsAdmin />
    </Suspense>
  );
}

function BlogsAdmin() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [blogs, setBlogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [previewMode, setPreviewMode] = useState<"edit" | "preview" | "split">("split");

  // Selection / view states
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isNew, setIsNew] = useState(false);

  // Form states
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [status, setStatus] = useState<"Draft" | "Published">("Draft");
  const [publishedAt, setPublishedAt] = useState("");
  const [error, setError] = useState<string | null>(null);

  const mdxFileInputRef = useRef<HTMLInputElement>(null);

  // AI states
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiOutputInfo, setAiOutputInfo] = useState<string | null>(null);

  useEffect(() => {
    loadBlogs();
  }, []);

  useEffect(() => {
    const triggerNew = searchParams.get("action") === "new";
    const editId = searchParams.get("id");

    if (triggerNew) {
      setIsNew(true);
      setEditingId(null);
      setTitle("");
      setSlug("");
      setSummary("");
      setContent("");
      setCoverImage("");
      setTagInput("");
      setTags([]);
      setStatus("Draft");
      setPublishedAt("");
      setError(null);
      setAiPrompt("");
      setAiOutputInfo(null);
    } else if (editId) {
      const blog = blogs.find((b: any) => b.id === editId);
      if (blog) {
        setEditingId(blog.id);
        setIsNew(false);
        setTitle(blog.title);
        setSlug(blog.slug);
        setSummary(blog.summary);
        setContent(blog.content);
        setCoverImage(blog.coverImage || "");
        setTags(blog.tags);
        setTagInput("");
        setStatus(blog.status as "Draft" | "Published");
        setPublishedAt(blog.publishedAt ? new Date(blog.publishedAt).toISOString().split("T")[0] : "");
        setError(null);
        setAiOutputInfo(null);
      } else {
        if (blogs.length > 0) {
          router.push("/admin/blogs");
        }
      }
    } else {
      resetForm();
    }
  }, [searchParams, blogs, router]);

  const loadBlogs = async () => {
    setLoading(true);
    try {
      const data = await getBlogs();
      setBlogs(data);
    } catch (e) {
      console.error("Failed to load blogs:", e);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setTitle("");
    setSlug("");
    setSummary("");
    setContent("");
    setCoverImage("");
    setTagInput("");
    setTags([]);
    setStatus("Draft");
    setPublishedAt("");
    setError(null);
    setEditingId(null);
    setIsNew(false);
    setAiPrompt("");
    setAiOutputInfo(null);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this blog post?")) return;
    try {
      const res = await deleteBlog(id);
      if (res.success) {
        setBlogs(blogs.filter(b => b.id !== id));
        if (editingId === id) {
          router.push("/admin/blogs");
        }
      } else {
        alert(res.error || "Failed to delete blog post.");
      }
    } catch (e) {
      alert("Failed to delete blog post.");
    }
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput("");
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(t => t !== tagToRemove));
  };

  const handleMdxImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (!text) return;

      const frontmatterRegex = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/;
      const match = text.match(frontmatterRegex);

      const fallbackFileName = file.name.replace(/\.(mdx?|markdown|txt)$/i, "");

      if (match) {
        const yamlBlock = match[1];
        const bodyContent = match[2];

        const metadata: Record<string, string> = {};
        yamlBlock.split("\n").forEach((line) => {
          const colonIndex = line.indexOf(":");
          if (colonIndex > -1) {
            const key = line.substring(0, colonIndex).trim().replace(/^['"]|['"]$/g, "");
            const value = line.substring(colonIndex + 1).trim().replace(/^['"]|['"]$/g, "");
            metadata[key] = value;
          }
        });

        if (metadata.title) setTitle(metadata.title);
        else setTitle(fallbackFileName);

        if (metadata.slug) setSlug(metadata.slug);
        else setSlug(fallbackFileName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""));

        if (metadata.summary) setSummary(metadata.summary);
        if (metadata.image || metadata.coverImage) setCoverImage(metadata.image || metadata.coverImage);
        if (metadata.tags) {
          const parsedTags = metadata.tags.split(",").map((t) => t.trim()).filter(Boolean);
          setTags(parsedTags);
        }
        if (metadata.status === "Draft" || metadata.status === "Published") {
          setStatus(metadata.status as any);
        }
        if (metadata.publishedAt) {
          setPublishedAt(metadata.publishedAt);
        }
        setContent(bodyContent.trim());
      } else {
        if (!title) setTitle(fallbackFileName);
        if (!slug) setSlug(fallbackFileName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""));
        setContent(text.trim());
      }

      if (!editingId && !isNew) {
        setIsNew(true);
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    setError(null);

    const formData = new FormData();
    formData.append("file", files[0]);

    try {
      const res = await uploadImage(formData);
      if (res.success && res.url) {
        setCoverImage(res.url);
      } else {
        setError(res.error || "Failed to upload cover image.");
      }
    } catch (err) {
      setError("An unexpected error occurred during cover upload.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !slug || !summary || !content) {
      setError("Please fill in all required fields (Title, Slug, Summary, Content).");
      return;
    }

    setSaving(true);
    setError(null);

    const payload = {
      title,
      slug,
      summary,
      content,
      coverImage: coverImage || null,
      tags,
      status,
      publishedAt: publishedAt || null
    };

    try {
      if (editingId) {
        const res = await updateBlog(editingId, payload);
        if (res.success) {
          loadBlogs();
          router.push("/admin/blogs");
        } else {
          setError(res.error || "Failed to update blog.");
        }
      } else {
        const res = await createBlog(payload);
        if (res.success) {
          loadBlogs();
          router.push("/admin/blogs");
        } else {
          setError(res.error || "Failed to create blog.");
        }
      }
    } catch (err) {
      setError("Failed to save blog post.");
    } finally {
      setSaving(false);
    }
  };

  // ─── AI ASSISTANT TRIGGERS ───
  const triggerAIImprove = async () => {
    if (!content.trim()) {
      alert("Please write some content first so the AI can improve it.");
      return;
    }
    setAiLoading(true);
    setAiOutputInfo(null);
    try {
      const res = await improveText(content);
      if (res.success && res.data) {
        setContent(res.data);
        setAiOutputInfo("✨ Content improved and polished successfully!");
      } else {
        alert(res.error || "AI failed to improve text.");
      }
    } catch (e) {
      alert("AI failed to process request.");
    } finally {
      setAiLoading(false);
    }
  };

  const triggerAIContinue = async () => {
    if (!content.trim()) {
      alert("Please write at least one paragraph so the AI has context to continue.");
      return;
    }
    setAiLoading(true);
    setAiOutputInfo(null);
    try {
      const res = await continueWriting(content);
      if (res.success && res.data) {
        setContent(content + "\n\n" + res.data);
        setAiOutputInfo("✨ Logically expanded with a new paragraph!");
      } else {
        alert(res.error || "AI failed to expand text.");
      }
    } catch (e) {
      alert("AI failed to process request.");
    } finally {
      setAiLoading(false);
    }
  };

  const triggerAISummarySlug = async () => {
    if (!title.trim()) {
      alert("Please enter a Title first so the AI can build a summary and slug.");
      return;
    }
    setAiLoading(true);
    setAiOutputInfo(null);
    try {
      const res = await generateSummaryAndSlug(title, content);
      if (res.success) {
        if (res.summary) setSummary(res.summary);
        if (res.slug) setSlug(res.slug);
        setAiOutputInfo("✨ Automatically generated summary & SEO-friendly URL slug!");
      } else {
        alert(res.error || "AI failed to generate SEO metadata.");
      }
    } catch (e) {
      alert("AI failed to process request.");
    } finally {
      setAiLoading(false);
    }
  };

  const triggerAIDraft = async () => {
    if (!aiPrompt.trim()) {
      alert("Please enter a topic prompt first (e.g. 'Next.js 16 Server Actions Guide').");
      return;
    }
    setAiLoading(true);
    setAiOutputInfo(null);
    try {
      const res = await generateDraft(aiPrompt);
      if (res.success && res.data) {
        setContent(res.data);
        
        // Try to parse H1 from generated markdown for title
        const h1Match = res.data.match(/^#\s+(.+)$/m);
        if (h1Match && h1Match[1]) {
          setTitle(h1Match[1].trim());
          const cleanSlug = h1Match[1].toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
          setSlug(cleanSlug);
        }
        
        setAiOutputInfo("✨ Structured MDX blog draft generated! Please review and publish.");
      } else {
        alert(res.error || "AI failed to generate outline.");
      }
    } catch (e) {
      alert("AI failed to process request.");
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-5 font-sans animate-fade-in select-none">
      {/* Hidden MDX File Input */}
      <input
        ref={mdxFileInputRef}
        type="file"
        accept=".md,.mdx,text/markdown,text/plain"
        onChange={handleMdxImport}
        className="hidden"
      />

      {/* Overview/Editor Split Screen */}
      {!editingId && !isNew ? (
        // LIST VIEW
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-extrabold text-zinc-400 flex items-center gap-2 tracking-wider uppercase font-mono">
              <BookOpen className="size-4 text-emerald-400" />
              Existing Blog Posts ({blogs.length})
            </h3>
            
            <div className="flex items-center gap-2.5">
              <button
                onClick={() => mdxFileInputRef.current?.click()}
                className="border border-zinc-850 hover:border-zinc-700 bg-zinc-900/60 hover:bg-zinc-900 text-zinc-200 text-xs font-bold rounded-xl py-2 px-3.5 shadow-sm flex items-center gap-1.5 cursor-pointer transition-all duration-200"
              >
                <FileUp className="size-3.5 text-primary" />
                Import .mdx File
              </button>

              <button
                onClick={() => router.push("/admin/blogs?action=new")}
                className="bg-zinc-50 hover:bg-zinc-200 text-zinc-950 text-xs font-bold rounded-xl py-2 px-3.5 shadow flex items-center gap-1.5 cursor-pointer transition-all duration-200"
              >
                <PlusCircle className="size-3.5" />
                Write New Blog
              </button>
            </div>
          </div>

          {loading ? (
            <div className="h-64 border border-zinc-900 rounded-2xl bg-zinc-900/10 flex items-center justify-center">
              <Loader2 className="size-6 animate-spin text-zinc-650" />
            </div>
          ) : blogs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {blogs.map((blog) => (
                <div 
                  key={blog.id} 
                  className="bg-zinc-900/30 backdrop-blur-xl border border-zinc-900 rounded-2xl p-4.5 flex flex-col justify-between gap-4 transition-all duration-300 hover:border-zinc-800 shadow-sm"
                >
                  <div className="space-y-3 min-w-0">
                    <div className="aspect-video w-full rounded-xl bg-zinc-950/60 border border-zinc-900/60 overflow-hidden relative shadow-inner">
                      {blog.coverImage ? (
                        <img
                          src={blog.coverImage}
                          alt={blog.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-zinc-600 gap-1 bg-zinc-950/40">
                          <BookOpen className="size-6" />
                          <span className="text-[9px] font-medium font-mono text-zinc-600">NO COVER IMAGE</span>
                        </div>
                      )}

                      <span className={`absolute top-2.5 right-2.5 text-[8px] font-bold tracking-widest uppercase font-mono px-2 py-0.5 rounded shadow ${
                        blog.status === "Published" ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400" : "bg-zinc-800 text-zinc-400"
                      }`}>
                        {blog.status}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h4 className="text-sm font-bold text-zinc-200 leading-snug truncate">{blog.title}</h4>
                      <p className="text-[10px] text-zinc-500 line-clamp-2 leading-relaxed font-medium">{blog.summary}</p>
                      
                      {blog.publishedAt && (
                        <p className="text-[9px] text-zinc-500 font-mono flex items-center gap-1.5 pt-1">
                          <Calendar className="size-3 text-zinc-600" />
                          {new Date(blog.publishedAt).toLocaleDateString()}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {blog.tags.map((t: string) => (
                        <span key={t} className="text-[8px] font-bold text-zinc-400 bg-zinc-900 border border-zinc-800/40 px-2 py-0.5 rounded-full font-mono">{t}</span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-1.5 border-t border-zinc-900 pt-3">
                    <button
                      onClick={() => router.push(`/admin/blogs?id=${blog.id}`)}
                      className="bg-zinc-900 border border-zinc-800/80 hover:bg-zinc-850 text-zinc-400 hover:text-zinc-100 rounded-lg p-1.5 transition-all duration-200 cursor-pointer shadow-sm"
                      title="Edit Post"
                    >
                      <Edit className="size-3.5 text-zinc-400 hover:text-zinc-200" />
                    </button>
                    <button
                      onClick={() => handleDelete(blog.id)}
                      className="bg-rose-500/5 border border-rose-500/10 hover:bg-rose-500/10 text-rose-400 rounded-lg p-1.5 transition-all duration-200 cursor-pointer shadow-sm"
                      title="Delete Post"
                    >
                      <Trash2 className="size-3.5 text-rose-400" />
                    </button>
                  </div>

                </div>
              ))}
            </div>
          ) : (
            <div className="h-64 border border-dashed border-zinc-900 rounded-2xl bg-zinc-900/10 flex flex-col items-center justify-center text-zinc-500 p-8 text-center shadow-inner">
              <BookOpen className="size-7 text-zinc-700 mb-3" />
              <p className="text-xs font-bold text-zinc-400">No blog posts found</p>
              <p className="text-[10px] text-zinc-500 mt-1 max-w-xs leading-normal">Click on the &quot;Write New Blog&quot; button above and leverage our AI Assistant to generate complete structured outlines.</p>
            </div>
          )}
        </div>
      ) : (
        // EDITOR VIEW (Splitscreen pane with AI assistant)
        <div className="flex flex-col gap-5 h-[calc(100vh-10rem)] relative">
          
          {/* Header toolbar */}
          <div className="bg-zinc-900/30 backdrop-blur-xl border border-zinc-900 rounded-2xl p-3.5 flex items-center justify-between shrink-0 shadow-sm">
            <div className="flex items-center gap-3">
              <button 
                onClick={() => router.push("/admin/blogs")}
                className="p-1.5 hover:bg-zinc-900/60 border border-zinc-900 rounded-xl text-zinc-500 hover:text-zinc-200 transition-all duration-200 cursor-pointer shadow-sm"
              >
                <X className="size-3.5" />
              </button>
              <div>
                <h3 className="text-xs font-extrabold text-zinc-300 uppercase tracking-wider font-mono">{isNew ? "New Blog Post" : "Editing Blog"}</h3>
                <p className="text-[9px] text-zinc-500 font-mono mt-0.5">{title || "untitled-draft.md"}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Preview mode switches */}
              <div className="bg-zinc-950/60 border border-zinc-900 rounded-xl p-0.5 flex items-center">
                <button
                  onClick={() => setPreviewMode("edit")}
                  className={`text-[9px] font-bold px-3 py-1 rounded-lg cursor-pointer transition-all ${previewMode === "edit" ? "bg-zinc-900 border border-zinc-800 text-zinc-50 shadow-sm" : "text-zinc-500 hover:text-zinc-300"}`}
                >
                  Editor
                </button>
                <button
                  onClick={() => setPreviewMode("preview")}
                  className={`text-[9px] font-bold px-3 py-1 rounded-lg cursor-pointer transition-all ${previewMode === "preview" ? "bg-zinc-900 border border-zinc-800 text-zinc-50 shadow-sm" : "text-zinc-500 hover:text-zinc-300"}`}
                >
                  Preview
                </button>
                <button
                  onClick={() => setPreviewMode("split")}
                  className={`text-[9px] font-bold px-3 py-1 rounded-lg cursor-pointer hidden md:block transition-all ${previewMode === "split" ? "bg-zinc-900 border border-zinc-800 text-zinc-50 shadow-sm" : "text-zinc-500 hover:text-zinc-300"}`}
                >
                  Split View
                </button>
              </div>

              <button
                onClick={() => mdxFileInputRef.current?.click()}
                className="border border-zinc-850 hover:border-zinc-700 bg-zinc-900/60 hover:bg-zinc-900 text-zinc-300 hover:text-zinc-100 text-xs font-semibold rounded-xl py-2 px-3 flex items-center gap-1.5 cursor-pointer transition-all"
                title="Upload .mdx or .md file to automatically populate editor and settings"
              >
                <FileUp className="size-3.5 text-primary" />
                Import .mdx
              </button>

              <button
                onClick={handleSubmit}
                disabled={saving}
                className="bg-zinc-50 hover:bg-zinc-200 text-zinc-950 text-xs font-bold rounded-xl py-2 px-3.5 shadow-md flex items-center gap-1.5 cursor-pointer transition-all duration-200 disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 className="size-3.5 animate-spin text-zinc-950" />
                ) : (
                  <Save className="size-3.5" />
                )}
                Save Post
              </button>
            </div>
          </div>

          <div className="flex-1 flex gap-5 min-h-0 min-w-0">
            
            {/* LEFT COLUMN: EDITOR & SETTINGS */}
            <div className={`flex-1 flex flex-col gap-5 min-w-0 ${previewMode === "preview" ? "hidden" : "flex"}`}>
              
              {/* Core fields card */}
              <div className="bg-zinc-900/20 border border-zinc-900 rounded-2xl p-5 space-y-4 shrink-0 shadow-inner">
                
                {error && (
                  <div className="bg-rose-500/10 border border-rose-500/20 text-rose-200 px-4 py-2 rounded-2xl text-xs flex items-center gap-2 animate-shake">
                    <AlertCircle className="size-4 text-rose-400 shrink-0" />
                    <span className="font-semibold">{error}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest block font-mono pl-0.5">Blog Title *</label>
                    <input
                      type="text"
                      placeholder="e.g. Next.js 16 Server Actions Guide"
                      value={title}
                      onChange={e => setTitle(e.target.value)}
                      className="w-full bg-zinc-950/80 border border-zinc-900/80 rounded-xl px-3 py-2.5 text-xs text-zinc-100 placeholder:text-zinc-650 focus:outline-none focus:ring-1 focus:ring-zinc-400 focus:border-zinc-400 font-medium"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest block font-mono pl-0.5">SEO URL Slug *</label>
                    <input
                      type="text"
                      placeholder="nextjs-16-server-actions-guide"
                      value={slug}
                      onChange={e => setSlug(e.target.value)}
                      className="w-full bg-zinc-950/80 border border-zinc-900/80 rounded-xl px-3 py-2.5 text-xs text-zinc-100 placeholder:text-zinc-650 focus:outline-none focus:ring-1 focus:ring-zinc-400 focus:border-zinc-400 font-mono"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest block font-mono pl-0.5">Status</label>
                    <select
                      value={status}
                      onChange={e => setStatus(e.target.value as any)}
                      className="w-full bg-zinc-950/80 border border-zinc-900/80 rounded-xl px-3 py-2 text-xs text-zinc-100 focus:outline-none focus:ring-1 focus:ring-zinc-400 focus:border-zinc-400 font-medium"
                    >
                      <option value="Draft" className="bg-zinc-950 text-zinc-100">Draft</option>
                      <option value="Published" className="bg-zinc-950 text-zinc-100">Published</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest block font-mono pl-0.5">Publish Date</label>
                    <input
                      type="date"
                      value={publishedAt}
                      onChange={e => setPublishedAt(e.target.value)}
                      className="w-full bg-zinc-950/80 border border-zinc-900/80 rounded-xl px-3 py-1.5 text-xs text-zinc-100 focus:outline-none"
                    />
                  </div>

                  {/* Dynamic cover loader */}
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest block font-mono pl-0.5">Cover Image Path</label>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        placeholder="/images/blog_cover.png"
                        value={coverImage}
                        onChange={e => setCoverImage(e.target.value)}
                        className="flex-1 bg-zinc-950/80 border border-zinc-900/80 rounded-xl px-3 py-2 text-xs text-zinc-100 focus:outline-none focus:ring-1 focus:ring-zinc-400 text-slate-300 font-mono"
                      />
                      <label className="bg-zinc-900 border border-zinc-800 hover:bg-zinc-850 text-zinc-400 rounded-xl px-2.5 flex items-center justify-center cursor-pointer transition-colors shrink-0 shadow-sm">
                        {uploading ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <Upload className="size-3.5" />
                        )}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          disabled={uploading}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest block font-mono pl-0.5">Post Summary (SEO) *</label>
                  <textarea
                    placeholder="Provide a 2-sentence summary that developers love..."
                    value={summary}
                    onChange={e => setSummary(e.target.value)}
                    rows={2}
                    className="w-full bg-zinc-950/80 border border-zinc-900/80 rounded-xl px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-650 focus:outline-none focus:ring-1 focus:ring-zinc-400 focus:border-zinc-400 font-medium leading-relaxed resize-none shadow-inner"
                    required
                  />
                </div>

                {/* Tags manager */}
                <div className="space-y-1.5">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="React 19"
                      value={tagInput}
                      onChange={e => setTagInput(e.target.value)}
                      onKeyDown={e => e.key === "Enter" && (e.preventDefault(), handleAddTag())}
                      className="flex-1 bg-zinc-950/80 border border-zinc-900/80 rounded-xl px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-650 focus:outline-none focus:ring-1 focus:ring-zinc-400 focus:border-zinc-400 font-medium"
                    />
                    <button
                      type="button"
                      onClick={handleAddTag}
                      className="bg-zinc-900 border border-zinc-800/80 hover:bg-zinc-850 text-zinc-300 text-[10px] font-bold rounded-xl px-3.5 cursor-pointer transition-colors shadow-sm"
                    >
                      Add Tag
                    </button>
                  </div>
                  
                  {tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {tags.map(t => (
                        <span 
                          key={t} 
                          className="text-[8px] font-bold bg-zinc-900 border border-zinc-800/40 text-zinc-300 px-2 py-0.5 rounded-full inline-flex items-center gap-1.5 font-mono shadow-sm"
                        >
                          {t}
                          <button 
                            type="button" 
                            onClick={() => handleRemoveTag(t)}
                            className="text-rose-400 font-bold ml-0.5 cursor-pointer"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

              </div>

              {/* MDX CONTENT AREA EDITOR */}
              <div className="flex-1 border border-zinc-900 rounded-2xl bg-zinc-900/20 flex flex-col min-h-0 relative overflow-hidden shadow-inner">
                <div className="h-10 px-4 border-b border-zinc-900 bg-zinc-950/10 flex items-center justify-between shrink-0 select-none">
                  <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-1.5 font-mono">
                    <Heading className="size-3.5 text-zinc-400" />
                    MDX / Markdown Editor
                  </span>
                  
                  <div className="flex items-center gap-2">
                    {/* Active dynamic AI helper inline triggers */}
                    <button
                      type="button"
                      onClick={triggerAIImprove}
                      disabled={aiLoading}
                      className="text-[9px] font-bold text-emerald-400 bg-emerald-500/5 border border-emerald-500/10 rounded-lg px-2.5 py-1 inline-flex items-center gap-1 hover:bg-emerald-500/10 cursor-pointer disabled:opacity-50"
                    >
                      {aiLoading ? <Loader2 className="size-3 animate-spin" /> : <Sparkles className="size-3" />}
                      Improve Content
                    </button>
                    <button
                      type="button"
                      onClick={triggerAIContinue}
                      disabled={aiLoading}
                      className="text-[9px] font-bold text-cyan-400 bg-cyan-500/5 border border-cyan-500/10 rounded-lg px-2.5 py-1 inline-flex items-center gap-1 hover:bg-cyan-500/10 cursor-pointer disabled:opacity-50"
                    >
                      {aiLoading ? <Loader2 className="size-3 animate-spin" /> : <Sparkles className="size-3" />}
                      Continue Writing
                    </button>
                    <button
                      type="button"
                      onClick={triggerAISummarySlug}
                      disabled={aiLoading}
                      className="text-[9px] font-bold text-blue-400 bg-blue-500/5 border border-blue-500/10 rounded-lg px-2.5 py-1 inline-flex items-center gap-1 hover:bg-blue-500/10 cursor-pointer disabled:opacity-50 shadow-sm font-mono"
                    >
                      AUTO SEO
                    </button>
                  </div>
                </div>

                <div className="flex-1 min-h-0 relative">
                  <textarea
                    placeholder="Write your markdown blog post in rich MDX syntax here..."
                    value={content}
                    onChange={e => setContent(e.target.value)}
                    className="w-full h-full bg-transparent p-5 focus:outline-none text-zinc-100 font-mono text-[11px] leading-relaxed resize-none overflow-y-auto scrollbar-thin select-text"
                  />
                </div>
              </div>

            </div>

            {/* RIGHT COLUMN: LIVE MDX/MARKDOWN PREVIEW & AI ASSISTANT PANEL */}
            <div className={`w-80 flex flex-col gap-5 min-w-0 shrink-0 ${previewMode === "edit" ? "hidden" : "flex"} ${previewMode === "preview" ? "flex-1" : ""}`}>
              
              {/* AI Gemini writing assistant module */}
              <div className="bg-zinc-900/30 border border-zinc-900 rounded-2xl p-5 space-y-4 shrink-0 shadow-md">
                <h4 className="text-[10px] font-bold text-zinc-400 flex items-center gap-2 border-b border-zinc-900 pb-2.5 uppercase tracking-wider font-mono">
                  <Sparkles className="size-3.5 text-cyan-400 animate-pulse" />
                  Gemini AI Assistant
                </h4>

                {aiOutputInfo && (
                  <div className="bg-cyan-500/5 border border-cyan-500/10 text-cyan-300 px-3.5 py-2.5 rounded-xl text-[10px] font-medium leading-relaxed shadow-sm">
                    {aiOutputInfo}
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest block font-mono pl-0.5">Topic Prompt Outline</label>
                  <div className="relative">
                    <textarea
                      placeholder="e.g. Write a comprehensive guide on Next.js 16 Server Actions with Prisma database..."
                      value={aiPrompt}
                      onChange={e => setAiPrompt(e.target.value)}
                      rows={3}
                      className="w-full bg-zinc-950/85 border border-zinc-900 rounded-xl p-3 text-xs text-zinc-100 focus:outline-none placeholder:text-zinc-650 leading-relaxed font-medium"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={triggerAIDraft}
                  disabled={aiLoading}
                  className="w-full bg-zinc-50 hover:bg-zinc-200 text-zinc-950 text-xs font-bold rounded-xl py-2.5 shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {aiLoading ? (
                    <>
                      <Loader2 className="size-3.5 animate-spin text-zinc-950" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="size-3.5" />
                      Generate structured outline
                    </>
                  )}
                </button>
              </div>

              {/* GORGEOUS CLIENT PREVIEW */}
              <div className="flex-1 border border-zinc-900 rounded-2xl bg-zinc-900/20 flex flex-col min-h-0 overflow-hidden shadow-inner">
                <div className="h-10 px-4 border-b border-zinc-900 bg-zinc-950/10 flex items-center shrink-0 select-none">
                  <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-1.5 font-mono">
                    <Eye className="size-3.5 text-zinc-400" />
                    Live compiled MDX preview
                  </span>
                </div>

                <div className="flex-1 p-6 overflow-y-auto text-zinc-200 select-text prose prose-zinc dark:prose-invert max-w-full text-xs font-sans leading-relaxed scrollbar-thin">
                  {content ? (
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {content}
                    </ReactMarkdown>
                  ) : (
                    <span className="text-zinc-600 italic text-[10px] block text-center py-12 font-mono uppercase tracking-wider">
                      Start writing markdown in the editor...
                    </span>
                  )}
                </div>
              </div>

            </div>

          </div>

        </div>
      )}
    </div>
  );
}
