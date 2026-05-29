"use client";

import { useState, useEffect } from "react";
import { 
  getExperiences, 
  createExperience, 
  updateExperience, 
  deleteExperience 
} from "@/app/actions/experiences";
import { PlusCircle, Trash2, Edit, Loader2, Save, X, Briefcase, Calendar, MapPin, Building } from "lucide-react";

export default function ExperiencesAdmin() {
  const [experiences, setExperiences] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form states
  const [role, setRole] = useState("");
  const [company, setCompany] = useState("");
  const [location, setLocation] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("Present");
  const [description, setDescription] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [order, setOrder] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    loadExperiences();
  }, []);

  const loadExperiences = async () => {
    setLoading(true);
    try {
      const data = await getExperiences();
      setExperiences(data);
    } catch (e) {
      console.error("Failed to load experiences:", e);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setRole("");
    setCompany("");
    setLocation("");
    setStartDate("");
    setEndDate("Present");
    setDescription("");
    setLogoUrl("");
    setOrder(0);
    setError(null);
    setEditingId(null);
    setIsModalOpen(false);
  };

  const handleEdit = (exp: any) => {
    setEditingId(exp.id);
    setRole(exp.role);
    setCompany(exp.company);
    setLocation(exp.location);
    setStartDate(exp.startDate);
    setEndDate(exp.endDate);
    setDescription(exp.description);
    setLogoUrl(exp.logoUrl || "");
    setOrder(exp.order);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this experience?")) return;
    try {
      const res = await deleteExperience(id);
      if (res.success) {
        setExperiences(experiences.filter(e => e.id !== id));
      } else {
        alert(res.error || "Failed to delete experience.");
      }
    } catch (e) {
      alert("Failed to delete experience.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!role || !company || !location || !startDate || !description) {
      setError("Please fill in all required fields.");
      return;
    }

    setSaving(true);
    setError(null);

    const payload = {
      role,
      company,
      location,
      startDate,
      endDate,
      description,
      logoUrl: logoUrl || null,
      order: Number(order)
    };

    try {
      if (editingId) {
        const res = await updateExperience(editingId, payload);
        if (res.success) {
          loadExperiences();
          resetForm();
        } else {
          setError(res.error || "Failed to update experience.");
        }
      } else {
        const res = await createExperience(payload);
        if (res.success) {
          loadExperiences();
          resetForm();
        } else {
          setError(res.error || "Failed to create experience.");
        }
      }
    } catch (err) {
      setError("Failed to save experience.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 font-sans animate-fade-in select-none max-w-5xl mx-auto">
      
      {/* Experiences Header with Add Button */}
      <div className="flex items-center justify-between border-b border-zinc-900 pb-4">
        <h3 className="text-xs font-extrabold text-zinc-400 flex items-center gap-2 tracking-wider uppercase font-mono">
          <Building className="size-4 text-zinc-500" />
          Work Experiences ({experiences.length})
        </h3>
        <button
          onClick={() => {
            resetForm();
            setIsModalOpen(true);
          }}
          className="bg-zinc-50 hover:bg-zinc-200 text-zinc-950 text-xs font-bold rounded-xl py-2 px-3.5 shadow transition-all duration-200 cursor-pointer flex items-center gap-1.5 focus:outline-none"
        >
          <PlusCircle className="size-3.5 text-zinc-950" />
          <span>Add Experience</span>
        </button>
      </div>

      {/* Experiences List */}
      {loading ? (
        <div className="h-64 border border-zinc-900 rounded-2xl bg-zinc-900/10 flex items-center justify-center">
          <Loader2 className="size-6 animate-spin text-zinc-650" />
        </div>
      ) : experiences.length > 0 ? (
        <div className="space-y-3.5">
          {experiences.map((exp) => (
            <div 
              key={exp.id} 
              className="bg-zinc-900/30 backdrop-blur-xl border border-zinc-900 rounded-2xl p-5 transition-all duration-300 hover:border-zinc-800 flex flex-col sm:flex-row sm:items-start justify-between gap-5 shadow-sm"
            >
              <div className="space-y-3 flex-1 min-w-0">
                <div className="flex items-start gap-4">
                  {exp.logoUrl ? (
                    <img
                      src={exp.logoUrl}
                      alt={exp.company}
                      className="size-11 bg-white rounded-xl border border-zinc-800/40 p-1 flex-none object-contain shadow-sm"
                    />
                  ) : (
                    <div className="size-11 rounded-xl bg-zinc-950/80 border border-zinc-900 flex items-center justify-center flex-none shadow-inner">
                      <Briefcase className="size-4.5 text-zinc-500" />
                    </div>
                  )}
                  <div className="min-w-0 space-y-0.5">
                    <h4 className="text-sm font-bold text-zinc-200 leading-tight">{exp.role}</h4>
                    <p className="text-xs text-zinc-400 font-semibold">{exp.company}</p>
                    
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1.5 text-[10px] text-zinc-500 font-medium">
                      <span className="flex items-center gap-1 font-mono uppercase tracking-wider text-[9px]">
                        <Calendar className="size-3 text-zinc-600" />
                        {exp.startDate} - {exp.endDate}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="size-3 text-zinc-600" />
                        {exp.location}
                      </span>
                      <span className="text-[8px] font-bold font-mono bg-zinc-900 border border-zinc-800/40 px-2 py-0.5 rounded text-zinc-400 uppercase tracking-widest">
                        idx: {exp.order}
                      </span>
                    </div>
                  </div>
                </div>

                <p className="text-[10px] text-zinc-400 font-mono whitespace-pre-line leading-relaxed pl-15 select-text">
                  {exp.description}
                </p>
              </div>

              <div className="flex sm:flex-col gap-1.5 shrink-0 self-end sm:self-start">
                <button
                  onClick={() => handleEdit(exp)}
                  className="flex-1 sm:flex-none bg-zinc-900 border border-zinc-800/80 hover:bg-zinc-850 text-zinc-450 text-[10px] font-bold rounded-lg p-2 transition-all duration-200 cursor-pointer flex items-center justify-center gap-1.5 focus:outline-none shadow-sm"
                >
                  <Edit className="size-3 text-zinc-500" />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => handleDelete(exp.id)}
                  className="flex-1 sm:flex-none bg-rose-500/5 border border-rose-500/10 hover:bg-rose-500/10 text-rose-450 text-[10px] font-bold rounded-lg p-2 transition-all duration-200 cursor-pointer flex items-center justify-center gap-1.5 focus:outline-none shadow-sm"
                >
                  <Trash2 className="size-3 text-rose-550 animate-pulse" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="h-64 border border-dashed border-zinc-900 rounded-2xl bg-zinc-900/10 flex flex-col items-center justify-center text-zinc-500 p-8 text-center shadow-inner">
          <Briefcase className="size-7 text-zinc-700 mb-3" />
          <p className="text-xs font-bold text-zinc-400">No work experiences found</p>
          <p className="text-[10px] text-zinc-500 mt-1 max-w-xs leading-normal">Click "Add Experience" at the top to add your first work history record.</p>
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
              <Briefcase className="size-4 text-rose-400" />
              {editingId ? "Edit Experience Details" : "Add New Experience"}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="bg-rose-500/10 border border-rose-500/20 text-rose-200 px-4 py-2.5 rounded-xl text-xs animate-shake">
                  {error}
                </div>
              )}

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest pl-0.5 font-mono">Role / Job Title *</label>
                <input
                  type="text"
                  placeholder="Full-Stack Developer"
                  value={role}
                  onChange={e => setRole(e.target.value)}
                  className="w-full bg-zinc-950/80 border border-zinc-900/80 rounded-xl px-3.5 py-2.5 text-xs text-zinc-100 placeholder:text-zinc-650 focus:outline-none focus:ring-1 focus:ring-zinc-400 focus:border-zinc-400 font-medium"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest pl-0.5 font-mono">Company Name *</label>
                <input
                  type="text"
                  placeholder="Summerhomes"
                  value={company}
                  onChange={e => setCompany(e.target.value)}
                  className="w-full bg-zinc-950/80 border border-zinc-900/80 rounded-xl px-3.5 py-2.5 text-xs text-zinc-100 placeholder:text-zinc-650 focus:outline-none focus:ring-1 focus:ring-zinc-400 focus:border-zinc-400 font-medium"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest pl-0.5 font-mono">Location *</label>
                <input
                  type="text"
                  placeholder="Alanya, Turkey"
                  value={location}
                  onChange={e => setLocation(e.target.value)}
                  className="w-full bg-zinc-950/80 border border-zinc-900/80 rounded-xl px-3.5 py-2.5 text-xs text-zinc-100 placeholder:text-zinc-650 focus:outline-none focus:ring-1 focus:ring-zinc-400 focus:border-zinc-400 font-medium"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest pl-0.5 font-mono">Start Date *</label>
                  <input
                    type="text"
                    placeholder="August 2025"
                    value={startDate}
                    onChange={e => setStartDate(e.target.value)}
                    className="w-full bg-zinc-950/80 border border-zinc-900/80 rounded-xl px-3 py-2.5 text-xs text-zinc-100 placeholder:text-zinc-650 focus:outline-none focus:ring-1 focus:ring-zinc-400 focus:border-zinc-400 font-medium"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest pl-0.5 font-mono">End Date</label>
                  <input
                    type="text"
                    placeholder="Present"
                    value={endDate}
                    onChange={e => setEndDate(e.target.value)}
                    className="w-full bg-zinc-950/80 border border-zinc-900/80 rounded-xl px-3 py-2.5 text-xs text-zinc-100 placeholder:text-zinc-650 focus:outline-none focus:ring-1 focus:ring-zinc-400 focus:border-zinc-400 font-medium"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest pl-0.5 font-mono">Logo URL (Optional)</label>
                <input
                  type="text"
                  placeholder="/images/company_logo.png"
                  value={logoUrl}
                  onChange={e => setLogoUrl(e.target.value)}
                  className="w-full bg-zinc-950/80 border border-zinc-900/80 rounded-xl px-3.5 py-2.5 text-xs text-zinc-100 placeholder:text-zinc-650 focus:outline-none focus:ring-1 focus:ring-zinc-400 text-slate-300 font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest pl-0.5 font-mono">Display Order</label>
                <input
                  type="number"
                  value={order}
                  onChange={e => setOrder(Number(e.target.value))}
                  className="w-full bg-zinc-950/80 border border-zinc-900/80 rounded-xl px-3.5 py-2.5 text-xs text-zinc-100 focus:outline-none focus:ring-1 focus:ring-zinc-400 focus:border-zinc-400 font-medium"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest pl-0.5 font-mono">Job Description *</label>
                <textarea
                  placeholder="Managed Next.js platform..."
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  rows={5}
                  className="w-full bg-zinc-950/80 border border-zinc-900/80 rounded-xl px-3.5 py-2.5 text-xs text-zinc-100 placeholder:text-zinc-650 focus:outline-none focus:ring-1 focus:ring-zinc-400 focus:border-zinc-400 font-mono text-[10px] leading-relaxed resize-none shadow-inner"
                  required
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
                  {editingId ? "Update Details" : "Save Experience"}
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
