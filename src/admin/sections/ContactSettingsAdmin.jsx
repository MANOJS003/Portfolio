import React, { useEffect, useState } from 'react';
import { Mail, Save, Loader2, CheckCircle2 } from 'lucide-react';
import { getContactSettings, setContactSettings } from '../../utils/firestoreService';
import { useUnsavedChanges } from '../UnsavedChangesContext';

export default function ContactSettingsAdmin() {
  const [recipientEmail, setRecipientEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const { markDirty, markClean } = useUnsavedChanges();

  useEffect(() => {
    getContactSettings().then((data) => {
      setRecipientEmail(data?.recipientEmail || '');
      setLoading(false);
    });
  }, []);

  const handleSave = async () => {
    if (!recipientEmail.trim()) return;
    setSaving(true);
    setSaved(false);
    try {
      await setContactSettings({ recipientEmail: recipientEmail.trim() });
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
    <div className="max-w-xl mx-auto py-8 px-4">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-white mb-1">Contact Settings</h2>
        <p className="text-gray-400 text-sm">
          Set the email address that receives "Get in Touch" form submissions via FormSubmit.
        </p>
      </div>

      <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-6">
        {/* Recipient Email */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Recipient Email Address
          </label>
          <div className="relative group">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-[#6366f1] transition-colors" />
            <input
              type="email"
              value={recipientEmail}
              onChange={(e) => { markDirty(); setRecipientEmail(e.target.value); }}
              placeholder="you@example.com"
              className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500
                         focus:outline-none focus:ring-2 focus:ring-[#6366f1]/40 focus:border-[#6366f1]/40 transition-all"
            />
          </div>
          <p className="mt-2 text-xs text-gray-500">
            FormSubmit will send contact form messages to this address. After changing, 
            FormSubmit may send a one-time confirmation email to verify the new address.
          </p>
        </div>

        {/* Save Button */}
        <button
          onClick={handleSave}
          disabled={saving || !recipientEmail.trim()}
          className="w-full flex items-center justify-center gap-2 py-3 px-6 rounded-xl font-semibold
                     bg-gradient-to-r from-[#6366f1] to-[#a855f7] text-white
                     hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {saving ? (
            <><Loader2 className="w-4 h-4 animate-spin" /> Saving…</>
          ) : saved ? (
            <><CheckCircle2 className="w-4 h-4" /> Saved!</>
          ) : (
            <><Save className="w-4 h-4" /> Save Settings</>
          )}
        </button>
      </div>

      {/* Info box */}
      <div className="mt-6 p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl">
        <p className="text-blue-300 text-sm font-medium mb-1">How it works</p>
        <p className="text-gray-400 text-xs leading-relaxed">
          The contact form uses <strong className="text-gray-300">FormSubmit.co</strong> to deliver emails.
          The recipient address saved here is stored in Firestore and read dynamically when the contact
          page loads. No backend required — just update this field and save.
        </p>
      </div>
    </div>
  );
}
