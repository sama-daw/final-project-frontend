<template>
  <header class="main-header">
    <div class="header-container">
      <div class="logo" @click="goHome">
        <h2> Dessert Shop 🍰</h2>
      </div>
      
      <nav class="nav-links">
        <router-link to="/" class="nav-link">Home</router-link>
        <router-link to="/products/add" class="nav-link">Add Product</router-link>
        
      
        <div class="dropdown">
          <button 
            class="btn dropdown-toggle nav-link" 
            type="button" 
            data-bs-toggle="dropdown" 
            aria-expanded="false"
          >
            Edit Product
          </button>
          <ul class="dropdown-menu">
            <li v-if="loadingProducts">
              <span class="dropdown-item disabled">Loading...</span>
            </li>
            <li v-else-if="products.length === 0">
              <span class="dropdown-item disabled">No products found</span>
            </li>
            <template v-else>
              <li v-for="product in products" :key="product.id">
                <router-link 
                  :to="`/products/${product.id}/edit`" 
                  class="dropdown-item"
                >
                  {{ product.name }}
                </router-link>
              </li>
            </template>
          </ul>
        </div>
        
        <div v-if="isLoggedIn" class="user-section">
          <span class="user-name"> Admin 👤</span>
          <button @click="logout" class="logout-btn">Logout</button>
        </div>
        <router-link v-else to="/login" class="login-btn">Login</router-link>
      </nav>
    </div>
  </header>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

const router = useRouter()
const isLoggedIn = ref(false)
const products = ref([])
const loadingProducts = ref(false)

function checkAuth() {
  const token = localStorage.getItem('auth_token')
  isLoggedIn.value = !!token
}

function goHome() {
  router.push('/')
}

function logout() {
  localStorage.removeItem('auth_token')
  isLoggedIn.value = false
  router.push('/login')
}


async function fetchProducts() {
  loadingProducts.value = true
  try {
    const { data } = await axios.get('http://127.0.0.1:8000/api/products/')
    
    console.log('Raw API response:', data)
    
  
    if (Array.isArray(data)) {
    
      products.value = data.filter(product => 
        product && 
        product.id && 
        product.name
      )
    } else if (data && data.results && Array.isArray(data.results)) {
      
      products.value = data.results.filter(product => 
        product && 
        product.id && 
        product.name
      )
    } else {
     
      products.value = []
    }
    
    console.log('Filtered products:', products.value.length)
  } catch (e) {
    console.error('Failed to load products:', e)
    console.error('Error response:', e.response?.data)
    products.value = []
  } finally {
    loadingProducts.value = false
  }
}

onMounted(() => {
  checkAuth()
  fetchProducts()
  
  router.afterEach(() => {
    checkAuth()
  })
})
</script>

<style scoped>
.main-header {
  background: white;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 1000;
}

.header-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 16px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo {
  cursor: pointer;
  transition: transform 0.3s;
}

.logo:hover {
  transform: scale(1.05);
}

.logo h2 {
  margin: 0;
  font-size: 24px;
  color: #C73B0F;
  font-weight: 700;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 24px;
}

.nav-link {
  text-decoration: none;
  color: #333;
  font-weight: 500;
  font-size: 15px;
  transition: color 0.3s;
  background: none;
  border: none;
  padding: 8px 12px;
  cursor: pointer;
}

.nav-link:hover {
  color: #C73B0F;
}

.nav-link.router-link-active {
  color: #C73B0F;
  font-weight: 600;
}


.dropdown-toggle::after {
  margin-left: 6px;
}

.dropdown-menu {
  max-height: 400px;
  overflow-y: auto;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
  border: none;
  border-radius: 8px;
  margin-top: 8px;
}

.dropdown-item {
  padding: 12px 16px;
  font-size: 14px;
  color: #333;
  transition: background 0.2s;
}

.dropdown-item:hover {
  background: #f8f8f8;
  color: #C73B0F;
}

.dropdown-item.disabled {
  color: #999;
}

.user-section {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-name {
  color: #666;
  font-size: 14px;
}

.login-btn,
.logout-btn {
  padding: 8px 20px;
  border-radius: 8px;
  font-weight: 600;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
  text-decoration: none;
}

.login-btn {
  background: #C73B0F;
  color: white;
  border: none;
  display: inline-block;
}

.login-btn:hover {
  background: #a02f0a;
  transform: translateY(-2px);
}

.logout-btn {
  background: transparent;
  color: #C73B0F;
  border: 2px solid #C73B0F;
}

.logout-btn:hover {
  background: #C73B0F;
  color: white;
}

@media (max-width: 768px) {
  .header-container {
    flex-direction: column;
    gap: 16px;
  }

  .nav-links {
    flex-wrap: wrap;
    justify-content: center;
  }
}
</style>
