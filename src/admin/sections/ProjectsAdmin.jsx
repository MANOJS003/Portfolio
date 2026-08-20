import React, { useState, useEffect, useRef } from 'react';
import { getProjects, setProjects } from '../../utils/firestoreService';
import { uploadFile, buildStoragePath, deleteFileByUrl } from '../../utils/storageService';
import { Plus, Trash2, Save, Upload, Loader2, ChevronDown, ChevronUp, X, FolderGit2, Pencil } from 'lucide-react';
import Swal from 'sweetalert2';
import { DndContext, closestCenter, PointerSensor, TouchSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable';
import SortableItem from '../components/SortableItem';

const emptyProject = () => ({
  id: String(Date.now()),
  Title: '',
  Description: '',
  Img: '',
  Link: '',
  LiveDemo: '',
  TechStack: [],
  Features: [],
});

function AddProjectModal({ onClose, onAdd }) {
  const [form, setForm] = useState(emptyProject());
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [tagInput, setTagInput] = useState({ TechStack: '', Features: '' });
  const titleRef = useRef(null);
  useEffect(() => { titleRef.current?.focus(); }, []);

  const set = (field, value) => setForm((p) => ({ ...p, [field]: value }));

  const addTag = (field) => {
    const val = tagInput[field].trim();
    if (!val) return;
    set(field, [...form[field], val]);
    setTagInput((p) => ({ ...p, [field]: '' }));
  };
  const removeTag = (field, i) => set(field, form[field].filter((_, j) => j !== i));

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadFile(file, buildStoragePath('projects', file.name));
      set('Img', url);
    } catch (err) { alert('Upload failed: ' + err.message); }
    finally { setUploading(false); }
  };

  const handleSave = async () => {
    if (!form.Title.trim()) { titleRef.current?.focus(); return; }
    setSaving(true);
    await onAdd({ ...form, id: String(Date.now()) });
    setSaving(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-lg bg-[#0f0f1a] border border-white/10 rounded-2xl shadow-2xl flex flex-col max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-white/10 flex-shrink-0">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-gradient-to-r from-[#6366f1] to-[#a855f7]"><FolderGit2 className="w-4 h-4 text-white" /></div>
            <h3 className="text-white font-bold text-lg">Add New Project</h3>
          </div>
          <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition"><X className="w-5 h-5" /></button>
        </div>
        {/* Body */}
        <div className="overflow-y-auto p-6 space-y-4 flex-1">
          <MField label="Title" value={form.Title} onChange={(v) => set('Title', v)} ref={titleRef} required />
          <MField label="Description" value={form.Description} onChange={(v) => set('Description', v)} textarea />
          {/* Image */}
          <div>
            <label className="block text-xs text-gray-500 mb-1">Project Image</label>
            <div className="flex flex-wrap items-center gap-3">
              {form.Img && <img src={form.Img} alt="" className="w-16 h-12 object-cover rounded-lg border border-white/10" />}
              <div className="flex flex-col gap-1.5 flex-1 min-w-0">
                <label className="flex items-center gap-1.5 cursor-pointer px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-gray-300 hover:bg-white/10 w-fit">
                  {uploading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Upload className="w-3 h-3" />}Upload Image
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={uploading} />
                </label>
                <input value={form.Img} onChange={(e) => set('Img', e.target.value)} placeholder="Or paste image URL"
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-white text-xs focus:outline-none focus:border-[#6366f1] transition" />
              </div>
            </div>
          </div>
          <MField label="GitHub Link" value={form.Link} onChange={(v) => set('Link', v)} />
          <MField label="Live Demo URL (optional)" value={form.LiveDemo} onChange={(v) => set('LiveDemo', v)} />
          {/* Tags */}
          {['TechStack', 'Features'].map((field) => (
            <div key={field}>
              <label className="block text-xs text-gray-500 mb-1">{field === 'TechStack' ? 'Tech Stack' : 'Features'}</label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {form[field].map((item, i) => (
                  <span key={i} className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#6366f1]/20 text-[#a5b4fc] text-xs">
                    {item}<button onClick={() => removeTag(field, i)} className="text-red-400 hover:text-red-300">&times;</button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input value={tagInput[field]} onChange={(e) => setTagInput((p) => ({ ...p, [field]: e.target.value }))}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag(field))}
                  placeholder={`Add and press Enter`}
                  className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-white text-xs focus:outline-none focus:border-[#6366f1] transition" />
                <button onClick={() => addTag(field)} className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-gray-300 text-xs hover:bg-white/10"><Plus className="w-3 h-3" /></button>
              </div>
            </div>
          ))}
        </div>
        {/* Footer */}
        <div className="flex gap-3 px-6 py-4 border-t border-white/10 flex-shrink-0">
          <button onClick={onClose} className="flex-1 px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm text-gray-300 hover:bg-white/10 transition">Cancel</button>
          <button onClick={handleSave} disabled={saving || !form.Title.trim()}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-r from-[#6366f1] to-[#a855f7] text-white text-sm font-medium hover:opacity-90 transition disabled:opacity-50">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}Add Project
          </button>
        </div>
      </div>
    </div>
  );
}

const MField = React.forwardRef(function MField({ label, value, onChange, textarea, required }, ref) {
  return (
    <div>
      <label className="block text-xs text-gray-500 mb-1">{label}{required && <span className="text-red-400 ml-1">*</span>}</label>
      {textarea ? (
        <textarea ref={ref} value={value} onChange={(e) => onChange(e.target.value)} rows={3}
          className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#6366f1] transition resize-none" />
      ) : (
        <input ref={ref} value={value} onChange={(e) => onChange(e.target.value)}
          className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#6366f1] transition" />
      )}
    </div>
  );
});

function TagInput({ label, items, onChange }) {
  const [input, setInput] = useState('');
  const add = () => {
    if (input.trim()) { onChange([...items, input.trim()]); setInput(''); }
  };
  return (
    <div>
      <label className="block text-xs text-gray-500 mb-1">{label}</label>
      <div className="flex flex-wrap gap-1.5 mb-2">
        {items.map((item, i) => (
          <span key={i} className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#6366f1]/20 text-[#a5b4fc] text-xs">
            {item}
            <button onClick={() => onChange(items.filter((_, j) => j !== i))} className="text-red-400 hover:text-red-300">×</button>
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), add())}
          placeholder={`Add ${label.toLowerCase()} and press Enter`}
          className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-white text-xs focus:outline-none focus:border-[#6366f1] transition" />
        <button onClick={add} className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-gray-300 text-xs hover:bg-white/10"><Plus className="w-3 h-3" /></button>
      </div>
    </div>
  );
}

function EditProjectModal({ project, onClose, onSave }) {
  const [form, setForm] = useState({ ...project });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const set = (field, value) => setForm((p) => ({ ...p, [field]: value }));

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadFile(file, buildStoragePath('projects', file.name));
      set('Img', url);
    } catch (err) { alert('Upload failed: ' + err.message); }
    finally { setUploading(false); }
  };

  const handleSave = async () => {
    if (!form.Title.trim()) return;
    setSaving(true);
    await onSave(form);
    setSaving(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-lg bg-[#0f0f1a] border border-white/10 rounded-2xl shadow-2xl flex flex-col max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-white/10 flex-shrink-0">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-gradient-to-r from-[#6366f1] to-[#a855f7]"><Pencil className="w-4 h-4 text-white" /></div>
            <h3 className="text-white font-bold text-lg">Edit Project</h3>
          </div>
          <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition"><X className="w-5 h-5" /></button>
        </div>
        <div className="overflow-y-auto p-6 space-y-4 flex-1">
          <MField label="Title" value={form.Title} onChange={(v) => set('Title', v)} required />
          <MField label="Description" value={form.Description} onChange={(v) => set('Description', v)} textarea />
          <div>
            <label className="block text-xs text-gray-500 mb-1">Project Image</label>
            <div className="flex flex-wrap items-center gap-3">
              {form.Img && <img src={form.Img} alt="" className="w-16 h-12 object-cover rounded-lg border border-white/10" />}
              <div className="flex flex-col gap-1.5 flex-1 min-w-0">
                <label className="flex items-center gap-1.5 cursor-pointer px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-gray-300 hover:bg-white/10 w-fit">
                  {uploading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Upload className="w-3 h-3" />}Upload Image
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={uploading} />
                </label>
                <input value={form.Img} onChange={(e) => set('Img', e.target.value)} placeholder="Or paste image URL"
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-white text-xs focus:outline-none focus:border-[#6366f1] transition" />
              </div>
            </div>
          </div>
          <MField label="GitHub Link" value={form.Link} onChange={(v) => set('Link', v)} />
          <MField label="Live Demo URL (optional)" value={form.LiveDemo || ''} onChange={(v) => set('LiveDemo', v)} />
          <TagInput label="Tech Stack" items={form.TechStack || []} onChange={(v) => set('TechStack', v)} />
          <TagInput label="Features" items={form.Features || []} onChange={(v) => set('Features', v)} />
        </div>
        <div className="flex gap-3 px-6 py-4 border-t border-white/10 flex-shrink-0">
          <button onClick={onClose} className="flex-1 px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm text-gray-300 hover:bg-white/10 transition">Cancel</button>
          <button onClick={handleSave} disabled={saving || !form.Title.trim()}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-r from-[#6366f1] to-[#a855f7] text-white text-sm font-medium hover:opacity-90 transition disabled:opacity-50">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}

function ProjectCard({ project, idx, onEdit, onDelete }) {
  return (
    <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
      <div className="flex items-center gap-3 px-4 py-3">
        {project.Img && <img src={project.Img} alt={project.Title} className="w-10 h-10 object-cover rounded-lg flex-shrink-0" onError={(e) => e.target.style.display = 'none'} />}
        <div className="flex-1 min-w-0">
          <p className="text-white text-sm font-medium truncate">{project.Title || `Project ${idx + 1}`}</p>
          <p className="text-gray-500 text-xs truncate">{project.Description}</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={onEdit} className="p-1.5 text-blue-400 hover:text-blue-300 hover:bg-white/10 rounded-lg transition"><Pencil className="w-4 h-4" /></button>
          <button onClick={onDelete} className="p-1.5 text-red-400 hover:text-red-300 hover:bg-white/10 rounded-lg transition"><Trash2 className="w-4 h-4" /></button>
        </div>
      </div>
    </div>
  );
}

export default function ProjectsAdmin() {
  const [projects, setProjectsState] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null); // { item, idx }

  useEffect(() => {
    getProjects().then((list) => {
      setProjectsState(list);
      setLoading(false);
    });
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      await setProjects(projects);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      alert('Save failed: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 5 } })
  );

  const handleDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return;
    setProjectsState((arr) => {
      const oldIdx = arr.findIndex((_, i) => String(i) === active.id);
      const newIdx = arr.findIndex((_, i) => String(i) === over.id);
      const reordered = arrayMove(arr, oldIdx, newIdx);
      setProjects(reordered).catch((err) => alert('Save order failed: ' + err.message));
      return reordered;
    });
  };

  const addProject = async (proj) => {
    const updated = [...projects, proj];
    setProjectsState(updated);
    await setProjects(updated).catch((err) => alert('Auto-save failed: ' + err.message));
  };

  const saveEdit = async (updated) => {
    const newArr = projects.map((x, i) => i === editingProject.idx ? updated : x);
    setProjectsState(newArr);
    await setProjects(newArr).catch((err) => alert('Auto-save failed: ' + err.message));
  };

  if (loading) return <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-[#6366f1]" /></div>;

  return (
    <>
      {showModal && <AddProjectModal onClose={() => setShowModal(false)} onAdd={addProject} />}
      {editingProject && <EditProjectModal project={editingProject.item} onClose={() => setEditingProject(null)} onSave={saveEdit} />}
      <div className="space-y-6 max-w-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">Projects <span className="text-gray-500 text-base font-normal">({projects.length})</span></h2>
          <div className="flex gap-2">
            <button onClick={() => setShowModal(true)} className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-gray-300 hover:bg-white/10 transition">
              <Plus className="w-4 h-4" />Add Project
            </button>
          <button onClick={save} disabled={saving} className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-[#6366f1] to-[#a855f7] text-white text-sm font-medium hover:opacity-90 transition disabled:opacity-50">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {saved ? 'Saved!' : 'Save All'}
          </button>
        </div>
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={projects.map((_, i) => String(i))} strategy={verticalListSortingStrategy}>
          <div className="space-y-3">
            {projects.map((p, idx) => (
              <SortableItem key={p.id || idx} id={String(idx)}>
                {() => (
                  <ProjectCard
                    project={p}
                    idx={idx}
                    onEdit={() => setEditingProject({ item: p, idx })}
                    onDelete={async () => {
                      const result = await Swal.fire({
                        title: 'Delete Project?',
                        text: `"${p.Title || `Project ${idx + 1}`}" will be permanently deleted.`,
                        icon: 'warning',
                        showCancelButton: true,
                        confirmButtonColor: '#ef4444',
                        cancelButtonColor: '#6b7280',
                        confirmButtonText: 'Yes, Delete',
                        background: '#0f0f1a',
                        color: '#fff',
                      });
                      if (result.isConfirmed) {
                        const updated = projects.filter((_, i) => i !== idx);
                        setProjectsState(updated);
                        await setProjects(updated);
                        Swal.fire({ title: 'Deleted!', icon: 'success', timer: 1200, showConfirmButton: false, background: '#0f0f1a', color: '#fff' });
                      }
                    }}
                  />
                )}
              </SortableItem>
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
    </>
  );
}

function Field({ label, value, onChange, textarea }) {
  return (
    <div>
      <label className="block text-xs text-gray-500 mb-1">{label}</label>
      {textarea ? (
        <textarea value={value} onChange={(e) => onChange(e.target.value)} rows={2}
          className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#6366f1] transition resize-none" />
      ) : (
        <input value={value} onChange={(e) => onChange(e.target.value)}
          className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#6366f1] transition" />
      )}
    </div>
  );
}
