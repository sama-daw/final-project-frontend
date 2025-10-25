<template>
  <div class="login-page">
    <h1>Login</h1>
    <form @submit.prevent="onSubmit">
      <label>Username or Email</label>
      <input v-model="username" type="text" required />
      
      <label>Password</label>
      <input v-model="password" type="password" required />
      
      <button type="submit" :disabled="loading">
        {{ loading ? "Logging in..." : "Login" }}
      </button>
      
      <p class="error" v-if="error">{{ error }}</p>
    </form>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

const username = ref('')
const password = ref('')
const loading = ref(false)
const error = ref(null)
const router = useRouter()

async function onSubmit() {
  error.value = null
  loading.value = true
  
  try {
    // إرسال طلب تسجيل دخول حقيقي إلى Django
    const response = await axios.post('http://127.0.0.1:8000/api/token/', {
      username: username.value,  // أو email إذا كان backend يستقبل email
      password: password.value
    })
    
    // تخزين JWT token الفعلي
    localStorage.setItem('auth_token', response.data.access)
    
    // التحويل للصفحة الرئيسية بعد نجاح تسجيل الدخول
    router.push('/')
    
  } catch (err) {
    console.error(err.response)
    error.value = err.response?.data?.detail || 'Invalid username or password'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  max-width: 400px;
  margin: 50px auto;
  padding: 20px;
  border: 1px solid #ddd;
  border-radius: 8px;
}

h1 {
  text-align: center;
}

form {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

label {
  font-weight: bold;
  margin-top: 10px;
}

input {
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
}

button {
  padding: 10px;
  background: #007bff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
}

button:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.error {
  color: red;
  margin-top: 10px;
  text-align: center;
}
</style>
