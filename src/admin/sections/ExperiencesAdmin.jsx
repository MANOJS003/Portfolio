import React, { useState, useEffect } from 'react';
import { getExperiences, setExperiences } from '../../utils/firestoreService';
import { uploadFile, buildStoragePath, deleteFileByUrl } from '../../utils/storageService';
import { Plus, Trash2, Save, Upload, Loader2, ChevronDown, ChevronUp } from 'lucide-react';
import Swal from 'sweetalert2';
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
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

function ExpCard({ exp, idx, onChange, onDelete, onAutoSave }) {
  const [open, setOpen] = useState(false);
  const [uploading, setUploading] = useState(false);

  const set = (field, value) => onChange({ ...exp, [field]: value });

  const handleIconUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const oldUrl = exp.icon;
      const url = await uploadFile(file, buildStoragePath('company', file.name));
      if (oldUrl) deleteFileByUrl(oldUrl).catch(() => {});
      const updated = { ...exp, icon: url };
      onChange(updated);
      onAutoSave(updated);
    } catch (err) { alert('Upload failed: ' + err.message); }
    finally { setUploading(false); }
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
      <div className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-white/5" onClick={() => setOpen((o) => !o)}>
        {exp.icon && <img src={exp.icon} alt={exp.company} className="w-8 h-8 object-contain rounded flex-shrink-0" onError={(e) => e.target.style.display = 'none'} />}
        <div className="flex-1 min-w-0">
          <p className="text-white text-sm font-medium truncate">{exp.company || `Experience ${idx + 1}`}</p>
          <p className="text-gray-500 text-xs truncate">{exp.role}</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={(e) => { e.stopPropagation(); onDelete(); }} className="p-1.5 text-red-400 hover:text-red-300"><Trash2 className="w-4 h-4" /></button>
          {open ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </div>
      </div>

      {open && (
        <div className="px-4 pb-4 space-y-3 border-t border-white/10 pt-4">
          {/* Company Icon */}
          <div>
            <label className="block text-xs text-gray-500 mb-1">Company Logo</label>
            <div className="flex items-center gap-3">
              {exp.icon && <img src={exp.icon} alt="" className="w-10 h-10 object-contain rounded border border-white/10" onError={(e) => e.target.style.display = 'none'} />}
              <label className="flex items-center gap-1.5 cursor-pointer px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-gray-300 hover:bg-white/10">
                {uploading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Upload className="w-3 h-3" />}Upload
                <input type="file" accept="image/*" className="hidden" onChange={handleIconUpload} disabled={uploading} />
              </label>
              <input value={exp.icon} onChange={(e) => set('icon', e.target.value)} placeholder="Or paste image URL"
                className="flex-1 bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-white text-xs focus:outline-none focus:border-[#6366f1] transition" />
            </div>
          </div>

          <Field label="Company Name" value={exp.company} onChange={(v) => set('company', v)} />
          <Field label="Role / Position" value={exp.role} onChange={(v) => set('role', v)} />
          <div className="grid grid-cols-2 gap-3">
            <Field label="Joining Date (YYYY-MM-DD)" value={exp.joiningDate} onChange={(v) => set('joiningDate', v)} />
            <Field label='Exit Date (YYYY-MM-DD or "Present")' value={exp.exitDate} onChange={(v) => set('exitDate', v)} />
          </div>
          <Field label="Duration (e.g. 0 years 1 months 5 days)" value={exp.years || ''} onChange={(v) => set('years', v)} />
        </div>
      )}
    </div>
  );
}

export default function ExperiencesAdmin() {
  const [exps, setExps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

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

  const sensors = useSensors(useSensor(PointerSensor, {
    activationConstraint: { distance: 8 },
  }));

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

  if (loading) return <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-[#6366f1]" /></div>;

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">Experiences</h2>
        <div className="flex gap-2">
          <button onClick={() => setExps((p) => [...p, emptyExp()])} className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-gray-300 hover:bg-white/10">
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
                    onChange={(updated) => setExps((arr) => arr.map((x, i) => i === idx ? updated : x))}
                    onAutoSave={(updated) => {
                      setExps((arr) => {
                        const newArr = arr.map((x, i) => i === idx ? updated : x);
                        setExperiences(newArr).catch((err) => alert('Auto-save failed: ' + err.message));
                        return newArr;
                      });
                    }}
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
