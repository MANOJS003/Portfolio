import React, { useState, useEffect } from 'react';
import { getPersonalInfo, setPersonalInfo } from '../../utils/firestoreService';
import { uploadFile, buildStoragePath } from '../../utils/storageService';
import { Plus, Trash2, Save, Upload, Loader2, FileText } from 'lucide-react';

const defaultInfo = {
  name: 'Manoj',
  navbarName: 'Manoj S',
  titleLine1: 'Full Stack',
  titleLine2: 'Developer',
  subtitle: 'Junior Developer skilled in programming, debugging, and building efficient solutions.',
  statusBadge: 'Ready to Innovate',
  typingWords: ['Electronic & Communication Student', 'Tech Enthusiast'],
  techStack: ['Python', 'Java', 'HTML', 'CSS', 'Bootstrap', 'JavaScript', 'MySQL', 'Nginx'],
  socialLinks: {
    github: 'https://github.com/MANOJS003',
    linkedin: 'https://www.linkedin.com/in/manoj-s-84a48525a/',
    instagram: 'https://www.instagram.com/manoj_shenbagaraj/',
    leetcode: 'https://leetcode.com/manojshenbagaraj/',
    email: '',
  },
  profileImage: '/profile.png',
  hoverImage: '/11.jpg',
  resumeUrl: '/manoj_shenbagaraj_resume.pdf',
  aboutBio: "I'm an enthusiastic ECE student passionate about technology, coding, and problem-solving.",
  splineUrl: 'https://prod.spline.design/3EznCcHebyMht9A1/scene.splinecode',
};

function ImageUploader({ label, currentUrl, storagePath, onUploaded }) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [saved, setSaved] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const path = buildStoragePath(storagePath, file.name);
      const url = await uploadFile(file, path, setProgress);
      await onUploaded(url);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      alert('Upload failed: ' + err.message);
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm text-gray-400">{label}</label>
      {currentUrl && (
        <img src={currentUrl} alt={label} className="w-24 h-24 object-cover rounded-xl border border-white/10" />
      )}
      <label className="flex items-center gap-2 cursor-pointer w-fit px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-gray-300 hover:bg-white/10 transition text-sm">
        {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
        {uploading ? `${progress}%` : saved ? '✓ Saved!' : 'Upload Image'}
        <input type="file" accept="image/*" className="hidden" onChange={handleFile} disabled={uploading} />
      </label>
    </div>
  );
}

function ResumeUploader({ currentUrl, onUploaded }) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress]   = useState(0);

  const handleFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
      alert('Please upload a PDF file.');
      return;
    }
    setUploading(true);
    try {
      const path = `portfolio/resume/${Date.now()}_${file.name}`;
      const url  = await uploadFile(file, path, setProgress);
      onUploaded(url);
    } catch (err) {
      alert('Upload failed: ' + err.message);
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  return (
    <label className="flex items-center gap-2 cursor-pointer w-fit px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-gray-300 hover:bg-white/10 transition text-sm">
      {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
      {uploading ? `Uploading ${progress}%` : 'Upload PDF'}
      <input type="file" accept="application/pdf" className="hidden" onChange={handleFile} disabled={uploading} />
    </label>
  );
}

export default function PersonalInfoAdmin() {
  const [info, setInfo] = useState(defaultInfo);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    getPersonalInfo().then((d) => {
      if (d) setInfo({ ...defaultInfo, ...d });
      setLoading(false);
    });
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      await setPersonalInfo(info);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      alert('Save failed: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const updateField = (field, value) => setInfo((p) => ({ ...p, [field]: value }));
  const updateSocial = (key, value) => setInfo((p) => ({ ...p, socialLinks: { ...p.socialLinks, [key]: value } }));
  const updateArray = (field, idx, value) => setInfo((p) => {
    const arr = [...(p[field] || [])];
    arr[idx] = value;
    return { ...p, [field]: arr };
  });
  const addArrayItem = (field) => setInfo((p) => ({ ...p, [field]: [...(p[field] || []), ''] }));
  const removeArrayItem = (field, idx) => setInfo((p) => {
    const arr = [...(p[field] || [])];
    arr.splice(idx, 1);
    return { ...p, [field]: arr };
  });

  if (loading) return <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-[#6366f1]" /></div>;

  return (
    <div className="space-y-8 max-w-3xl">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">Personal Information</h2>
        <button onClick={save} disabled={saving} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-[#6366f1] to-[#a855f7] text-white text-sm font-medium hover:opacity-90 transition disabled:opacity-50">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {saved ? 'Saved!' : 'Save Changes'}
        </button>
      </div>

      {/* Basic Info */}
      <Section title="Basic Info">
        <Field label="Your Full Name" value={info.name} onChange={(v) => updateField('name', v)} />
        <Field label="Navbar Name (shown in top-left logo)" value={info.navbarName || ''} onChange={(v) => updateField('navbarName', v)} />
        <div className="grid grid-cols-2 gap-3">
          <Field label="Hero Title — Line 1 (e.g. Full Stack)" value={info.titleLine1 || ''} onChange={(v) => updateField('titleLine1', v)} />
          <Field label="Hero Title — Line 2 (e.g. Developer)" value={info.titleLine2 || ''} onChange={(v) => updateField('titleLine2', v)} />
        </div>
        <Field label="Status Badge Text" value={info.statusBadge} onChange={(v) => updateField('statusBadge', v)} />
        <Field label="Subtitle / Short Bio (Home)" value={info.subtitle} onChange={(v) => updateField('subtitle', v)} textarea />
        <Field label="About Page Bio" value={info.aboutBio} onChange={(v) => updateField('aboutBio', v)} textarea />
        <Field label="Spline 3D URL" value={info.splineUrl} onChange={(v) => updateField('splineUrl', v)} />

        {/* Resume Upload */}
        <div>
          <label className="block text-xs text-gray-500 mb-2">Resume (PDF)</label>
          <div className="flex items-center gap-3 flex-wrap">
            {info.resumeUrl && (
              <a href={info.resumeUrl} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-sm text-[#a855f7] hover:text-[#6366f1] transition">
                <FileText className="w-4 h-4" />
                {info.resumeUrl.startsWith('http') ? 'View current resume' : info.resumeUrl}
              </a>
            )}
            <ResumeUploader currentUrl={info.resumeUrl} onUploaded={(url) => updateField('resumeUrl', url)} />
          </div>
          <p className="text-xs text-gray-600 mt-1.5">Or paste a direct URL below</p>
          <input value={info.resumeUrl} onChange={(e) => updateField('resumeUrl', e.target.value)}
            placeholder="https://... or /path/to/resume.pdf"
            className="mt-1 w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#6366f1] transition" />
        </div>
      </Section>

      {/* Profile Images */}
      <Section title="Profile Images">
        <div className="grid grid-cols-2 gap-6">
          <ImageUploader
            label="Profile Image (default)"
            currentUrl={info.profileImage}
            storagePath="personal"
            onUploaded={async (url) => {
              const updated = { ...info, profileImage: url };
              setInfo(updated);
              await setPersonalInfo(updated);
            }}
          />
          <ImageUploader
            label="Hover Image"
            currentUrl={info.hoverImage}
            storagePath="personal"
            onUploaded={async (url) => {
              const updated = { ...info, hoverImage: url };
              setInfo(updated);
              await setPersonalInfo(updated);
            }}
          />
        </div>
      </Section>

      {/* Typing Words */}
      <Section title="Typing Effect Words">
        {(info.typingWords || []).map((w, i) => (
          <div key={i} className="flex gap-2">
            <input value={w} onChange={(e) => updateArray('typingWords', i, e.target.value)}
              className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#6366f1] transition" />
            <button onClick={() => removeArrayItem('typingWords', i)} className="p-2 text-red-400 hover:text-red-300"><Trash2 className="w-4 h-4" /></button>
          </div>
        ))}
        <button onClick={() => addArrayItem('typingWords')} className="flex items-center gap-1 text-sm text-[#6366f1] hover:text-[#a855f7]"><Plus className="w-4 h-4" />Add Word</button>
      </Section>

      {/* Tech Stack */}
      <Section title="Tech Stack Badges (Home)">
        <div className="flex flex-wrap gap-2">
          {(info.techStack || []).map((t, i) => (
            <div key={i} className="flex items-center gap-1 bg-white/5 border border-white/10 rounded-full pl-3 pr-1 py-1">
              <input value={t} onChange={(e) => updateArray('techStack', i, e.target.value)}
                className="bg-transparent text-white text-sm w-24 focus:outline-none" />
              <button onClick={() => removeArrayItem('techStack', i)} className="text-red-400 hover:text-red-300 p-1"><Trash2 className="w-3 h-3" /></button>
            </div>
          ))}
          <button onClick={() => addArrayItem('techStack')} className="flex items-center gap-1 px-3 py-1 rounded-full border border-dashed border-white/20 text-sm text-gray-400 hover:text-white hover:border-white/40">
            <Plus className="w-3 h-3" />Add
          </button>
        </div>
      </Section>

      {/* Social Links */}
      <Section title="Social Links">
        {Object.entries(info.socialLinks || {}).map(([key, val]) => (
          <div key={key} className="flex items-center gap-3">
            <span className="w-20 text-sm text-gray-500 capitalize">{key}</span>
            <input value={val} onChange={(e) => updateSocial(key, e.target.value)}
              placeholder={`https://`}
              className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#6366f1] transition" />
          </div>
        ))}
      </Section>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-5 space-y-4">
      <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">{title}</h3>
      {children}
    </div>
  );
}

function Field({ label, value, onChange, textarea }) {
  return (
    <div>
      <label className="block text-xs text-gray-500 mb-1">{label}</label>
      {textarea ? (
        <textarea value={value} onChange={(e) => onChange(e.target.value)} rows={3}
          className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#6366f1] transition resize-none" />
      ) : (
        <input value={value} onChange={(e) => onChange(e.target.value)}
          className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#6366f1] transition" />
      )}
    </div>
  );
}
