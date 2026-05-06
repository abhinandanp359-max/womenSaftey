import { useState } from 'react'
import { updateContact, deleteContact } from '../api/contacts'

/**
 * ContactCard — displays one emergency contact with inline edit/delete.
 * Props:
 *   contact: { _id, name, phone, email, relationship }
 *   onUpdate: (updatedList) => void
 *   onDelete: (updatedList) => void
 */
export default function ContactCard({ contact, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    name: contact.name,
    phone: contact.phone,
    email: contact.email,
    relationship: contact.relationship || '',
  })

  const handleSave = async () => {
    setLoading(true)
    try {
      const updated = await updateContact(contact._id, form)
      onUpdate(updated)
      setEditing(false)
    } catch (err) {
      alert(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm(`Remove ${contact.name} from emergency contacts?`)) return
    setLoading(true)
    try {
      const updated = await deleteContact(contact._id)
      onDelete(updated)
    } catch (err) {
      alert(err.message)
    } finally {
      setLoading(false)
    }
  }

  const relationshipColors = {
    Mother: 'bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-300',
    Father: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    Friend: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
    Sibling: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300',
    default: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300',
  }
  const chipColor = relationshipColors[form.relationship] || relationshipColors.default

  return (
    <div className="glass-card p-4 space-y-3 transition-all duration-200 hover:shadow-xl">
      {editing ? (
        /* ── Edit mode ─────────────────────────── */
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Name</label>
              <input
                className="input-field py-2 text-sm"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Relationship</label>
              <select
                className="input-field py-2 text-sm"
                value={form.relationship}
                onChange={(e) => setForm({ ...form, relationship: e.target.value })}
              >
                <option value="">Select…</option>
                {['Mother','Father','Friend','Sibling','Partner','Other'].map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Phone</label>
            <input
              className="input-field py-2 text-sm"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Email</label>
            <input
              className="input-field py-2 text-sm"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              disabled={loading}
              className="flex-1 py-2 rounded-xl bg-primary-500 hover:bg-primary-600 text-white text-sm font-semibold disabled:opacity-50 transition-colors"
            >
              {loading ? 'Saving…' : 'Save'}
            </button>
            <button
              onClick={() => setEditing(false)}
              className="px-4 py-2 rounded-xl bg-gray-100 dark:bg-gray-700 text-sm font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        /* ── View mode ─────────────────────────── */
        <>
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-3">
              {/* Avatar */}
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                {contact.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="font-semibold text-gray-800 dark:text-gray-100">{contact.name}</p>
                {contact.relationship && (
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${chipColor}`}>
                    {contact.relationship}
                  </span>
                )}
              </div>
            </div>
            <div className="flex gap-1.5 flex-shrink-0">
              <button
                onClick={() => setEditing(true)}
                className="p-2 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-primary-500 transition-colors text-sm"
                title="Edit"
              >✏️</button>
              <button
                onClick={handleDelete}
                disabled={loading}
                className="p-2 rounded-lg text-gray-400 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-500 transition-colors text-sm"
                title="Delete"
              >🗑️</button>
            </div>
          </div>
          <div className="space-y-1 pl-14">
            <p className="text-sm text-gray-600 dark:text-gray-300">📱 {contact.phone}</p>
            <p className="text-sm text-gray-600 dark:text-gray-300">✉️ {contact.email}</p>
          </div>
        </>
      )}
    </div>
  )
}
