import { api } from './client'
export async function createOrder(payload) {
  const { data } = await api.post('/orders/', payload)
  return data
}
