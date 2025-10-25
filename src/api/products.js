
import { api } from './client'


export async function fetchProducts({ page = 1, search = '', ordering = '' } = {}) {
  const params = {}
  if (page) params.page = page   
  if (search) params.search = search   
  if (ordering) params.ordering = ordering 

  const { data } = await api.get('/products/', { params })
  return data 
}


export async function fetchProductById(id) {
  const { data } = await api.get(`/products/${id}/`)
  return data
}


export async function createProduct(payload) {
  const { data } = await api.post('/products/', payload)
  return data
}


export async function updateProduct(id, payload) {
  const { data } = await api.patch(`/products/${id}/`, payload)
  return data
}
