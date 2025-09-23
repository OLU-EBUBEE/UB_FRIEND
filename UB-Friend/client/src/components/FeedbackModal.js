import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function FeedbackModal({ open, onClose }) {
  const [text, setText] = useState('');
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  if (!open) return null;

  const submit = async () => {
    if (!text.trim()) return;
    setSaving(true);
    await fetch('/api/feedback', {
      method : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body   : JSON.stringify({ text })
    });
    setSaving(false);
    onClose();           // close dialog
    navigate('/thanks'); // redirect
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center
                    bg-black/40 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-96">
        <h2 className="text-lg font-semibold mb-3">We value your feedback</h2>
        <textarea
          rows={4}
          className="w-full border rounded p-2 mb-4
                     dark:bg-gray-700 dark:border-gray-600"
          placeholder="Type your comment here…"
          value={text}
          onChange={e => setText(e.target.value)}
        />
        <div className="flex justify-end gap-3">
          <button onClick={onClose}
                  className="px-3 py-1 bg-gray-200 dark:bg-gray-600 rounded">
            Cancel
          </button>
          <button disabled={saving || !text.trim()}
                  onClick={submit}
                  className="px-4 py-1 bg-blue-600 text-white rounded
                             disabled:opacity-40">
            {saving ? 'Sending…' : 'Submit'}
          </button>
        </div>
      </div>
    </div>
  );
}
