import React, { useState, useEffect } from 'react';
import { getProjects, setProjects } from '../../utils/firestoreService';
import { uploadFile, buildStoragePath, deleteFileByUrl } from '../../utils/storageService';
import { Plus, Trash2, Save, Upload, Loader2, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import Swal from 'sweetalert2';
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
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

function ProjectCard({ project, idx, onChange, onDelete, onAutoSave }) {
  const [open, setOpen] = useState(false);
  const [uploading, setUploading] = useState(false);

  const set = (field, value) => onChange({ ...project, [field]: value });

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const oldUrl = project.Img;
      const url = await uploadFile(file, buildStoragePath('projects', file.name));
      if (oldUrl) deleteFileByUrl(oldUrl).catch(() => {});
      const updated = { ...project, Img: url };
      onChange(updated);
      onAutoSave(updated);
    } catch (err) { alert('Upload failed: ' + err.message); }
    finally { setUploading(false); }
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
      <div className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-white/5" onClick={() => setOpen((o) => !o)}>
        {project.Img && <img src={project.Img} alt={project.Title} className="w-10 h-10 object-cover rounded-lg flex-shrink-0" onError={(e) => e.target.style.display = 'none'} />}
        <div className="flex-1 min-w-0">
          <p className="text-white text-sm font-medium truncate">{project.Title || `Project ${idx + 1}`}</p>
          <p className="text-gray-500 text-xs truncate">{project.Description}</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={(e) => { e.stopPropagation(); onDelete(); }} className="p-1.5 text-red-400 hover:text-red-300"><Trash2 className="w-4 h-4" /></button>
          {open ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </div>
      </div>

      {open && (
        <div className="px-4 pb-4 space-y-3 border-t border-white/10 pt-4">
          <Field label="Title" value={project.Title} onChange={(v) => set('Title', v)} />
          <Field label="Description" value={project.Description} onChange={(v) => set('Description', v)} textarea />

          {/* Image */}
          <div>
            <label className="block text-xs text-gray-500 mb-1">Project Image</label>
            <div className="flex items-center gap-3">
              {project.Img && <img src={project.Img} alt="" className="w-16 h-12 object-cover rounded-lg border border-white/10" onError={(e) => e.target.style.display = 'none'} />}
              <div className="flex flex-col gap-1.5">
                <label className="flex items-center gap-1.5 cursor-pointer px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-gray-300 hover:bg-white/10">
                  {uploading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Upload className="w-3 h-3" />}
                  Upload Image
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={uploading} />
                </label>
                <input value={project.Img} onChange={(e) => set('Img', e.target.value)} placeholder="Or paste image URL"
                  className="bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-white text-xs focus:outline-none focus:border-[#6366f1] transition w-56" />
              </div>
            </div>
          </div>

          <Field label="GitHub Link" value={project.Link} onChange={(v) => set('Link', v)} />
          <Field label="Live Demo URL (optional)" value={project.LiveDemo || ''} onChange={(v) => set('LiveDemo', v)} />

          <TagInput label="Tech Stack" items={project.TechStack || []} onChange={(v) => set('TechStack', v)} />
          <TagInput label="Features" items={project.Features || []} onChange={(v) => set('Features', v)} />
        </div>
      )}
    </div>
  );
}

export default function ProjectsAdmin() {
  const [projects, setProjectsState] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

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

  const sensors = useSensors(useSensor(PointerSensor, {
    activationConstraint: { distance: 8 },
  }));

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

  if (loading) return <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-[#6366f1]" /></div>;

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">Projects <span className="text-gray-500 text-base font-normal">({projects.length})</span></h2>
        <div className="flex gap-2">
          <button onClick={() => setProjectsState((p) => [emptyProject(), ...p])} className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-gray-300 hover:bg-white/10 transition">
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
                    onChange={(updated) => setProjectsState((arr) => arr.map((x, i) => i === idx ? updated : x))}
                    onAutoSave={(updated) => {
                      setProjectsState((arr) => {
                        const newArr = arr.map((x, i) => i === idx ? updated : x);
                        setProjects(newArr).catch((err) => alert('Auto-save failed: ' + err.message));
                        return newArr;
                      });
                    }}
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
