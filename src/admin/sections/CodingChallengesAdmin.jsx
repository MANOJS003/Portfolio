import React, { useState, useEffect, useRef } from 'react';
import { getCodingChallenges, setCodingChallenges } from '../../utils/firestoreService';
import { uploadFile, buildStoragePath } from '../../utils/storageService';
import { Plus, Trash2, Save, Upload, Loader2, ChevronDown, ChevronUp, X, LayoutDashboard } from 'lucide-react';
import Swal from 'sweetalert2';
import { DndContext, closestCenter, PointerSensor, TouchSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable';
import SortableItem from '../components/SortableItem';

const emptyChallenge = () => ({ id: Date.now(), title: '', description: '', icon: '', stats: { easy: 0, medium: 0, hard: 0, total: 0 }, link: '' });

function AddChallengeModal({ onClose, onAdd }) {
  const [form, setForm] = useState(emptyChallenge());
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const titleRef = useRef(null);
  useEffect(() => { titleRef.current?.focus(); }, []);

  const set = (field, value) => setForm((p) => ({ ...p, [field]: value }));
  const setStat = (key, value) => setForm((p) => ({ ...p, stats: { ...p.stats, [key]: Number(value) } }));

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadFile(file, buildStoragePath('coding', file.name));
      set('icon', url);
    } catch (err) { alert('Upload failed: ' + err.message); }
    finally { setUploading(false); }
  };

  const handleSave = async () => {
    if (!form.title.trim()) { titleRef.current?.focus(); return; }
    setSaving(true);
    await onAdd({ ...form, id: Date.now() });
    setSaving(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-lg bg-[#0f0f1a] border border-white/10 rounded-2xl shadow-2xl flex flex-col max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-white/10 flex-shrink-0">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-gradient-to-r from-[#6366f1] to-[#a855f7]"><LayoutDashboard className="w-4 h-4 text-white" /></div>
            <h3 className="text-white font-bold text-lg">Add Coding Challenge</h3>
          </div>
          <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition"><X className="w-5 h-5" /></button>
        </div>
        <div className="overflow-y-auto p-6 space-y-4 flex-1">
          {/* Icon */}
          <div>
            <label className="block text-xs text-gray-500 mb-1">Platform Icon</label>
            <div className="flex flex-wrap items-center gap-3">
              {form.icon && <img src={form.icon} alt="" className="w-12 h-12 object-contain rounded border border-white/10" />}
              <div className="flex flex-col gap-1.5 flex-1 min-w-0">
                <label className="flex items-center gap-1.5 cursor-pointer px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-gray-300 hover:bg-white/10 w-fit">
                  {uploading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Upload className="w-3 h-3" />}Upload Icon
                  <input type="file" accept="image/*" className="hidden" onChange={handleUpload} disabled={uploading} />
                </label>
                <input value={form.icon} onChange={(e) => set('icon', e.target.value)} placeholder="Or paste URL"
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-white text-xs focus:outline-none focus:border-[#6366f1] transition" />
              </div>
            </div>
          </div>
          <CField label="Title (e.g. LeetCode)" value={form.title} onChange={(v) => set('title', v)} ref={titleRef} required />
          <CField label="Description" value={form.description} onChange={(v) => set('description', v)} textarea />
          <CField label="Profile Link" value={form.link} onChange={(v) => set('link', v)} />
          <div>
            <label className="block text-xs text-gray-500 mb-2">Problem Stats</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {['easy', 'medium', 'hard', 'total'].map((key) => (
                <div key={key}>
                  <label className="block text-xs text-gray-600 mb-1 capitalize">{key}</label>
                  <input type="number" value={form.stats[key]} onChange={(e) => setStat(key, e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 text-white text-sm text-center focus:outline-none focus:border-[#6366f1] transition" />
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="flex gap-3 px-6 py-4 border-t border-white/10 flex-shrink-0">
          <button onClick={onClose} className="flex-1 px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm text-gray-300 hover:bg-white/10 transition">Cancel</button>
          <button onClick={handleSave} disabled={saving || !form.title.trim()}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-r from-[#6366f1] to-[#a855f7] text-white text-sm font-medium hover:opacity-90 transition disabled:opacity-50">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}Add Challenge
          </button>
        </div>
      </div>
    </div>
  );
}

const CField = React.forwardRef(function CField({ label, value, onChange, textarea, required }, ref) {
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

function ChallengeCard({ challenge, idx, onChange, onDelete }) {
  const [open, setOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const set = (field, value) => onChange({ ...challenge, [field]: value });
  const setStat = (key, value) => onChange({ ...challenge, stats: { ...challenge.stats, [key]: Number(value) } });

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadFile(file, buildStoragePath('coding', file.name));
      set('icon', url);
    } catch (err) { alert('Upload failed: ' + err.message); }
    finally { setUploading(false); }
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
      <div className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-white/5" onClick={() => setOpen((o) => !o)}>
        {challenge.icon && <img src={challenge.icon} alt={challenge.title} className="w-10 h-10 object-contain rounded flex-shrink-0" onError={(e) => e.target.style.display = 'none'} />}
        <div className="flex-1 min-w-0">
          <p className="text-white text-sm font-medium truncate">{challenge.title || `Challenge ${idx + 1}`}</p>
          <p className="text-gray-500 text-xs">
            {challenge.stats ? `Easy: ${challenge.stats.easy} | Medium: ${challenge.stats.medium} | Hard: ${challenge.stats.hard} | Total: ${challenge.stats.total}` : ''}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={(e) => { e.stopPropagation(); onDelete(); }} className="p-1.5 text-red-400 hover:text-red-300"><Trash2 className="w-4 h-4" /></button>
          {open ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </div>
      </div>

      {open && (
        <div className="px-4 pb-4 space-y-3 border-t border-white/10 pt-4">
          <div>
            <label className="block text-xs text-gray-500 mb-1">Icon / Image</label>
            <div className="flex items-center gap-3">
              {challenge.icon && <img src={challenge.icon} alt="" className="w-10 h-10 object-contain rounded border border-white/10" onError={(e) => e.target.style.display = 'none'} />}
              <label className="flex items-center gap-1.5 cursor-pointer px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-gray-300 hover:bg-white/10">
                {uploading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Upload className="w-3 h-3" />}Upload
                <input type="file" accept="image/*" className="hidden" onChange={handleUpload} disabled={uploading} />
              </label>
              <input value={challenge.icon} onChange={(e) => set('icon', e.target.value)} placeholder="Or paste URL"
                className="flex-1 bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-white text-xs focus:outline-none focus:border-[#6366f1] transition" />
            </div>
          </div>

          <Field label="Title" value={challenge.title} onChange={(v) => set('title', v)} />
          <Field label="Description" value={challenge.description} onChange={(v) => set('description', v)} textarea />
          <Field label="Profile Link (LeetCode etc.)" value={challenge.link} onChange={(v) => set('link', v)} />

          <div>
            <label className="block text-xs text-gray-500 mb-2">Problem Stats</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {['easy', 'medium', 'hard', 'total'].map((key) => (
                <div key={key}>
                  <label className="block text-xs text-gray-600 mb-1 capitalize">{key}</label>
                  <input
                    type="number"
                    value={challenge.stats?.[key] ?? 0}
                    onChange={(e) => setStat(key, e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 text-white text-sm text-center focus:outline-none focus:border-[#6366f1] transition"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CodingChallengesAdmin() {
  const [challenges, setChallenges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    getCodingChallenges().then((list) => { setChallenges(list); setLoading(false); });
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      await setCodingChallenges(challenges);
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
    setChallenges((arr) => {
      const oldIdx = arr.findIndex((_, i) => String(i) === active.id);
      const newIdx = arr.findIndex((_, i) => String(i) === over.id);
      const reordered = arrayMove(arr, oldIdx, newIdx);
      setCodingChallenges(reordered).catch((err) => alert('Save order failed: ' + err.message));
      return reordered;
    });
  };

  const addChallenge = async (challenge) => {
    const updated = [...challenges, challenge];
    setChallenges(updated);
    await setCodingChallenges(updated).catch((err) => alert('Auto-save failed: ' + err.message));
  };

  if (loading) return <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-[#6366f1]" /></div>;

  return (
    <>
      {showModal && <AddChallengeModal onClose={() => setShowModal(false)} onAdd={addChallenge} />}
      <div className="space-y-6 max-w-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">Coding Challenges</h2>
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
        <SortableContext items={challenges.map((_, i) => String(i))} strategy={verticalListSortingStrategy}>
          <div className="space-y-3">
            {challenges.map((c, idx) => (
              <SortableItem key={c.id || idx} id={String(idx)}>
                {() => (
                  <ChallengeCard challenge={c} idx={idx}
                    onChange={(updated) => setChallenges((arr) => arr.map((x, i) => i === idx ? updated : x))}
                    onDelete={async () => {
                      const result = await Swal.fire({
                        title: 'Delete Challenge?',
                        text: `"${c.platform || `Challenge ${idx + 1}`}" will be permanently deleted.`,
                        icon: 'warning',
                        showCancelButton: true,
                        confirmButtonColor: '#ef4444',
                        cancelButtonColor: '#6b7280',
                        confirmButtonText: 'Yes, Delete',
                        background: '#0f0f1a',
                        color: '#fff',
                      });
                      if (result.isConfirmed) {
                        const updated = challenges.filter((_, i) => i !== idx);
                        setChallenges(updated);
                        await setCodingChallenges(updated);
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
