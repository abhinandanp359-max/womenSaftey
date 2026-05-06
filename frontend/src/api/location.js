import api from './axios'

export const updateLocation = async (latitude, longitude, isSOS = false) => {
  const res = await api.post('/api/location/update', { latitude, longitude, isSOS })
  return res.data
}

export const getLiveLocation = async (userId) => {
  const res = await api.get(`/api/location/live/${userId}`)
  return res.data
}
