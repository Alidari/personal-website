"use client";

import { useState, useEffect } from "react";
import { 
  getSkills, 
  createSkill, 
  updateSkill, 
  deleteSkill 
} from "@/app/actions/skills";
import { IconMapper, getIconColor } from "@/components/icon-mapper";
import { PlusCircle, Trash2, Edit, Loader2, Save, X, Wrench, Tag, LayoutGrid, Terminal } from "lucide-react";

export default function SkillsAdmin() {
  const [skills, setSkills] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form states
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Frontend");
  const [level, setLevel] = useState("");
  const [icon, setIcon] = useState("");
  const [order, setOrder] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const categories = ["Languages", "Frameworks", "AI & Machine Learning", "DevOps & Tools", "Others"];

  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    loadSkills();
  }, []);

  const loadSkills = async () => {
    setLoading(true);
    try {
      const data = await getSkills();
      setSkills(data);
    } catch (e) {
      console.error("Failed to load skills:", e);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setName("");
    setCategory("Frontend");
    setLevel("");
    setIcon("");
    setOrder(0);
    setError(null);
    setEditingId(null);
    setIsModalOpen(false);
  };

  const handleEdit = (skill: any) => {
    setEditingId(skill.id);
    setName(skill.name);
    setCategory(skill.category);
    setLevel(skill.level || "");
    setIcon(skill.icon);
    setOrder(skill.order);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this skill?")) return;
    try {
      const res = await deleteSkill(id);
      if (res.success) {
        setSkills(skills.filter(s => s.id !== id));
      } else {
        alert(res.error || "Failed to delete skill.");
      }
    } catch (e) {
      alert("Failed to delete skill.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !category || !icon) {
      setError("Please fill in name, category and enter an icon name.");
      return;
    }

    setSaving(true);
    setError(null);

    const payload = {
      name,
      category,
      level: level || null,
      icon,
      order: Number(order)
    };

    try {
      if (editingId) {
        const res = await updateSkill(editingId, payload);
        if (res.success) {
          loadSkills();
          resetForm();
        } else {
          setError(res.error || "Failed to update skill.");
        }
      } else {
        const res = await createSkill(payload);
        if (res.success) {
          loadSkills();
          resetForm();
        } else {
          setError(res.error || "Failed to create skill.");
        }
      }
    } catch (err) {
      setError("Failed to save skill.");
    } finally {
      setSaving(false);
    }
  };

  // Helper to group skills by category
  const getSkillsByCategory = (catName: string) => {
    return skills.filter(s => s.category === catName);
  };

  return (
    <div className="space-y-6 font-sans animate-fade-in select-none max-w-5xl mx-auto">
      
      {/* Skills Header with Add Button */}
      <div className="flex items-center justify-between border-b border-zinc-900 pb-4">
        <h3 className="text-xs font-extrabold text-zinc-400 flex items-center gap-2 tracking-wider uppercase font-mono">
          <LayoutGrid className="size-4 text-zinc-500" />
          Technical Skills Catalog ({skills.length})
        </h3>
        <button
          onClick={() => {
            resetForm();
            setIsModalOpen(true);
          }}
          className="bg-zinc-50 hover:bg-zinc-200 text-zinc-950 text-xs font-bold rounded-xl py-2 px-3.5 shadow transition-all duration-200 cursor-pointer flex items-center gap-1.5 focus:outline-none"
        >
          <PlusCircle className="size-3.5 text-zinc-950" />
          <span>Add Skill</span>
        </button>
      </div>

      {/* Skills Categories list */}
      {loading ? (
        <div className="h-64 border border-zinc-900 rounded-2xl bg-zinc-900/10 flex items-center justify-center">
          <Loader2 className="size-6 animate-spin text-zinc-650" />
        </div>
      ) : skills.length > 0 ? (
        <div className="space-y-4">
          {categories.map((cat) => {
            const catSkills = getSkillsByCategory(cat);
            if (catSkills.length === 0) return null;
            return (
              <div key={cat} className="bg-zinc-900/20 border border-zinc-900 rounded-2xl p-5 shadow-inner">
                <h4 className="text-[10px] font-bold text-zinc-400 border-b border-zinc-900 pb-2 mb-3.5 flex items-center gap-1.5 uppercase tracking-widest font-mono">
                  <Tag className="size-3 text-rose-400" />
                  {cat} ({catSkills.length})
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                  {catSkills.map((skill) => (
                    <div 
                      key={skill.id} 
                      className="bg-zinc-900/40 backdrop-blur-xl border border-zinc-900 rounded-xl p-3 flex items-center justify-between gap-3 group/item hover:border-zinc-800 transition-all duration-200"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="size-8 rounded-lg bg-zinc-950/80 border border-zinc-900 flex items-center justify-center shrink-0 shadow-inner">
                          <IconMapper name={skill.icon} className="size-4.5" color={getIconColor(skill.icon)} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-zinc-200 truncate leading-tight">{skill.name}</p>
                          {skill.level ? (
                            <p className="text-[9px] text-zinc-500 font-mono tracking-wide truncate mt-0.5 leading-none">{skill.level}</p>
                          ) : (
                            <p className="text-[8px] text-zinc-600 font-mono tracking-wide truncate mt-0.5 leading-none">ORDER: {skill.order}</p>
                          )}
                        </div>
                      </div>
                      
                      <div className="opacity-0 group-hover/item:opacity-100 flex gap-1 shrink-0 transition-opacity duration-200">
                        <button
                          onClick={() => handleEdit(skill)}
                          className="p-1 hover:bg-zinc-800/80 text-zinc-400 hover:text-zinc-250 rounded cursor-pointer transition-colors"
                          title="Edit"
                        >
                          <Edit className="size-3" />
                        </button>
                        <button
                          onClick={() => handleDelete(skill.id)}
                          className="p-1 hover:bg-rose-500/10 text-rose-455 rounded cursor-pointer transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="size-3 animate-pulse" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="h-64 border border-dashed border-zinc-900 rounded-2xl bg-zinc-900/10 flex flex-col items-center justify-center text-zinc-500 p-8 text-center shadow-inner">
          <Wrench className="size-7 text-zinc-700 mb-3" />
          <p className="text-xs font-bold text-zinc-400">No skills found</p>
          <p className="text-[10px] text-zinc-500 mt-1 max-w-xs leading-normal">Click "Add Skill" at the top to add your first technical skill asset.</p>
        </div>
      )}

      {/* Modal Dialog for Add/Edit Form */}
      {isModalOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-sm animate-fade-in"
          onClick={resetForm}
        >
          <div 
            className="bg-zinc-900 border border-zinc-855 rounded-2xl p-6 flex flex-col max-w-md w-full max-h-[90vh] overflow-y-auto shadow-2xl relative scrollbar-thin animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <button 
              onClick={resetForm}
              className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-100 p-1.5 hover:bg-zinc-800/60 rounded-xl transition-colors cursor-pointer focus:outline-none"
            >
              <X className="size-4" />
            </button>

            <h3 className="text-xs font-extrabold text-zinc-400 mb-5 flex items-center gap-2 tracking-wider uppercase font-mono">
              <Wrench className="size-4 text-rose-400" />
              {editingId ? "Edit Skill Details" : "Add New Skill"}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="bg-rose-500/10 border border-rose-500/20 text-rose-200 px-4 py-2.5 rounded-xl text-xs animate-shake">
                  {error}
                </div>
              )}

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest pl-0.5 font-mono">Skill Name *</label>
                <input
                  type="text"
                  placeholder="React"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full bg-zinc-950/80 border border-zinc-900/80 rounded-xl px-3.5 py-2.5 text-xs text-zinc-100 placeholder:text-zinc-650 focus:outline-none focus:ring-1 focus:ring-zinc-400 focus:border-zinc-400 font-medium"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest pl-0.5 font-mono">Category *</label>
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  className="w-full bg-zinc-950/80 border border-zinc-900/80 rounded-xl px-3.5 py-2.5 text-xs text-zinc-100 focus:outline-none focus:ring-1 focus:ring-zinc-400 focus:border-zinc-400 font-medium"
                >
                  {categories.map(c => (
                    <option key={c} value={c} className="bg-zinc-950 text-zinc-200">{c}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest pl-0.5 font-mono">Icon Identifier *</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="SiReact"
                    value={icon}
                    onChange={e => setIcon(e.target.value)}
                    className="flex-1 bg-zinc-950/80 border border-zinc-900/80 rounded-xl px-3.5 py-2.5 text-xs text-zinc-100 placeholder:text-zinc-650 focus:outline-none focus:ring-1 focus:ring-zinc-400 focus:border-zinc-400 font-mono"
                    required
                  />
                  {icon && (
                    <div className="size-9 rounded-xl bg-zinc-950/80 border border-zinc-900/80 flex items-center justify-center shrink-0 shadow-inner">
                      <IconMapper name={icon} className="size-4" color={getIconColor(icon)} />
                    </div>
                  )}
                </div>
                <span className="text-[9px] text-zinc-550 pl-0.5 block leading-normal mt-1 font-mono">
                  SimpleIcon name like <span className="font-mono text-zinc-400">SiPython</span>, <span className="font-mono text-zinc-400">SiReact</span>.
                </span>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest pl-0.5 font-mono">Skill Level (Optional)</label>
                <input
                  type="text"
                  placeholder="Advanced"
                  value={level}
                  onChange={e => setLevel(e.target.value)}
                  className="w-full bg-zinc-950/80 border border-zinc-900/80 rounded-xl px-3.5 py-2.5 text-xs text-zinc-100 placeholder:text-zinc-650 focus:outline-none focus:ring-1 focus:ring-zinc-400 focus:border-zinc-400 font-medium"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest pl-0.5 font-mono">Display Order</label>
                <input
                  type="number"
                  value={order}
                  onChange={e => setOrder(Number(e.target.value))}
                  className="w-full bg-zinc-950/80 border border-zinc-900/80 rounded-xl px-3.5 py-2.5 text-xs text-zinc-100 focus:outline-none focus:ring-1 focus:ring-zinc-400 focus:border-zinc-400 font-medium font-mono"
                />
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
                  {editingId ? "Update Details" : "Save Skill"}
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
