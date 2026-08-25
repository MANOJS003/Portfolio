import React, { useEffect, useState } from 'react';
import { getSocialLinks, setSocialLinks } from '../../utils/firestoreService';
import {
  Plus, Trash2, Save, Loader2, CheckCircle2, GripVertical, Star, Pencil, X
} from 'lucide-react';
import { DndContext, closestCenter, PointerSensor, TouchSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, arrayMove, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useUnsavedChanges } from '../UnsavedChangesContext';

export const ICON_OPTIONS = [
  'Linkedin', 'Github', 'Instagram', 'Youtube', 'Twitter', 'Facebook',
  'Code2', 'Mail', 'Globe', 'MessageCircle', 'Send', 'Twitch', 'Telegram',
];

const GRADIENT_PRESETS = [
  { label: 'LinkedIn',   value: 'from-[#0A66C2] to-[#0077B5]' },
  { label: 'Instagram',  value: 'from-[#833AB4] via-[#E4405F] to-[#FCAF45]' },
  { label: 'YouTube',    value: 'from-[#FF0000] to-[#CC0000]' },
  { label: 'GitHub',     value: 'from-[#333] to-[#24292e]' },
  { label: 'LeetCode',   value: 'from-[#FFA116] to-[#B2A98F]' },
  { label: 'Telegram',   value: 'from-[#0088cc] to-[#229ED9]' },
  { label: 'Twitter/X',  value: 'from-[#1DA1F2] to-[#0d8ddb]' },
  { label: 'Purple',     value: 'from-[#6366f1] to-[#a855f7]' },
];

function newLink() {
  return {
    id: crypto.randomUUID(),
    name: '',
    displayName: '',
    subText: '',
    iconName: 'Github',
    url: '',
    color: '#ffffff',
    gradient: 'from-[#333] to-[#24292e]',
    isPrimary: false,
  };
}

// ── Modal ─────────────────────────────────────────────────────────────────────
function LinkModal({ link, onSave, onClose }) {
  const [form, setForm] = useState({ ...link });

  const set = (field, value) => setForm((p) => ({ ...p, [field]: value }));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="relative z-10 w-full max-w-lg bg-[#0d0d1f] border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <h3 className="text-white font-bold text-lg">
            {link.displayName ? `Edit — ${link.displayName}` : 'Add Social Link'}
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-4 max-h-[70vh] overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Icon */}
            <div>
              <label className="block text-xs text-gray-400 mb-1">Icon</label>
              <select
                value={form.iconName}
                onChange={(e) => set('iconName', e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-1 focus:ring-[#6366f1]"
              >
                {ICON_OPTIONS.map((n) => (
                  <option key={n} value={n} className="bg-[#0a0a1a]">{n}</option>
                ))}
              </select>
            </div>

            {/* Display Name */}
            <div>
              <label className="block text-xs text-gray-400 mb-1">Display Name</label>
              <input
                value={form.displayName}
                onChange={(e) => set('displayName', e.target.value)}
                placeholder="e.g. Let's Connect"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-[#6366f1]"
              />
            </div>

            {/* Sub Text */}
            <div>
              <label className="block text-xs text-gray-400 mb-1">Sub Text</label>
              <input
                value={form.subText}
                onChange={(e) => set('subText', e.target.value)}
                placeholder="e.g. on LinkedIn"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-[#6366f1]"
              />
            </div>

            {/* URL */}
            <div>
              <label className="block text-xs text-gray-400 mb-1">URL</label>
              <input
                value={form.url}
                onChange={(e) => set('url', e.target.value)}
                placeholder="https://..."
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-[#6366f1]"
              />
            </div>

            {/* Icon Color */}
            <div>
              <label className="block text-xs text-gray-400 mb-1">Icon Color</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={form.color}
                  onChange={(e) => set('color', e.target.value)}
                  className="w-10 h-9 rounded cursor-pointer bg-transparent border border-white/10"
                />
                <input
                  value={form.color}
                  onChange={(e) => set('color', e.target.value)}
                  placeholder="#ffffff"
                  className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-[#6366f1]"
                />
              </div>
            </div>

            {/* Primary toggle */}
            <div className="flex flex-col justify-end">
              <label className="block text-xs text-gray-400 mb-1">Role</label>
              <button
                type="button"
                onClick={() => set('isPrimary', !form.isPrimary)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition-colors ${
                  form.isPrimary
                    ? 'bg-yellow-500/20 border-yellow-500/40 text-yellow-300'
                    : 'bg-white/5 border-white/10 text-gray-400 hover:text-white'
                }`}
              >
                <Star className="w-4 h-4" />
                {form.isPrimary ? 'Primary (full-width)' : 'Set as Primary'}
              </button>
            </div>
          </div>

          {/* Gradient */}
          <div>
            <label className="block text-xs text-gray-400 mb-1">Hover Gradient</label>
            <select
              value={GRADIENT_PRESETS.find((p) => p.value === form.gradient)?.value || ''}
              onChange={(e) => { if (e.target.value) set('gradient', e.target.value); }}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm mb-2 focus:outline-none focus:ring-1 focus:ring-[#6366f1]"
            >
              <option value="" className="bg-[#0a0a1a]">— pick a preset —</option>
              {GRADIENT_PRESETS.map((p) => (
                <option key={p.value} value={p.value} className="bg-[#0a0a1a]">{p.label}</option>
              ))}
            </select>
            <input
              value={form.gradient}
              onChange={(e) => set('gradient', e.target.value)}
              placeholder="from-[#...] to-[#...]"
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-xs placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-[#6366f1]"
            />
            {/* Live preview */}
            <div className={`mt-2 h-2 rounded-full bg-gradient-to-r ${form.gradient} opacity-70`} />
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-white/10 bg-white/2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => onSave(form)}
            className="px-5 py-2 rounded-lg text-sm font-semibold bg-gradient-to-r from-[#6366f1] to-[#a855f7] text-white hover:opacity-90 transition-all"
          >
            Save Link
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Compact sortable row ──────────────────────────────────────────────────────
function SortableRow({ link, onEdit, onRemove, onTogglePrimary }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: link.id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    zIndex: isDragging ? 50 : 'auto',
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-xl px-4 py-3 group hover:border-white/20 transition-colors"
    >
      {/* Drag handle */}
      <span
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing text-gray-600 hover:text-gray-400 touch-none flex-shrink-0"
      >
        <GripVertical className="w-4 h-4" />
      </span>

      {/* Color dot */}
      <span
        className="w-3 h-3 rounded-full flex-shrink-0 ring-1 ring-white/20"
        style={{ backgroundColor: link.color }}
      />

      {/* Name */}
      <span className="text-white text-sm font-medium flex-1 truncate">
        {link.displayName || link.name || 'Untitled'}
      </span>
      <span className="text-gray-500 text-xs truncate max-w-[120px] hidden sm:block">
        {link.subText}
      </span>

      {/* Primary badge */}
      <button
        onClick={() => onTogglePrimary(link.id)}
        title="Toggle primary"
        className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border transition-colors flex-shrink-0 ${
          link.isPrimary
            ? 'bg-yellow-500/20 border-yellow-500/40 text-yellow-300'
            : 'bg-white/5 border-white/10 text-gray-600 hover:text-gray-300'
        }`}
      >
        <Star className="w-3 h-3" />
        {link.isPrimary ? 'Primary' : ''}
      </button>

      {/* Actions */}
      <button
        onClick={() => onEdit(link)}
        className="text-gray-400 hover:text-[#a855f7] transition-colors flex-shrink-0"
        title="Edit"
      >
        <Pencil className="w-4 h-4" />
      </button>
      <button
        onClick={() => onRemove(link.id)}
        className="text-gray-600 hover:text-red-400 transition-colors flex-shrink-0"
        title="Delete"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function SocialLinksAdmin() {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [modal, setModal] = useState(null);
  const { markDirty, markClean } = useUnsavedChanges();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 5 } })
  );

  useEffect(() => {
    getSocialLinks().then((list) => {
      setLinks(list.length ? list : getDefaultLinks());
      setLoading(false);
    });
  }, []);

  const handleDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return;
    markDirty();
    setLinks((prev) => {
      const oldIdx = prev.findIndex((l) => l.id === active.id);
      const newIdx = prev.findIndex((l) => l.id === over.id);
      return arrayMove(prev, oldIdx, newIdx);
    });
  };

  const openAdd = () => setModal(newLink());
  const openEdit = (link) => setModal({ ...link });
  const closeModal = () => setModal(null);

  const handleModalSave = (updated) => {
    markDirty();
    setLinks((prev) => {
      const exists = prev.find((l) => l.id === updated.id);
      if (exists) return prev.map((l) => l.id === updated.id ? updated : l);
      return [...prev, updated];
    });
    setModal(null);
  };

  const removeLink = (id) => { markDirty(); setLinks((prev) => prev.filter((l) => l.id !== id)); };

  const togglePrimary = (id) => {
    markDirty();
    setLinks((prev) => prev.map((l) => ({ ...l, isPrimary: l.id === id ? !l.isPrimary : l.isPrimary })));
  };

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    try {
      await setSocialLinks(links);
      markClean();
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      alert('Save failed: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-[#6366f1]" />
      </div>
    );
  }

  return (
    <>
      {modal && (
        <LinkModal
          link={modal}
          onSave={handleModalSave}
          onClose={closeModal}
        />
      )}

      <div className="max-w-2xl mx-auto py-8 px-4 space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white mb-1">Social Links</h2>
            <p className="text-gray-400 text-sm">
              Drag to reorder. Click <strong className="text-purple-300">edit</strong> to change a link.
              The <strong className="text-yellow-300"> Primary</strong> one renders as a full-width row.
            </p>
          </div>
          <button
            onClick={openAdd}
            className="flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-xl
                       bg-gradient-to-r from-[#6366f1] to-[#a855f7] text-white text-sm font-semibold
                       hover:opacity-90 transition-all"
          >
            <Plus className="w-4 h-4" /> Add Link
          </button>
        </div>

        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={links.map((l) => l.id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-2">
              {links.map((link) => (
                <SortableRow
                  key={link.id}
                  link={link}
                  onEdit={openEdit}
                  onRemove={removeLink}
                  onTogglePrimary={togglePrimary}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>

        {links.length === 0 && (
          <p className="text-center text-gray-500 py-8">No social links yet. Click "Add Link" to create one.</p>
        )}

        <div className="flex justify-end pt-2">
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-6 py-2 rounded-xl font-semibold text-sm
                       bg-gradient-to-r from-[#6366f1] to-[#a855f7] text-white
                       hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Saving…</>
            ) : saved ? (
              <><CheckCircle2 className="w-4 h-4" /> Saved!</>
            ) : (
              <><Save className="w-4 h-4" /> Save Changes</>
            )}
          </button>
        </div>
      </div>
    </>
  );
}

function getDefaultLinks() {
  return [
    {
      id: crypto.randomUUID(), name: 'LinkedIn', displayName: "Let's Connect", subText: 'on LinkedIn',
      iconName: 'Linkedin', url: 'https://www.linkedin.com/in/manoj-shenbagaraj/',
      color: '#0A66C2', gradient: 'from-[#0A66C2] to-[#0077B5]', isPrimary: true,
    },
    {
      id: crypto.randomUUID(), name: 'Instagram', displayName: 'Instagram', subText: '@Manoj',
      iconName: 'Instagram', url: 'https://www.instagram.com/manoj_shenbagaraj/',
      color: '#E4405F', gradient: 'from-[#833AB4] via-[#E4405F] to-[#FCAF45]', isPrimary: false,
    },
    {
      id: crypto.randomUUID(), name: 'YouTube', displayName: 'Youtube', subText: '@Manoj',
      iconName: 'Youtube', url: 'https://www.youtube.com/@',
      color: '#FF0000', gradient: 'from-[#FF0000] to-[#CC0000]', isPrimary: false,
    },
    {
      id: crypto.randomUUID(), name: 'GitHub', displayName: 'Github', subText: '@Manoj',
      iconName: 'Github', url: 'https://github.com/MANOJS003',
      color: '#ffffff', gradient: 'from-[#333] to-[#24292e]', isPrimary: false,
    },
    {
      id: crypto.randomUUID(), name: 'LeetCode', displayName: 'LeetCode', subText: '@Manoj_S115',
      iconName: 'Code2', url: 'https://leetcode.com/u/Manoj_S115/',
      color: '#FFA116', gradient: 'from-[#FFA116] to-[#B2A98F]', isPrimary: false,
    },
    {
      id: crypto.randomUUID(), name: 'Telegram', displayName: 'Telegram', subText: '@Manoj',
      iconName: 'Send', url: '',
      color: '#44a4e3', gradient: 'from-[#0088cc] to-[#229ED9]', isPrimary: false,
    },
  ];
}
