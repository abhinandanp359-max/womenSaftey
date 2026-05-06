import api from './axios'

export const triggerSOS = async (latitude, longitude) => {
  const res = await api.post('/api/sos/trigger', { latitude, longitude })
  return res.data
}
