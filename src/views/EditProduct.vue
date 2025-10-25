<template>
  <div style="min-height: 100vh; background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%); padding: 40px 20px; display: flex; justify-content: center; align-items: flex-start;">
    <div style="width: 90%; max-width: 600px;">
      <button @click="goBack" class="back-btn">
        ← Back to Products
      </button>

      <div class="form-card">
        <h1>Edit Product</h1>
        <p class="subtitle">Update product information below</p>

        <div v-if="!loaded" class="loading-state">
          <div class="spinner"></div>
          <p>Loading product...</p>
        </div>

        <form v-else @submit.prevent="submitForm" class="product-form">
          <div class="form-group">
            <label for="name">Product Name</label>
            <input 
              id="name" 
              v-model="form.name" 
              type="text"
              placeholder="e.g., Chocolate Cake"
              required 
            />
          </div>

          <div class="form-group">
            <label for="price">Price ($)</label>
            <input 
              id="price" 
              type="number" 
              step="0.01"
              v-model.number="form.price" 
              placeholder="e.g., 9.99"
              required 
            />
          </div>

          <div class="form-group">
            <label for="description">Description</label>
            <textarea 
              id="description" 
              v-model="form.description" 
              rows="4"
              placeholder="Describe the product..."
              required
            ></textarea>
          </div>

          <div class="form-group">
            <label for="image_desktop">Product Image (optional - upload new to change)</label>
            <div class="file-input-wrapper">
              <input 
                id="image_desktop" 
                type="file" 
                @change="handleFileChange"
                accept="image/*"
              />
              <div v-if="previewImage || currentImage" class="image-preview">
                <img :src="previewImage || currentImage" alt="Product Preview" />
                <button v-if="newImageFile" type="button" @click="removeNewImage" class="remove-preview">✕</button>
              </div>
              <div v-else class="upload-placeholder">
                <div class="upload-icon">📷</div>
                <p>Click to upload a new image</p>
              </div>
            </div>
          </div>

          <p v-if="error" class="error-message">{{ error }}</p>

          <button type="submit" class="submit-btn" :disabled="loading">
            <span v-if="!loading">Update Product</span>
            <span v-else class="loading-spinner">⏳ Updating...</span>
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from 'axios'

const route = useRoute()
const router = useRouter()
const loading = ref(false)
const error = ref(null)
const loaded = ref(false)
const currentImage = ref(null)
const newImageFile = ref(null)
const previewImage = ref(null)

const form = ref({
  name: '',
  price: null,
  description: ''
})

function goBack() {
  router.push('/')
}

function handleFileChange(event) {
  const file = event.target.files[0]
  if (file) {
    newImageFile.value = file
    const reader = new FileReader()
    reader.onload = (e) => {
      previewImage.value = e.target.result
    }
    reader.readAsDataURL(file)
  }
}

function removeNewImage() {
  newImageFile.value = null
  previewImage.value = null
  document.getElementById('image_desktop').value = ''
}

onMounted(async () => {
  try {
    const token = localStorage.getItem('auth_token')
    const id = route.params.id
    
    const { data } = await axios.get(`http://127.0.0.1:8000/api/products/${id}/`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    
    form.value.name = data.name
    form.value.price = data.price
    form.value.description = data.description
    currentImage.value = data.image_desktop
    
    loaded.value = true
  } catch (e) {
    console.error('Load error:', e)
    error.value = e.response?.data?.detail || 'Failed to load product'
    loaded.value = true
  }
})

async function submitForm() {
  loading.value = true
  error.value = null
  const id = route.params.id
  
  try {
    const token = localStorage.getItem('auth_token')
    
    if (newImageFile.value) {
      const formData = new FormData()
      formData.append('name', form.value.name)
      formData.append('price', form.value.price)
      formData.append('description', form.value.description)
      formData.append('image_desktop', newImageFile.value)
      
      await axios.put(
        `http://127.0.0.1:8000/api/products/${id}/`, 
        formData, 
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        }
      )
    } else {
      const dataToSend = {
        name: form.value.name,
        price: form.value.price,
        description: form.value.description
      }
      
      await axios.put(
        `http://127.0.0.1:8000/api/products/${id}/`, 
        dataToSend, 
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      )
    }
    
    router.push('/')
    
  } catch (e) {
    console.error('Update error:', e)
    
    if (e.response?.status === 401) {
      error.value = 'Authentication failed. Please login again.'
    } else if (e.response?.data) {
      error.value = JSON.stringify(e.response.data)
    } else {
      error.value = 'Failed to update product'
    }
    
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.back-btn {
  background: white;
  border: 1px solid #ddd;
  padding: 10px 20px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s;
  margin-bottom: 20px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.back-btn:hover {
  background: #f0f0f0;
  border-color: #999;
  transform: translateX(-4px);
}

.form-card {
  background: white;
  border-radius: 16px;
  padding: 40px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
}

h1 {
  font-size: 32px;
  font-weight: 700;
  color: #1a1a1a;
  margin: 0 0 8px 0;
}

.subtitle {
  color: #666;
  font-size: 16px;
  margin: 0 0 32px 0;
}

.loading-state {
  text-align: center;
  padding: 60px 20px;
  color: #666;
}

.spinner {
  width: 50px;
  height: 50px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #C73B0F;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 20px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.product-form {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

label {
  font-weight: 600;
  font-size: 14px;
  color: #333;
}

input[type="text"],
input[type="number"],
textarea {
  padding: 12px 16px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 15px;
  transition: all 0.3s;
  font-family: inherit;
}

input[type="text"]:focus,
input[type="number"]:focus,
textarea:focus {
  outline: none;
  border-color: #C73B0F;
  box-shadow: 0 0 0 3px rgba(199, 59, 15, 0.1);
}

textarea {
  resize: vertical;
  min-height: 100px;
}

.file-input-wrapper {
  position: relative;
}

input[type="file"] {
  position: absolute;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
  z-index: 2;
}

.upload-placeholder {
  border: 2px dashed #C73B0F;
  border-radius: 12px;
  padding: 40px;
  text-align: center;
  background: rgba(199, 59, 15, 0.02);
  transition: all 0.3s;
}

.upload-placeholder:hover {
  background: rgba(199, 59, 15, 0.05);
  border-color: #a02f0a;
}

.upload-icon {
  font-size: 48px;
  margin-bottom: 12px;
}

.upload-placeholder p {
  color: #666;
  font-size: 14px;
  margin: 0;
}

.image-preview {
  position: relative;
  border-radius: 12px;
  overflow: hidden;
  max-width: 300px;
  margin: 0 auto;
  border: 2px solid #e0e0e0;
}

.image-preview img {
  width: 100%;
  height: auto;
  display: block;
}

.remove-preview {
  position: absolute;
  top: 10px;
  right: 10px;
  background: rgba(0, 0, 0, 0.7);
  color: white;
  border: none;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  cursor: pointer;
  font-size: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s;
  z-index: 10;
}

.remove-preview:hover {
  background: #c73b0f;
  transform: scale(1.1);
}

.submit-btn {
  background: #C73B0F;
  color: white;
  border: none;
  padding: 14px 32px;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  margin-top: 8px;
}

.submit-btn:hover:not(:disabled) {
  background: #a02f0a;
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(199, 59, 15, 0.3);
}

.submit-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.loading-spinner {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.error-message {
  background: #fee;
  color: #c73b0f;
  padding: 12px 16px;
  border-radius: 8px;
  border-left: 4px solid #c73b0f;
  margin: 0;
  font-size: 14px;
}

@media (max-width: 768px) {
  .form-card {
    padding: 24px;
  }

  h1 {
    font-size: 24px;
  }
}
</style>
