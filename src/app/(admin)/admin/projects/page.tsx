"use client";

import { useState, useEffect } from "react";
import { 
  getProjects, 
  createProject, 
  updateProject, 
  deleteProject 
} from "@/app/actions/projects";
import { uploadImage } from "@/app/actions/upload";
import { 
  PlusCircle, 
  Trash2, 
  Edit, 
  Loader2, 
  Save, 
  X, 
  FolderGit2, 
  Tag, 
  Github, 
  Globe, 
  Image as ImageIcon,
  CheckSquare,
  Square,
  Upload
} from "lucide-react";

export default function ProjectsAdmin() {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form states
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [longDescription, setLongDescription] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [githubUrl, setGithubUrl] = useState("");
  const [liveUrl, setLiveUrl] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [featured, setFeatured] = useState(false);
  const [order, setOrder] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    setLoading(true);
    try {
      const data = await getProjects();
      setProjects(data);
    } catch (e) {
      console.error("Failed to load projects:", e);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setLongDescription("");
    setTagInput("");
    setTags([]);
    setGithubUrl("");
    setLiveUrl("");
    setImageUrl("");
    setFeatured(false);
    setOrder(0);
    setError(null);
    setEditingId(null);
    setIsModalOpen(false);
  };

  const handleEdit = (proj: any) => {
    setEditingId(proj.id);
    setTitle(proj.title);
    setDescription(proj.description);
    setLongDescription(proj.longDescription || "");
    setTags(proj.tags);
    setTagInput("");
    setGithubUrl(proj.githubUrl || "");
    setLiveUrl(proj.liveUrl || "");
    setImageUrl(proj.imageUrl || "");
    setFeatured(proj.featured);
    setOrder(proj.order);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this project?")) return;
    try {
      const res = await deleteProject(id);
      if (res.success) {
        setProjects(projects.filter(p => p.id !== id));
      } else {
        alert(res.error || "Failed to delete project.");
      }
    } catch (e) {
      alert("Failed to delete project.");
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
        setImageUrl(res.url);
      } else {
        setError(res.error || "Failed to upload image.");
      }
    } catch (err) {
      setError("An unexpected error occurred during image upload.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || tags.length === 0) {
      setError("Please fill in title, description and add at least one tag.");
      return;
    }

    setSaving(true);
    setError(null);

    const payload = {
      title,
      description,
      longDescription: longDescription || null,
      tags,
      githubUrl: githubUrl || null,
      liveUrl: liveUrl || null,
      imageUrl: imageUrl || null,
      featured,
      order: Number(order)
    };

    try {
      if (editingId) {
        const res = await updateProject(editingId, payload);
        if (res.success) {
          loadProjects();
          resetForm();
        } else {
          setError(res.error || "Failed to update project.");
        }
      } else {
        const res = await createProject(payload);
        if (res.success) {
          loadProjects();
          resetForm();
        } else {
          setError(res.error || "Failed to create project.");
        }
      }
    } catch (err) {
      setError("Failed to save project.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 font-sans animate-fade-in select-none max-w-5xl mx-auto">
      
      {/* Projects Header with Add Button */}
      <div className="flex items-center justify-between border-b border-zinc-900 pb-4">
        <h3 className="text-xs font-extrabold text-zinc-400 flex items-center gap-2 tracking-wider uppercase font-mono">
          <FolderGit2 className="size-4 text-zinc-500" />
          Portfolio Projects ({projects.length})
        </h3>
        <button
          onClick={() => {
            resetForm();
            setIsModalOpen(true);
          }}
          className="bg-zinc-50 hover:bg-zinc-200 text-zinc-950 text-xs font-bold rounded-xl py-2 px-3.5 shadow transition-all duration-200 cursor-pointer flex items-center gap-1.5 focus:outline-none"
        >
          <PlusCircle className="size-3.5 text-zinc-950" />
          <span>Add Project</span>
        </button>
      </div>

      {/* Projects List */}
      {loading ? (
        <div className="h-64 border border-zinc-900 rounded-2xl bg-zinc-900/10 flex items-center justify-center">
          <Loader2 className="size-6 animate-spin text-zinc-650" />
        </div>
      ) : projects.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-slide-in">
          {projects.map((proj) => (
            <div 
              key={proj.id} 
              className="bg-zinc-900/30 backdrop-blur-xl border border-zinc-900 rounded-2xl p-4.5 flex flex-col justify-between gap-4 transition-all duration-300 hover:border-zinc-800 shadow-sm"
            >
              <div className="space-y-3 min-w-0">
                <div className="aspect-video w-full rounded-xl bg-zinc-950/60 border border-zinc-900/60 overflow-hidden relative shadow-inner">
                  {proj.imageUrl ? (
                    <img
                      src={proj.imageUrl}
                      alt={proj.title}
                      className="w-full h-full object-contain bg-zinc-950/80"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-zinc-600 gap-1 bg-zinc-950/40">
                      <ImageIcon className="size-6 text-zinc-600" />
                      <span className="text-[9px] font-medium font-mono text-zinc-600">NO COVER IMAGE</span>
                    </div>
                  )}

                  {proj.featured && (
                    <span className="absolute top-2.5 right-2.5 text-[8px] font-bold tracking-widest uppercase font-mono bg-blue-500/10 border border-blue-500/20 text-blue-400 px-2 py-0.5 rounded shadow">
                      Featured
                    </span>
                  )}
                  
                  <span className="absolute bottom-2.5 left-2.5 text-[8px] font-bold font-mono bg-zinc-900 border border-zinc-800/40 text-zinc-400 px-2 py-0.5 rounded uppercase tracking-wider">
                    idx: {proj.order}
                  </span>
                </div>

                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-zinc-200 leading-snug truncate">{proj.title}</h4>
                  <p className="text-[10px] text-zinc-400 line-clamp-2 leading-relaxed font-medium">{proj.description}</p>
                </div>

                <div className="flex flex-wrap gap-1 pt-0.5">
                  {proj.tags.map((t: string) => (
                    <span key={t} className="text-[8px] font-bold text-zinc-455 bg-zinc-900 border border-zinc-800/40 px-2 py-0.5 rounded-full font-mono">{t}</span>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3 border-t border-zinc-900 pt-3">
                <div className="flex items-center gap-2.5 flex-1 min-w-0">
                  {proj.githubUrl && (
                    <a href={proj.githubUrl} target="_blank" rel="noopener noreferrer" className="text-zinc-500 hover:text-zinc-255 transition-colors cursor-pointer" title="GitHub Source">
                      <Github className="size-4" />
                    </a>
                  )}
                  {proj.liveUrl && (
                    <a href={proj.liveUrl} target="_blank" rel="noopener noreferrer" className="text-zinc-500 hover:text-zinc-255 transition-colors cursor-pointer" title="Live Site">
                      <Globe className="size-4" />
                    </a>
                  )}
                </div>

                <div className="flex gap-1.5">
                  <button
                    onClick={() => handleEdit(proj)}
                    className="bg-zinc-900 border border-zinc-800/80 hover:bg-zinc-850 text-zinc-455 text-[10px] font-bold rounded-lg p-2 transition-all duration-200 cursor-pointer shadow-sm"
                    title="Edit Project"
                  >
                    <Edit className="size-3 text-zinc-500" />
                  </button>
                  <button
                    onClick={() => handleDelete(proj.id)}
                    className="bg-rose-500/5 border border-rose-500/10 hover:bg-rose-500/10 text-rose-455 text-[10px] font-bold rounded-lg p-2 transition-all duration-200 cursor-pointer shadow-sm"
                    title="Delete Project"
                  >
                    <Trash2 className="size-3 text-rose-550" />
                  </button>
                </div>
              </div>

            </div>
          ))}
        </div>
      ) : (
        <div className="h-64 border border-dashed border-zinc-900 rounded-2xl bg-zinc-900/10 flex flex-col items-center justify-center text-zinc-500 p-8 text-center shadow-inner">
          <FolderGit2 className="size-7 text-zinc-700 mb-3" />
          <p className="text-xs font-bold text-zinc-400">No portfolio projects found</p>
          <p className="text-[10px] text-zinc-500 mt-1 max-w-xs leading-normal">Click "Add Project" at the top to add your first dynamic portfolio project.</p>
        </div>
      )}

      {/* Modal Dialog for Add/Edit Form */}
      {isModalOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-sm animate-fade-in"
          onClick={resetForm}
        >
          <div 
            className="bg-zinc-900 border border-zinc-850 rounded-2xl p-6 flex flex-col max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl relative scrollbar-thin animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <button 
              onClick={resetForm}
              className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-100 p-1.5 hover:bg-zinc-800/60 rounded-xl transition-colors cursor-pointer focus:outline-none"
            >
              <X className="size-4" />
            </button>

            <h3 className="text-xs font-extrabold text-zinc-400 mb-5 flex items-center gap-2 tracking-wider uppercase font-mono">
              <FolderGit2 className="size-4 text-blue-400" />
              {editingId ? "Edit Project Details" : "Add New Project"}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="bg-rose-500/10 border border-rose-500/20 text-rose-200 px-4 py-2.5 rounded-xl text-xs animate-shake">
                  {error}
                </div>
              )}

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest pl-0.5 font-mono">Project Title *</label>
                <input
                  type="text"
                  placeholder="Orwion CRM"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full bg-zinc-950/80 border border-zinc-900/80 rounded-xl px-3.5 py-2.5 text-xs text-zinc-100 placeholder:text-zinc-650 focus:outline-none focus:ring-1 focus:ring-zinc-400 focus:border-zinc-400 font-medium"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest pl-0.5 font-mono">Short Summary *</label>
                <textarea
                  placeholder="Full-stack SaaS platform for CRM management..."
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  rows={3}
                  className="w-full bg-zinc-950/80 border border-zinc-900/80 rounded-xl px-3.5 py-2.5 text-xs text-zinc-100 placeholder:text-zinc-650 focus:outline-none focus:ring-1 focus:ring-zinc-400 focus:border-zinc-400 font-medium leading-relaxed resize-none shadow-inner"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest pl-0.5 font-mono">Long Description (Optional)</label>
                <textarea
                  placeholder="Orwion CRM features real-time notifications..."
                  value={longDescription}
                  onChange={e => setLongDescription(e.target.value)}
                  rows={5}
                  className="w-full bg-zinc-950/80 border border-zinc-900/80 rounded-xl px-3.5 py-2.5 text-[10px] text-zinc-100 placeholder:text-zinc-650 focus:outline-none focus:ring-1 focus:ring-zinc-400 focus:border-zinc-400 font-mono leading-relaxed resize-none shadow-inner scrollbar-thin"
                />
              </div>

              {/* Tags Manager */}
              <div className="space-y-1.5">
                <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest pl-0.5 font-mono">Technologies / Tags *</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="React"
                    value={tagInput}
                    onChange={e => setTagInput(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && (e.preventDefault(), handleAddTag())}
                    className="flex-1 bg-zinc-950/80 border border-zinc-900/80 rounded-xl px-3.5 py-2 text-xs text-zinc-100 placeholder:text-zinc-650 focus:outline-none focus:ring-1 focus:ring-zinc-400 focus:border-zinc-400 font-medium"
                  />
                  <button
                    type="button"
                    onClick={handleAddTag}
                    className="bg-zinc-900 border border-zinc-800/80 hover:bg-zinc-850 text-zinc-300 text-[10px] font-bold rounded-xl px-3.5 cursor-pointer transition-colors shadow-sm"
                  >
                    Add
                  </button>
                </div>

                {tags.length > 0 ? (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {tags.map(t => (
                      <span 
                        key={t} 
                        className="text-[8px] font-bold bg-zinc-900 border border-zinc-800/40 text-zinc-300 px-2 py-0.5 rounded-full inline-flex items-center gap-1.5 font-mono shadow-sm"
                      >
                        <Tag className="size-2.5 text-zinc-500" />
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
                ) : (
                  <span className="text-[9px] text-zinc-650 italic block pl-0.5 font-mono">NO TAGS ADDED YET</span>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest pl-0.5 font-mono">GitHub Source URL</label>
                <input
                  type="text"
                  placeholder="https://github.com/..."
                  value={githubUrl}
                  onChange={e => setGithubUrl(e.target.value)}
                  className="w-full bg-zinc-950/80 border border-zinc-900/80 rounded-xl px-3.5 py-2.5 text-xs text-zinc-100 placeholder:text-zinc-650 focus:outline-none focus:ring-1 focus:ring-zinc-400 focus:border-zinc-400 font-medium font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest pl-0.5 font-mono">Live Website URL</label>
                <input
                  type="text"
                  placeholder="https://orwion.com"
                  value={liveUrl}
                  onChange={e => setLiveUrl(e.target.value)}
                  className="w-full bg-zinc-950/80 border border-zinc-900/80 rounded-xl px-3.5 py-2.5 text-xs text-zinc-100 placeholder:text-zinc-650 focus:outline-none focus:ring-1 focus:ring-zinc-400 focus:border-zinc-400 font-medium font-mono"
                />
              </div>

              {/* Custom local Image Uploader */}
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest pl-0.5 font-mono">Project Cover Image</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="/uploads/image.png"
                    value={imageUrl}
                    onChange={e => setImageUrl(e.target.value)}
                    className="flex-1 bg-zinc-950/80 border border-zinc-900/80 rounded-xl px-3.5 py-2 text-xs text-zinc-100 placeholder:text-slate-350 focus:outline-none focus:ring-1 focus:ring-zinc-400 text-slate-350 font-mono"
                  />
                  
                  <label className="bg-zinc-900 border border-zinc-800 hover:bg-zinc-850 text-zinc-400 rounded-xl px-2.5 flex items-center justify-center cursor-pointer transition-colors shrink-0 shadow-sm">
                    {uploading ? (
                      <Loader2 className="size-3.5 animate-spin text-zinc-500" />
                    ) : (
                      <Upload className="size-3.5 text-zinc-500" />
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

              {/* Featured and Order */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setFeatured(!featured)}
                  className="flex items-center gap-2 text-zinc-350 text-xs font-semibold cursor-pointer text-left focus:outline-none pl-0.5"
                >
                  {featured ? (
                    <CheckSquare className="size-4 text-blue-400" />
                  ) : (
                    <Square className="size-4 text-zinc-800" />
                  )}
                  <span className="text-[10px] uppercase font-bold tracking-wider font-mono text-zinc-400">Featured</span>
                </button>

                <div className="space-y-1">
                  <input
                    type="number"
                    placeholder="Order"
                    value={order}
                    onChange={e => setOrder(Number(e.target.value))}
                    className="w-full bg-zinc-950/80 border border-zinc-900/80 rounded-xl px-3 py-2 text-xs text-zinc-100 focus:outline-none focus:ring-1 focus:ring-zinc-400 focus:border-zinc-400 font-medium text-center font-mono"
                  />
                </div>
              </div>

              <div className="flex gap-2.5 pt-2.5">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 bg-zinc-50 hover:bg-zinc-200 text-zinc-950 text-xs font-bold rounded-xl py-2.5 px-4 shadow transition-all duration-200 cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  {saving ? (
                    <Loader2 className="size-3.5 animate-spin text-zinc-950" />
                  ) : (
                    <Save className="size-3.5 text-zinc-950" />
                  )}
                  {editingId ? "Update Details" : "Save Project"}
                </button>

                <button
                  type="button"
                  onClick={resetForm}
                  className="bg-zinc-900 border border-zinc-800 hover:bg-zinc-850 text-zinc-300 text-xs font-bold rounded-xl py-2.5 px-4 transition-all duration-200 cursor-pointer flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <X className="size-3.5" />
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
