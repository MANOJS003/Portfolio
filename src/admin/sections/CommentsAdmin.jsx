import React, { useState, useEffect, useCallback } from 'react';
import { db } from '../../firebase';
import {
  collection, onSnapshot, query, orderBy, deleteDoc, doc,
} from 'firebase/firestore';
import { Trash2, MessageCircle, UserCircle2, Loader2, Search, RefreshCw } from 'lucide-react';
import Swal from 'sweetalert2';

const formatDate = (timestamp) => {
  if (!timestamp) return '—';
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  }).format(date);
};

export default function CommentsAdmin() {
  const [comments, setComments] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');

  useEffect(() => {
    const q = query(collection(db, 'portfolio-comments'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      setComments(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
    return unsub;
  }, []);

  const handleDelete = useCallback(async (comment) => {
    const result = await Swal.fire({
      title: 'Delete Comment?',
      html: `Comment by <strong>${comment.userName}</strong> will be permanently deleted.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, Delete',
      background: '#0f0f1a',
      color: '#fff',
    });
    if (!result.isConfirmed) return;
    await deleteDoc(doc(db, 'portfolio-comments', comment.id));
    Swal.fire({ title: 'Deleted!', icon: 'success', timer: 1200, showConfirmButton: false, background: '#0f0f1a', color: '#fff' });
  }, []);

  const filtered = comments.filter((c) =>
    c.userName?.toLowerCase().includes(search.toLowerCase()) ||
    c.content?.toLowerCase().includes(search.toLowerCase()) ||
    c.nickName?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <Loader2 className="w-8 h-8 animate-spin text-[#6366f1]" />
    </div>
  );

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-bold text-white">Comments</h2>
          <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-sm font-medium">
            {comments.length} total
          </span>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or message…"
          className="w-full pl-9 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:border-[#6366f1] transition"
        />
      </div>

      {/* Comment list */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-gray-500">
          <MessageCircle className="w-10 h-10 mb-3 opacity-40" />
          <p>{search ? 'No comments match your search.' : 'No comments yet.'}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((comment) => (
            <div
              key={comment.id}
              className="flex items-start gap-3 bg-white/5 border border-white/10 rounded-xl px-4 py-3 hover:bg-white/8 transition group"
            >
              <div className="p-2 rounded-full bg-indigo-500/20 text-indigo-400 flex-shrink-0 mt-0.5">
                <UserCircle2 className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-white font-medium text-sm">{comment.userName}</span>
                  {comment.nickName && (
                    <span className="text-xs text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-full">
                      @{comment.nickName}
                    </span>
                  )}
                  <span className="text-xs text-gray-500 ml-auto">{formatDate(comment.createdAt)}</span>
                </div>
                <p className="text-gray-300 text-sm mt-1 break-words leading-relaxed">{comment.content}</p>
              </div>
              <button
                onClick={() => handleDelete(comment)}
                className="p-1.5 text-red-400 hover:text-red-300 opacity-0 group-hover:opacity-100 transition flex-shrink-0 mt-0.5"
                title="Delete comment"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
