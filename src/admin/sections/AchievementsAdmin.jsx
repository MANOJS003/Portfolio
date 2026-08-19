import React, { useState, useEffect } from 'react';
import { getAchievements, setAchievements } from '../../utils/firestoreService';
import { uploadFile, buildStoragePath, deleteFileByUrl } from '../../utils/storageService';
import { Plus, Trash2, Save, Upload, Loader2, ChevronDown, ChevronUp } from 'lucide-react';
import Swal from 'sweetalert2';
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable';
import SortableItem from '../components/SortableItem';

const emptyBadge = () => ({ id: Date.now(), title: '', description: '', icon: '', badges: [], link: '' });

function BadgeCard({ badge, idx, onChange, onDelete, onAutoSave }) {
  const [open, setOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const set = (field, value) => onChange({ ...badge, [field]: value });

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const oldUrl = badge.icon;
      const url = await uploadFile(file, buildStoragePath('achievements', file.name));
      if (oldUrl) deleteFileByUrl(oldUrl).catch(() => {});
      const updated = { ...badge, icon: url };
      onChange(updated);
      onAutoSave(updated);
    } catch (err) { alert('Upload failed: ' + err.message); }
    finally { setUploading(false); }
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
      <div className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-white/5" onClick={() => setOpen((o) => !o)}>
        {badge.icon && <img src={badge.icon} alt={badge.title} className="w-10 h-10 object-contain rounded flex-shrink-0" onError={(e) => e.target.style.display = 'none'} />}
        <div className="flex-1 min-w-0">
          <p className="text-white text-sm font-medium truncate">{badge.title || `Badge ${idx + 1}`}</p>
          <p className="text-gray-500 text-xs truncate">{badge.description}</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={(e) => { e.stopPropagation(); onDelete(); }} className="p-1.5 text-red-400 hover:text-red-300"><Trash2 className="w-4 h-4" /></button>
          {open ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </div>
      </div>

      {open && (
        <div className="px-4 pb-4 space-y-3 border-t border-white/10 pt-4">
          <div>
            <label className="block text-xs text-gray-500 mb-1">Badge Icon / GIF</label>
            <div className="flex items-center gap-3">
              {badge.icon && <img src={badge.icon} alt="" className="w-12 h-12 object-contain rounded border border-white/10" onError={(e) => e.target.style.display = 'none'} />}
              <label className="flex items-center gap-1.5 cursor-pointer px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-gray-300 hover:bg-white/10">
                {uploading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Upload className="w-3 h-3" />}Upload GIF/Image
                <input type="file" accept="image/*,.gif" className="hidden" onChange={handleUpload} disabled={uploading} />
              </label>
              <input value={badge.icon} onChange={(e) => set('icon', e.target.value)} placeholder="Or paste URL"
                className="flex-1 bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-white text-xs focus:outline-none focus:border-[#6366f1] transition" />
            </div>
          </div>
          <Field label="Title" value={badge.title} onChange={(v) => set('title', v)} />
          <Field label="Description" value={badge.description} onChange={(v) => set('description', v)} textarea />
          <Field label="Profile Link" value={badge.link} onChange={(v) => set('link', v)} />
          <div>
            <label className="block text-xs text-gray-500 mb-1">Badge Tags (comma-separated)</label>
            <input
              value={(badge.badges || []).join(', ')}
              onChange={(e) => set('badges', e.target.value.split(',').map((s) => s.trim()).filter(Boolean))}
              placeholder="e.g. 50 Days Badge, Streak"
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#6366f1] transition"
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default function AchievementsAdmin() {
  const [badges, setBadges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    getAchievements().then((list) => { setBadges(list); setLoading(false); });
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      await setAchievements(badges);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) { alert('Save failed: ' + err.message); }
    finally { setSaving(false); }
  };

  const sensors = useSensors(useSensor(PointerSensor, {
    activationConstraint: { distance: 8 },
  }));

  const handleDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return;
    setBadges((arr) => {
      const oldIdx = arr.findIndex((_, i) => String(i) === active.id);
      const newIdx = arr.findIndex((_, i) => String(i) === over.id);
      const reordered = arrayMove(arr, oldIdx, newIdx);
      setAchievements(reordered).catch((err) => alert('Save order failed: ' + err.message));
      return reordered;
    });
  };

  if (loading) return <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-[#6366f1]" /></div>;

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">Achievement Badges</h2>
        <div className="flex gap-2">
          <button onClick={() => setBadges((p) => [...p, emptyBadge()])} className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-gray-300 hover:bg-white/10">
            <Plus className="w-4 h-4" />Add Badge
          </button>
          <button onClick={save} disabled={saving} className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-[#6366f1] to-[#a855f7] text-white text-sm font-medium hover:opacity-90 disabled:opacity-50">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {saved ? 'Saved!' : 'Save All'}
          </button>
        </div>
      </div>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={badges.map((_, i) => String(i))} strategy={verticalListSortingStrategy}>
          <div className="space-y-3">
            {badges.map((b, idx) => (
              <SortableItem key={b.id || idx} id={String(idx)}>
                {() => (
                  <BadgeCard badge={b} idx={idx}
                    onChange={(updated) => setBadges((arr) => arr.map((x, i) => i === idx ? updated : x))}
                    onAutoSave={(updated) => {
                      setBadges((arr) => {
                        const newArr = arr.map((x, i) => i === idx ? updated : x);
                        setAchievements(newArr).catch((err) => alert('Auto-save failed: ' + err.message));
                        return newArr;
                      });
                    }}
                    onDelete={async () => {
                      const result = await Swal.fire({
                        title: 'Delete Badge?',
                        text: `"${b.title || `Badge ${idx + 1}`}" will be permanently deleted.`,
                        icon: 'warning',
                        showCancelButton: true,
                        confirmButtonColor: '#ef4444',
                        cancelButtonColor: '#6b7280',
                        confirmButtonText: 'Yes, Delete',
                        background: '#0f0f1a',
                        color: '#fff',
                      });
                      if (result.isConfirmed) {
                        const updated = badges.filter((_, i) => i !== idx);
                        setBadges(updated);
                        await setAchievements(updated);
                        deleteFileByUrl(b.icon).catch(() => {});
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
