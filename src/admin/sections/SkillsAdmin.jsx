import React, { useState, useEffect } from 'react';
import { getSkills, setSkills } from '../../utils/firestoreService';
import { uploadFile, buildStoragePath, deleteFileByUrl } from '../../utils/storageService';
import { Plus, Trash2, Save, Upload, Loader2, GripVertical } from 'lucide-react';
import Swal from 'sweetalert2';
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable';
import SortableItem from '../components/SortableItem';

export default function SkillsAdmin() {
  const [skills, setSkillsState] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    getSkills().then((list) => {
      setSkillsState(list.length ? list : [{ icon: '', language: '' }]);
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

  const addSkill = () => setSkillsState((p) => [...p, { icon: '', language: '' }]);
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

  const sensors = useSensors(useSensor(PointerSensor, {
    activationConstraint: { distance: 8 },
  }));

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
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">Skills</h2>
        <div className="flex gap-2">
          <button onClick={addSkill} className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-gray-300 hover:bg-white/10 transition">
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
                  <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-xl p-3">
                    {/* Icon preview & upload */}
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {skill.icon ? (
                        <img src={skill.icon} alt={skill.language} className="w-8 h-8 object-contain rounded" onError={(e) => e.target.style.display = 'none'} />
                      ) : (
                        <div className="w-8 h-8 rounded bg-white/10 flex items-center justify-center text-gray-600 text-xs">?</div>
                      )}
                      <label className="cursor-pointer px-2 py-1 rounded-md bg-white/5 border border-white/10 text-xs text-gray-400 hover:bg-white/10 transition">
                        <Upload className="w-3 h-3 inline mr-1" />Upload
                        <input type="file" accept="image/*,.svg" className="hidden" onChange={(e) => e.target.files[0] && uploadIcon(idx, e.target.files[0])} />
                      </label>
                      <input
                        value={skill.icon}
                        onChange={(e) => update(idx, 'icon', e.target.value)}
                        placeholder="/assets/svg/icon.svg or URL"
                        className="w-36 bg-transparent border-b border-white/10 text-gray-400 text-xs py-1 focus:outline-none focus:border-[#6366f1]"
                      />
                    </div>
                    <input
                      value={skill.language}
                      onChange={(e) => update(idx, 'language', e.target.value)}
                      placeholder="Language / Tool name"
                      className="flex-1 bg-transparent border-b border-white/10 text-white text-sm py-1 focus:outline-none focus:border-[#6366f1]"
                    />
                    <button onClick={() => removeSkill(idx)} className="p-1.5 text-red-400 hover:text-red-300 flex-shrink-0">
                      <Trash2 className="w-4 h-4" />
                    </button>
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
  );
}
