import api from './axios'

export const getContacts = async () => {
  const res = await api.get('/api/contacts')
  return res.data
}

export const addContact = async (contact) => {
  const res = await api.post('/api/contacts', contact)
  return res.data
}

export const updateContact = async (contactId, contact) => {
  const res = await api.put(`/api/contacts/${contactId}`, contact)
  return res.data
}

export const deleteContact = async (contactId) => {
  const res = await api.delete(`/api/contacts/${contactId}`)
  return res.data
}
