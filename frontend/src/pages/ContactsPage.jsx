import { useState, useEffect } from 'react'
import { getContacts, addContact } from '../api/contacts'
import ContactCard from '../components/ContactCard'

export default function ContactsPage() {
  const [contacts, setContacts] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ name: '', phone: '', email: '', relationship: '' })

  useEffect(() => {
    loadContacts()
  }, [])

  const loadContacts = async () => {
    try {
      const data = await getContacts()
      setContacts(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = async (e) => {
    e.preventDefault()
    if (!form.name || !form.phone || !form.email) {
      return setError('Name, phone, and email are required')
    }
    setError('')
    setSubmitting(true)
    try {
      const updated = await addContact(form)
      setContacts(updated)
      setForm({ name: '', phone: '', email: '', relationship: '' })
      setShowForm(false)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const set = (f) => (e) => setForm({ ...form, [f]: e.target.value })

  return (
    <main className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">👥 Emergency Contacts</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
            These people will be alerted when you trigger an SOS. Maximum 5 contacts.
          </p>
        </div>
        {contacts.length < 5 && (
          <button
            id="add-contact-btn"
            onClick={() => { setShowForm(!showForm); setError('') }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary-500 hover:bg-primary-600 text-white font-semibold text-sm shadow-md transition-colors"
          >
            {showForm ? '✕ Cancel' : '+ Add Contact'}
          </button>
        )}
      </div>

      {/* Add Contact Form */}
      {showForm && (
        <form onSubmit={handleAdd} className="glass-card p-6 space-y-4">
          <h2 className="font-semibold text-gray-800 dark:text-gray-100">New Emergency Contact</h2>
          {error && (
            <div className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700 rounded-xl px-4 py-2">
              {error}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">Full Name *</label>
              <input id="contact-name" required placeholder="Jane Doe" className="input-field" value={form.name} onChange={set('name')} />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">Relationship</label>
              <select className="input-field" value={form.relationship} onChange={set('relationship')}>
                <option value="">Select relationship…</option>
                {['Mother','Father','Friend','Sibling','Partner','Other'].map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">Phone *</label>
              <input id="contact-phone" required placeholder="+91 98765 43210" className="input-field" value={form.phone} onChange={set('phone')} />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">Email *</label>
              <input id="contact-email" required type="email" placeholder="contact@email.com" className="input-field" value={form.email} onChange={set('email')} />
            </div>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-primary-500 hover:bg-primary-600 text-white font-semibold transition-colors disabled:opacity-60"
          >
            {submitting ? 'Adding…' : 'Add Contact ✓'}
          </button>
        </form>
      )}

      {/* Contacts list */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : contacts.length === 0 ? (
        <div className="text-center py-16 space-y-4">
          <p className="text-6xl">👥</p>
          <p className="text-xl font-semibold text-gray-700 dark:text-gray-300">No contacts yet</p>
          <p className="text-gray-400 dark:text-gray-500 text-sm">
            Add emergency contacts so they can be alerted when you trigger SOS.
          </p>
          <button
            onClick={() => setShowForm(true)}
            className="mt-2 px-6 py-3 rounded-xl bg-primary-500 hover:bg-primary-600 text-white font-semibold transition-colors"
          >
            + Add Your First Contact
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">{contacts.length}/5 contacts added</p>
          {/* Progress bar */}
          <div className="h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-primary-400 to-primary-600 rounded-full transition-all duration-500"
              style={{ width: `${(contacts.length / 5) * 100}%` }}
            />
          </div>
          <div className="space-y-3">
            {contacts.map((contact) => (
              <ContactCard
                key={contact._id}
                contact={contact}
                onUpdate={setContacts}
                onDelete={setContacts}
              />
            ))}
          </div>
        </div>
      )}
    </main>
  )
}
