<template>
  <!-- ✅ استخدمنا inline styles للتوسيط المضمون -->
  <div style="min-height: 100vh; background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%); padding: 40px 20px; display: flex; justify-content: center; align-items: flex-start;">
    <div style="width: 90%; max-width: 600px;">
      <button @click="goBack" class="back-btn">
        ← Back to Products
      </button>

      <div class="form-card">
        <h1>Add New Product</h1>
        <p class="subtitle">Fill in the product details below</p>

        <form @submit.prevent="submitForm" class="product-form">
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
            <label for="image_desktop">Product Image</label>
            <div class="file-input-wrapper">
              <input 
                id="image_desktop" 
                type="file" 
                @change="handleFileChange"
                accept="image/*"
                required 
              />
              <div v-if="previewImage" class="image-preview">
                <img :src="previewImage" alt="Preview" />
                <button type="button" @click="removeImage" class="remove-preview">✕</button>
              </div>
              <div v-else class="upload-placeholder">
                <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                  <circle cx="8.5" cy="8.5" r="1.5"></circle>
                  <polyline points="21 15 16 10 5 21"></polyline>
                </svg>
                <p>Click to upload an image</p>
              </div>
            </div>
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

          <p v-if="error" class="error-message">{{ error }}</p>

          <button type="submit" class="submit-btn" :disabled="loading">
            <span v-if="!loading">Add Product</span>
            <span v-else class="loading-spinner">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="spin">
                <line x1="12" y1="2" x2="12" y2="6"></line>
                <line x1="12" y1="18" x2="12" y2="22"></line>
                <line x1="4.93" y1="4.93" x2="7.76" y2="7.76"></line>
                <line x1="16.24" y1="16.24" x2="19.07" y2="19.07"></line>
                <line x1="2" y1="12" x2="6" y2="12"></line>
                <line x1="18" y1="12" x2="22" y2="12"></line>
                <line x1="4.93" y1="19.07" x2="7.76" y2="16.24"></line>
                <line x1="16.24" y1="7.76" x2="19.07" y2="4.93"></line>
              </svg>
              Adding...
            </span>
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

const router = useRouter()
const loading = ref(false)
const error = ref(null)

const form = ref({
  name: '',
  price: null,
  description: ''
})

const selectedFile = ref(null)
const previewImage = ref(null)

function handleFileChange(event) {
  const file = event.target.files[0]
  if (file) {
    selectedFile.value = file
    const reader = new FileReader()
    reader.onload = (e) => {
      previewImage.value = e.target.result
    }
    reader.readAsDataURL(file)
  }
}

function removeImage() {
  selectedFile.value = null
  previewImage.value = null
  document.getElementById('image_desktop').value = ''
}

function goBack() {
  router.push('/')
}

async function submitForm() {
  loading.value = true
  error.value = null
  try {
    const token = localStorage.getItem('auth_token')

    const formData = new FormData()
    formData.append('name', form.value.name)
    formData.append('price', form.value.price)
    formData.append('description', form.value.description)
    formData.append('is_active', 'true')
    if (selectedFile.value) {
      formData.append('image_desktop', selectedFile.value)
    }

    await axios.post('http://127.0.0.1:8000/api/products/', formData, {
      headers: {
        Authorization: `Bearer ${token}`,
      }
    })
    router.push('/')
  } catch (e) {
    console.log(e.response)
    error.value =
      e.response?.data?.detail ||
      (typeof e.response?.data === 'string'
        ? e.response.data
        : JSON.stringify(e.response?.data)) ||
      'Failed to add product'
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

.upload-placeholder svg {
  color: #C73B0F;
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
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.spin {
  animation: spin 1s linear infinite;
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
