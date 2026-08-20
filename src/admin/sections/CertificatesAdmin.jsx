import React, { useState, useEffect } from 'react';
import { getCertificates, setCertificates } from '../../utils/firestoreService';
import { uploadFile, buildStoragePath, deleteFileByUrl } from '../../utils/storageService';
import { Plus, Trash2, Save, Upload, Loader2, ImageIcon, X, Award, Pencil } from 'lucide-react';
import Swal from 'sweetalert2';
import { DndContext, closestCenter, PointerSensor, TouchSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, rectSortingStrategy, arrayMove } from '@dnd-kit/sortable';
import SortableItem from '../components/SortableItem';

function EditCertModal({ cert, onClose, onSave }) {
  const [imgUrl, setImgUrl] = useState(cert.ImgSertif || '');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadFile(file, buildStoragePath('certificates', file.name));
      setImgUrl(url);
    } catch (err) { alert('Upload failed: ' + err.message); }
    finally { setUploading(false); }
  };

  const handleSave = async () => {
    if (!imgUrl.trim()) return;
    setSaving(true);
    await onSave({ ...cert, ImgSertif: imgUrl.trim() });
    setSaving(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-md bg-[#0f0f1a] border border-white/10 rounded-2xl shadow-2xl p-6 space-y-5" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-gradient-to-r from-[#6366f1] to-[#a855f7]"><Pencil className="w-4 h-4 text-white" /></div>
            <h3 className="text-white font-bold text-lg">Edit Certificate</h3>
          </div>
          <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition"><X className="w-5 h-5" /></button>
        </div>
        <div className="w-full aspect-[4/3] rounded-xl bg-white/5 border border-white/10 overflow-hidden flex items-center justify-center">
          {imgUrl
            ? <img src={imgUrl} alt="preview" className="w-full h-full object-contain" onError={(e) => e.target.style.display = 'none'} />
            : <div className="flex flex-col items-center gap-2 text-gray-600"><ImageIcon className="w-10 h-10" /><span className="text-xs">Preview</span></div>}
        </div>
        <label className="flex items-center justify-center gap-2 cursor-pointer w-full px-4 py-3 rounded-xl bg-white/5 border-2 border-dashed border-white/10 text-sm text-gray-300 hover:bg-white/10 hover:border-white/20 transition">
          {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
          {uploading ? 'Uploading…' : 'Upload New Image'}
          <input type="file" accept="image/*" className="hidden" onChange={handleUpload} disabled={uploading} />
        </label>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Image URL</label>
          <input value={imgUrl} onChange={(e) => setImgUrl(e.target.value)} placeholder="https://..."
            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-[#6366f1] transition" />
        </div>
        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm text-gray-300 hover:bg-white/10 transition">Cancel</button>
          <button onClick={handleSave} disabled={saving || !imgUrl.trim()}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-r from-[#6366f1] to-[#a855f7] text-white text-sm font-medium hover:opacity-90 transition disabled:opacity-50">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}

function AddCertModal({ onClose, onAdd }) {
  const [imgUrl, setImgUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadFile(file, buildStoragePath('certificates', file.name));
      setImgUrl(url);
    } catch (err) { alert('Upload failed: ' + err.message); }
    finally { setUploading(false); }
  };

  const handleSave = async () => {
    if (!imgUrl.trim()) return;
    setSaving(true);
    await onAdd({ id: Date.now(), ImgSertif: imgUrl.trim() });
    setSaving(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-md bg-[#0f0f1a] border border-white/10 rounded-2xl shadow-2xl p-6 space-y-5" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-gradient-to-r from-[#6366f1] to-[#a855f7]"><Award className="w-4 h-4 text-white" /></div>
            <h3 className="text-white font-bold text-lg">Add Certificate</h3>
          </div>
          <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition"><X className="w-5 h-5" /></button>
        </div>

        {/* Preview */}
        <div className="w-full aspect-[4/3] rounded-xl bg-white/5 border border-white/10 overflow-hidden flex items-center justify-center">
          {imgUrl
            ? <img src={imgUrl} alt="preview" className="w-full h-full object-contain" onError={(e) => e.target.style.display = 'none'} />
            : <div className="flex flex-col items-center gap-2 text-gray-600">
                <ImageIcon className="w-10 h-10" />
                <span className="text-xs">Preview will appear here</span>
              </div>
          }
        </div>

        {/* Upload */}
        <label className="flex items-center justify-center gap-2 cursor-pointer w-full px-4 py-3 rounded-xl bg-white/5 border-2 border-dashed border-white/10 text-sm text-gray-300 hover:bg-white/10 hover:border-white/20 transition">
          {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
          {uploading ? 'Uploading…' : 'Upload Certificate Image'}
          <input type="file" accept="image/*" className="hidden" onChange={handleUpload} disabled={uploading} />
        </label>

        {/* URL input */}
        <div>
          <label className="block text-xs text-gray-500 mb-1">Or paste image URL <span className="text-red-400">*</span></label>
          <input
            value={imgUrl}
            onChange={(e) => setImgUrl(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSave()}
            placeholder="https://..."
            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-[#6366f1] transition"
          />
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm text-gray-300 hover:bg-white/10 transition">Cancel</button>
          <button onClick={handleSave} disabled={saving || !imgUrl.trim()}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-r from-[#6366f1] to-[#a855f7] text-white text-sm font-medium hover:opacity-90 transition disabled:opacity-50">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            Add Certificate
          </button>
        </div>
      </div>
    </div>
  );
}

export default function CertificatesAdmin() {
  const [certs, setCerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState({});
  const [showModal, setShowModal] = useState(false);
  const [editingCert, setEditingCert] = useState(null); // { item, idx }

  useEffect(() => {
    getCertificates().then((list) => { setCerts(list); setLoading(false); });
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      await setCertificates(certs);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) { alert('Save failed: ' + err.message); }
    finally { setSaving(false); }
  };

  const update = (idx, field, value) => setCerts((p) => {
    const arr = [...p];
    arr[idx] = { ...arr[idx], [field]: value };
    return arr;
  });

  const handleUpload = async (idx, file) => {
    setUploading((p) => ({ ...p, [idx]: true }));
    try {
      const oldUrl = certs[idx]?.ImgSertif;
      const url = await uploadFile(file, buildStoragePath('certificates', file.name));
      // Delete old image from Cloudinary if it was a Cloudinary URL
      if (oldUrl) deleteFileByUrl(oldUrl).catch(() => {});
      setCerts((prev) => {
        const updated = prev.map((c, i) => i === idx ? { ...c, ImgSertif: url } : c);
        setCertificates(updated).catch((err) => alert('Auto-save failed: ' + err.message));
        return updated;
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) { alert('Upload failed: ' + err.message); }
    finally { setUploading((p) => ({ ...p, [idx]: false })); }
  };

  const addCert = async (cert) => {
    const updated = [...certs, cert];
    setCerts(updated);
    await setCertificates(updated).catch((err) => alert('Auto-save failed: ' + err.message));
  };

  const saveEdit = async (updated) => {
    const newArr = certs.map((x, i) => i === editingCert.idx ? updated : x);
    setCerts(newArr);
    await setCertificates(newArr).catch((err) => alert('Auto-save failed: ' + err.message));
  };
  const removeCert = async (idx) => {
    const result = await Swal.fire({
      title: 'Delete Certificate?',
      text: `Certificate #${idx + 1} will be permanently deleted.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, Delete',
      background: '#0f0f1a',
      color: '#fff',
    });
    if (result.isConfirmed) {
      const updated = certs.filter((_, i) => i !== idx);
      setCerts(updated);
      await setCertificates(updated);
      // Delete image from Cloudinary
      deleteFileByUrl(certs[idx]?.ImgSertif).catch(() => {});
      Swal.fire({ title: 'Deleted!', icon: 'success', timer: 1200, showConfirmButton: false, background: '#0f0f1a', color: '#fff' });
    }
  };

  const [isDragging, setIsDragging] = useState(false);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 5 } })
  );

  if (loading) return <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-[#6366f1]" /></div>;

  const handleDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return;
    setCerts((arr) => {
      const oldIdx = arr.findIndex((_, i) => String(i) === active.id);
      const newIdx = arr.findIndex((_, i) => String(i) === over.id);
      const reordered = arrayMove(arr, oldIdx, newIdx);
      setCertificates(reordered).catch((err) => alert('Save order failed: ' + err.message));
      return reordered;
    });
  };

  return (
    <>
      {showModal && <AddCertModal onClose={() => setShowModal(false)} onAdd={addCert} />}
      {editingCert && <EditCertModal cert={editingCert.item} onClose={() => setEditingCert(null)} onSave={saveEdit} />}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">Certificates <span className="text-gray-500 text-base font-normal">({certs.length})</span></h2>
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

      <DndContext sensors={sensors} collisionDetection={closestCenter}
        onDragStart={() => setIsDragging(true)}
        onDragEnd={(e) => { setIsDragging(false); handleDragEnd(e); }}
        onDragCancel={() => setIsDragging(false)}
      >
        <SortableContext items={certs.map((_, i) => String(i))} strategy={rectSortingStrategy}>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {certs.map((cert, idx) => (
              <SortableItem key={cert.id || idx} id={String(idx)} gridItem>
                {({ isDragging: itemDragging }) => (
                  <div className="relative group bg-white/5 border border-white/10 rounded-xl overflow-hidden aspect-[4/3]">
                    {cert.ImgSertif ? (
                      <img src={cert.ImgSertif} alt={`Certificate ${idx + 1}`} className="w-full h-full object-cover" onError={(e) => e.target.style.display = 'none'} />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-600">
                        <ImageIcon className="w-8 h-8" />
                      </div>
                    )}
                    {/* Overlay: edit + delete buttons */}
                    <div className={`absolute inset-0 bg-black/60 transition flex flex-col items-center justify-center gap-2 p-2 ${isDragging || itemDragging ? 'opacity-0 pointer-events-none' : 'opacity-100 sm:opacity-0 sm:group-hover:opacity-100'}`}>
                      <button
                        onClick={() => setEditingCert({ item: cert, idx })}
                        onPointerDown={(e) => e.stopPropagation()}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#6366f1] text-white text-xs hover:bg-[#4f52c9] transition">
                        <Pencil className="w-3 h-3" />Edit
                      </button>
                      <button onClick={() => removeCert(idx)} onPointerDown={(e) => e.stopPropagation()} className="flex items-center gap-1 text-red-400 text-xs hover:text-red-300">
                        <Trash2 className="w-3 h-3" />Remove
                      </button>
                    </div>
                    {/* Index badge */}
                    <div className="absolute top-1.5 left-1.5 bg-black/60 rounded px-1.5 py-0.5 text-xs text-gray-400">
                      #{idx + 1}
                    </div>
                  </div>
                )}
              </SortableItem>
            ))}

            {/* Add button tile */}
            <button onClick={() => setShowModal(true)} className="aspect-[4/3] bg-white/5 border-2 border-dashed border-white/10 rounded-xl flex flex-col items-center justify-center gap-2 text-gray-600 hover:text-gray-400 hover:border-white/20 transition">
              <Plus className="w-6 h-6" />
              <span className="text-xs">Add Certificate</span>
            </button>
          </div>
        </SortableContext>
      </DndContext>
    </div>
    </>
  );
}
