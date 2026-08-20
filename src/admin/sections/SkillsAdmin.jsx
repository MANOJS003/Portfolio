import React, { useState, useEffect, useRef } from 'react';
import { getSkills, setSkills } from '../../utils/firestoreService';
import { uploadFile, buildStoragePath, deleteFileByUrl } from '../../utils/storageService';
import { Plus, Trash2, Save, Upload, Loader2, X, Code2, Pencil } from 'lucide-react';
import Swal from 'sweetalert2';
import { DndContext, closestCenter, PointerSensor, TouchSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable';
import SortableItem from '../components/SortableItem';

// ── Edit Skill Modal ───────────────────────────────────────────────────────────
function EditSkillModal({ skill, onClose, onSave }) {
  const [form, setForm] = useState({ ...skill });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleUpload = async (file) => {
    setUploading(true);
    try {
      const url = await uploadFile(file, buildStoragePath('skills', file.name));
      setForm((p) => ({ ...p, icon: url }));
    } catch (err) { alert('Upload failed: ' + err.message); }
    finally { setUploading(false); }
  };

  const handleSave = async () => {
    if (!form.language.trim()) return;
    setSaving(true);
    await onSave(form);
    setSaving(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-md bg-[#0f0f1a] border border-white/10 rounded-2xl shadow-2xl p-6 space-y-5" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-gradient-to-r from-[#6366f1] to-[#a855f7]"><Pencil className="w-4 h-4 text-white" /></div>
            <h3 className="text-white font-bold text-lg">Edit Skill</h3>
          </div>
          <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition"><X className="w-5 h-5" /></button>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-16 h-16 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center flex-shrink-0">
            {form.icon
              ? <img src={form.icon} alt="preview" className="w-12 h-12 object-contain rounded" onError={(e) => e.target.style.display = 'none'} />
              : <Code2 className="w-7 h-7 text-gray-600" />}
          </div>
          <div className="flex-1 space-y-2">
            <label className="flex items-center gap-2 cursor-pointer px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-gray-300 hover:bg-white/10 transition w-fit">
              {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
              {uploading ? 'Uploading…' : 'Upload Icon'}
              <input type="file" accept="image/*,.svg" className="hidden" onChange={(e) => e.target.files[0] && handleUpload(e.target.files[0])} disabled={uploading} />
            </label>
          </div>
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Icon URL</label>
          <input value={form.icon} onChange={(e) => setForm((p) => ({ ...p, icon: e.target.value }))} placeholder="https://... or /assets/svg/icon.svg"
            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#6366f1] transition" />
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Skill / Tool Name <span className="text-red-400">*</span></label>
          <input value={form.language} onChange={(e) => setForm((p) => ({ ...p, language: e.target.value }))} onKeyDown={(e) => e.key === 'Enter' && handleSave()}
            placeholder="e.g. React, Python, Figma…"
            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-[#6366f1] transition" />
        </div>
        <div className="flex gap-3 pt-1">
          <button onClick={onClose} className="flex-1 px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm text-gray-300 hover:bg-white/10 transition">Cancel</button>
          <button onClick={handleSave} disabled={saving || !form.language.trim()}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-r from-[#6366f1] to-[#a855f7] text-white text-sm font-medium hover:opacity-90 transition disabled:opacity-50">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Add Skill Modal ────────────────────────────────────────────────────────────
function AddSkillModal({ onClose, onAdd }) {
  const [form, setForm] = useState({ icon: '', language: '' });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  const handleUpload = async (file) => {
    setUploading(true);
    try {
      const path = buildStoragePath('skills', file.name);
      const url = await uploadFile(file, path);
      setForm((p) => ({ ...p, icon: url }));
    } catch (err) {
      alert('Upload failed: ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    if (!form.language.trim()) {
      inputRef.current?.focus();
      return;
    }
    setSaving(true);
    await onAdd(form);
    setSaving(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div
        className="w-full max-w-md bg-[#0f0f1a] border border-white/10 rounded-2xl shadow-2xl p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-gradient-to-r from-[#6366f1] to-[#a855f7]">
              <Code2 className="w-4 h-4 text-white" />
            </div>
            <h3 className="text-white font-bold text-lg">Add New Skill</h3>
          </div>
          <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Icon preview */}
        <div className="flex items-center gap-3">
          <div className="w-16 h-16 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center flex-shrink-0">
            {form.icon
              ? <img src={form.icon} alt="preview" className="w-12 h-12 object-contain rounded" onError={(e) => e.target.style.display = 'none'} />
              : <Code2 className="w-7 h-7 text-gray-600" />}
          </div>
          <div className="flex-1 space-y-2">
            <label className="flex items-center gap-2 cursor-pointer px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-gray-300 hover:bg-white/10 transition w-fit">
              {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
              {uploading ? 'Uploading…' : 'Upload Icon'}
              <input type="file" accept="image/*,.svg" className="hidden" onChange={(e) => e.target.files[0] && handleUpload(e.target.files[0])} disabled={uploading} />
            </label>
            <p className="text-xs text-gray-600">SVG, PNG, JPG supported</p>
          </div>
        </div>

        {/* Icon URL */}
        <div>
          <label className="block text-xs text-gray-500 mb-1">Icon URL <span className="text-gray-600">(or paste after upload)</span></label>
          <input
            value={form.icon}
            onChange={(e) => setForm((p) => ({ ...p, icon: e.target.value }))}
            placeholder="https://... or /assets/svg/icon.svg"
            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#6366f1] transition"
          />
        </div>

        {/* Skill name */}
        <div>
          <label className="block text-xs text-gray-500 mb-1">Skill / Tool Name <span className="text-red-400">*</span></label>
          <input
            ref={inputRef}
            value={form.language}
            onChange={(e) => setForm((p) => ({ ...p, language: e.target.value }))}
            onKeyDown={(e) => e.key === 'Enter' && handleSave()}
            placeholder="e.g. React, Python, Figma…"
            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-[#6366f1] transition"
          />
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-1">
          <button onClick={onClose} className="flex-1 px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm text-gray-300 hover:bg-white/10 transition">
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving || !form.language.trim()}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-r from-[#6366f1] to-[#a855f7] text-white text-sm font-medium hover:opacity-90 transition disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            Add Skill
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────
export default function SkillsAdmin() {
  const [skills, setSkillsState] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingSkill, setEditingSkill] = useState(null); // { item, idx }

  useEffect(() => {
    getSkills().then((list) => {
      setSkillsState(list.length ? list : []);
      setLoading(false);
    });
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      await setSkills(skills);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      alert('Save failed: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const update = (idx, field, value) => setSkillsState((p) => {
    const arr = [...p];
    arr[idx] = { ...arr[idx], [field]: value };
    return arr;
  });

  const addSkill = async (newSkill) => {
    const updated = [...skills, newSkill];
    setSkillsState(updated);
    await setSkills(updated).catch((err) => alert('Auto-save failed: ' + err.message));
  };

  const saveEdit = async (updated) => {
    const newArr = skills.map((x, i) => i === editingSkill.idx ? updated : x);
    setSkillsState(newArr);
    await setSkills(newArr).catch((err) => alert('Auto-save failed: ' + err.message));
  };
  const removeSkill = async (idx) => {
    const skill = skills[idx];
    const result = await Swal.fire({
      title: 'Delete Skill?',
      text: `"${skill.language || `Skill ${idx + 1}`}" will be permanently deleted.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, Delete',
      background: '#0f0f1a',
      color: '#fff',
    });
    if (result.isConfirmed) {
      const updated = skills.filter((_, i) => i !== idx);
      setSkillsState(updated);
      await setSkills(updated);
      deleteFileByUrl(skill.icon).catch(() => {});
      Swal.fire({ title: 'Deleted!', icon: 'success', timer: 1200, showConfirmButton: false, background: '#0f0f1a', color: '#fff' });
    }
  };

  const uploadIcon = async (idx, file) => {
    try {
      const oldUrl = skills[idx]?.icon;
      const path = buildStoragePath('skills', file.name);
      const url = await uploadFile(file, path);
      if (oldUrl) deleteFileByUrl(oldUrl).catch(() => {});
      setSkillsState((prev) => {
        const updated = prev.map((s, i) => i === idx ? { ...s, icon: url } : s);
        setSkills(updated).catch((err) => alert('Auto-save failed: ' + err.message));
        return updated;
      });
    } catch (err) {
      alert('Upload failed: ' + err.message);
    }
  };

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 5 } })
  );

  const handleDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return;
    setSkillsState((arr) => {
      const oldIdx = arr.findIndex((_, i) => String(i) === active.id);
      const newIdx = arr.findIndex((_, i) => String(i) === over.id);
      const reordered = arrayMove(arr, oldIdx, newIdx);
      setSkills(reordered).catch((err) => alert('Save order failed: ' + err.message));
      return reordered;
    });
  };

  if (loading) return <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-[#6366f1]" /></div>;

  return (
    <>
      {showModal && (
        <AddSkillModal
          onClose={() => setShowModal(false)}
          onAdd={addSkill}
        />
      )}
      {editingSkill && <EditSkillModal skill={editingSkill.item} onClose={() => setEditingSkill(null)} onSave={saveEdit} />}

      <div className="space-y-6 max-w-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">Skills</h2>
          <div className="flex gap-2">
            <button onClick={() => setShowModal(true)} className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-gray-300 hover:bg-white/10 transition">
              <Plus className="w-4 h-4" />Add Skill
            </button>
            <button onClick={save} disabled={saving} className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-[#6366f1] to-[#a855f7] text-white text-sm font-medium hover:opacity-90 transition disabled:opacity-50">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {saved ? 'Saved!' : 'Save'}
            </button>
          </div>
        </div>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={skills.map((_, i) => String(i))} strategy={verticalListSortingStrategy}>
          <div className="space-y-3">
            {skills.map((skill, idx) => (
              <SortableItem key={idx} id={String(idx)}>
                {() => (
                  <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-xl px-4 py-3">
                    {skill.icon ? (
                      <img src={skill.icon} alt={skill.language} className="w-8 h-8 object-contain rounded flex-shrink-0" onError={(e) => e.target.style.display = 'none'} />
                    ) : (
                      <div className="w-8 h-8 rounded bg-white/10 flex items-center justify-center text-gray-600 text-xs flex-shrink-0">?</div>
                    )}
                    <span className="flex-1 min-w-0 text-white text-sm truncate">{skill.language || `Skill ${idx + 1}`}</span>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button onClick={() => setEditingSkill({ item: skill, idx })} className="p-1.5 text-blue-400 hover:text-blue-300 hover:bg-white/10 rounded-lg transition"><Pencil className="w-4 h-4" /></button>
                      <button onClick={() => removeSkill(idx)} className="p-1.5 text-red-400 hover:text-red-300 hover:bg-white/10 rounded-lg transition"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                )}
              </SortableItem>
            ))}
          </div>
        </SortableContext>
      </DndContext>

      {skills.length === 0 && (
        <div className="text-center py-12 text-gray-600">
          <p>No skills yet. Click "Add Skill" to get started.</p>
        </div>
      )}
    </div>
    </>
  );
}
