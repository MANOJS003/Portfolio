import React, { useState, useEffect, useRef } from 'react';
import { getExperiences, setExperiences } from '../../utils/firestoreService';
import { uploadFile, buildStoragePath, deleteFileByUrl } from '../../utils/storageService';
import { Plus, Trash2, Save, Upload, Loader2, ChevronDown, ChevronUp, X, Briefcase, Pencil } from 'lucide-react';
import Swal from 'sweetalert2';
import { DndContext, closestCenter, PointerSensor, TouchSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable';
import SortableItem from '../components/SortableItem';

const emptyExp = () => ({
  icon: '',
  company: '',
  role: '',
  joiningDate: '',
  exitDate: '',
  years: '',
});

function AddExpModal({ onClose, onAdd }) {
  const [form, setForm] = useState(emptyExp());
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const companyRef = useRef(null);
  useEffect(() => { companyRef.current?.focus(); }, []);

  const set = (field, value) => setForm((p) => ({ ...p, [field]: value }));

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadFile(file, buildStoragePath('company', file.name));
      set('icon', url);
    } catch (err) { alert('Upload failed: ' + err.message); }
    finally { setUploading(false); }
  };

  const handleSave = async () => {
    if (!form.company.trim()) { companyRef.current?.focus(); return; }
    setSaving(true);
    await onAdd(form);
    setSaving(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-lg bg-[#0f0f1a] border border-white/10 rounded-2xl shadow-2xl flex flex-col max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-white/10 flex-shrink-0">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-gradient-to-r from-[#6366f1] to-[#a855f7]"><Briefcase className="w-4 h-4 text-white" /></div>
            <h3 className="text-white font-bold text-lg">Add Experience</h3>
          </div>
          <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition"><X className="w-5 h-5" /></button>
        </div>
        <div className="overflow-y-auto p-6 space-y-4 flex-1">
          {/* Logo */}
          <div>
            <label className="block text-xs text-gray-500 mb-1">Company Logo</label>
            <div className="flex flex-wrap items-center gap-3">
              {form.icon && <img src={form.icon} alt="" className="w-12 h-12 object-contain rounded border border-white/10" />}
              <div className="flex flex-col gap-1.5 flex-1 min-w-0">
                <label className="flex items-center gap-1.5 cursor-pointer px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-gray-300 hover:bg-white/10 w-fit">
                  {uploading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Upload className="w-3 h-3" />}Upload Logo
                  <input type="file" accept="image/*" className="hidden" onChange={handleUpload} disabled={uploading} />
                </label>
                <input value={form.icon} onChange={(e) => set('icon', e.target.value)} placeholder="Or paste image URL"
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-white text-xs focus:outline-none focus:border-[#6366f1] transition" />
              </div>
            </div>
          </div>
          <EField label="Company Name" value={form.company} onChange={(v) => set('company', v)} ref={companyRef} required />
          <EField label="Role / Position" value={form.role} onChange={(v) => set('role', v)} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <EField label="Joining Date (YYYY-MM-DD)" value={form.joiningDate} onChange={(v) => set('joiningDate', v)} />
            <EField label='Exit Date (or "Present")' value={form.exitDate} onChange={(v) => set('exitDate', v)} />
          </div>
          <EField label="Duration (e.g. 1 year 3 months)" value={form.years} onChange={(v) => set('years', v)} />
        </div>
        <div className="flex gap-3 px-6 py-4 border-t border-white/10 flex-shrink-0">
          <button onClick={onClose} className="flex-1 px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm text-gray-300 hover:bg-white/10 transition">Cancel</button>
          <button onClick={handleSave} disabled={saving || !form.company.trim()}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-r from-[#6366f1] to-[#a855f7] text-white text-sm font-medium hover:opacity-90 transition disabled:opacity-50">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}Add Experience
          </button>
        </div>
      </div>
    </div>
  );
}

const EField = React.forwardRef(function EField({ label, value, onChange, required }, ref) {
  return (
    <div>
      <label className="block text-xs text-gray-500 mb-1">{label}{required && <span className="text-red-400 ml-1">*</span>}</label>
      <input ref={ref} value={value} onChange={(e) => onChange(e.target.value)}
        className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#6366f1] transition" />
    </div>
  );
});

function EditExpModal({ exp, onClose, onSave }) {
  const [form, setForm] = useState({ ...exp });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const set = (field, value) => setForm((p) => ({ ...p, [field]: value }));

  const handleIconUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadFile(file, buildStoragePath('company', file.name));
      set('icon', url);
    } catch (err) { alert('Upload failed: ' + err.message); }
    finally { setUploading(false); }
  };

  const handleSave = async () => {
    if (!form.company.trim()) return;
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
            <h3 className="text-white font-bold text-lg">Edit Experience</h3>
          </div>
          <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition"><X className="w-5 h-5" /></button>
        </div>
        <div className="overflow-y-auto p-6 space-y-4 flex-1">
          <div>
            <label className="block text-xs text-gray-500 mb-1">Company Logo</label>
            <div className="flex flex-wrap items-center gap-3">
              {form.icon && <img src={form.icon} alt="" className="w-12 h-12 object-contain rounded border border-white/10" />}
              <div className="flex flex-col gap-1.5 flex-1 min-w-0">
                <label className="flex items-center gap-1.5 cursor-pointer px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-gray-300 hover:bg-white/10 w-fit">
                  {uploading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Upload className="w-3 h-3" />}Upload Logo
                  <input type="file" accept="image/*" className="hidden" onChange={handleIconUpload} disabled={uploading} />
                </label>
                <input value={form.icon} onChange={(e) => set('icon', e.target.value)} placeholder="Or paste image URL"
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-white text-xs focus:outline-none focus:border-[#6366f1] transition" />
              </div>
            </div>
          </div>
          <EField label="Company Name" value={form.company} onChange={(v) => set('company', v)} required />
          <EField label="Role / Position" value={form.role} onChange={(v) => set('role', v)} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <EField label="Joining Date (YYYY-MM-DD)" value={form.joiningDate} onChange={(v) => set('joiningDate', v)} />
            <EField label='Exit Date (or "Present")' value={form.exitDate} onChange={(v) => set('exitDate', v)} />
          </div>
          <EField label="Duration (e.g. 1 year 3 months)" value={form.years} onChange={(v) => set('years', v)} />
        </div>
        <div className="flex gap-3 px-6 py-4 border-t border-white/10 flex-shrink-0">
          <button onClick={onClose} className="flex-1 px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm text-gray-300 hover:bg-white/10 transition">Cancel</button>
          <button onClick={handleSave} disabled={saving || !form.company.trim()}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-r from-[#6366f1] to-[#a855f7] text-white text-sm font-medium hover:opacity-90 transition disabled:opacity-50">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}

function ExpCard({ exp, idx, onEdit, onDelete }) {
  return (
    <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
      <div className="flex items-center gap-3 px-4 py-3">
        {exp.icon && <img src={exp.icon} alt={exp.company} className="w-8 h-8 object-contain rounded flex-shrink-0" onError={(e) => e.target.style.display = 'none'} />}
        <div className="flex-1 min-w-0">
          <p className="text-white text-sm font-medium truncate">{exp.company || `Experience ${idx + 1}`}</p>
          <p className="text-gray-500 text-xs truncate">{exp.role}{exp.years ? ` · ${exp.years}` : ''}</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={onEdit} className="p-1.5 text-blue-400 hover:text-blue-300 hover:bg-white/10 rounded-lg transition"><Pencil className="w-4 h-4" /></button>
          <button onClick={onDelete} className="p-1.5 text-red-400 hover:text-red-300 hover:bg-white/10 rounded-lg transition"><Trash2 className="w-4 h-4" /></button>
        </div>
      </div>
    </div>
  );
}

export default function ExperiencesAdmin() {
  const [exps, setExps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingExp, setEditingExp] = useState(null); // { item, idx }

  useEffect(() => {
    getExperiences().then((list) => { setExps(list); setLoading(false); });
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      await setExperiences(exps);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) { alert('Save failed: ' + err.message); }
    finally { setSaving(false); }
  };

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 5 } })
  );

  const handleDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return;
    setExps((arr) => {
      const oldIdx = arr.findIndex((_, i) => String(i) === active.id);
      const newIdx = arr.findIndex((_, i) => String(i) === over.id);
      const reordered = arrayMove(arr, oldIdx, newIdx);
      setExperiences(reordered).catch((err) => alert('Save order failed: ' + err.message));
      return reordered;
    });
  };

  const addExp = async (exp) => {
    const updated = [...exps, exp];
    setExps(updated);
    await setExperiences(updated).catch((err) => alert('Auto-save failed: ' + err.message));
  };

  const saveEdit = async (updated) => {
    const newArr = exps.map((x, i) => i === editingExp.idx ? updated : x);
    setExps(newArr);
    await setExperiences(newArr).catch((err) => alert('Auto-save failed: ' + err.message));
  };

  if (loading) return <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-[#6366f1]" /></div>;

  return (
    <>
      {showModal && <AddExpModal onClose={() => setShowModal(false)} onAdd={addExp} />}
      {editingExp && <EditExpModal exp={editingExp.item} onClose={() => setEditingExp(null)} onSave={saveEdit} />}
      <div className="space-y-6 max-w-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">Experiences</h2>
          <div className="flex gap-2">
            <button onClick={() => setShowModal(true)} className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-gray-300 hover:bg-white/10">
              <Plus className="w-4 h-4" />Add
            </button>
          <button onClick={save} disabled={saving} className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-[#6366f1] to-[#a855f7] text-white text-sm font-medium hover:opacity-90 disabled:opacity-50">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {saved ? 'Saved!' : 'Save All'}
          </button>
        </div>
      </div>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={exps.map((_, i) => String(i))} strategy={verticalListSortingStrategy}>
          <div className="space-y-3">
            {exps.map((exp, idx) => (
              <SortableItem key={idx} id={String(idx)}>
                {() => (
                  <ExpCard exp={exp} idx={idx}
                    onEdit={() => setEditingExp({ item: exp, idx })}
                    onDelete={async () => {
                      const result = await Swal.fire({
                        title: 'Delete Experience?',
                        text: `"${exp.company || `Experience ${idx + 1}`}" will be permanently deleted.`,
                        icon: 'warning',
                        showCancelButton: true,
                        confirmButtonColor: '#ef4444',
                        cancelButtonColor: '#6b7280',
                        confirmButtonText: 'Yes, Delete',
                        background: '#0f0f1a',
                        color: '#fff',
                      });
                      if (result.isConfirmed) {
                        const updated = exps.filter((_, i) => i !== idx);
                        setExps(updated);
                        await setExperiences(updated);
                        deleteFileByUrl(exp.icon).catch(() => {});
                        Swal.fire({ title: 'Deleted!', icon: 'success', timer: 1200, showConfirmButton: false, background: '#0f0f1a', color: '#fff' });
                      }
                    }} />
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

function Field({ label, value, onChange }) {
  return (
    <div>
      <label className="block text-xs text-gray-500 mb-1">{label}</label>
      <input value={value} onChange={(e) => onChange(e.target.value)}
        className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#6366f1] transition" />
    </div>
  );
}
