<template>
  <div>
    <!-- Main Page -->
    <div class="page-container">
      <!-- Product Details Section -->
      <div class="product-details-section">
        <div v-if="loading" class="loading">Loading...</div>
        <div v-else-if="error" class="error">{{ error }}</div>
        
        <div v-else class="product-details-grid">
          <button @click="goBack" class="back-btn">← Back to Products</button>
          
          <div class="image-section">
            <img 
              :src="product.image_desktop" 
              alt="Product Image" 
              class="product-image" 
            />
          </div>

          <div class="info-section">
            <h1 class="product-name">{{ product.name }}</h1>
            <p class="product-price">${{ Number(product.price).toFixed(2) }}</p>
            <p class="product-description">{{ product.description }}</p>

            <div v-if="currentQuantity === 0" class="add-section">
              <button @click="addToCart" class="add-to-cart-btn">
                <svg xmlns="http://www.w3.org/2000/svg" width="21" height="20" fill="none" viewBox="0 0 21 20">
                  <g fill="#fff" clip-path="url(#a)">
                    <path d="M6.583 18.75a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5ZM15.334 18.75a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5ZM3.446 1.752a.625.625 0 0 0-.613-.502h-2.5V2.5h1.988l2.4 11.998a.625.625 0 0 0 .612.502h11.25v-1.25H5.847l-.5-2.5h11.238a.625.625 0 0 0 .61-.49l1.417-6.385h-1.28L16.083 10H5.096l-1.65-8.248Z"/>
                    <path d="M11.584 3.75v-2.5h-1.25v2.5h-2.5V5h2.5v2.5h1.25V5h2.5V3.75h-2.5Z"/>
                  </g>
                </svg>
                Add to Cart
              </button>
            </div>

            <div v-else class="counter-box">
              <button class="icon-btn" @click="decrease">
                <svg xmlns="http://www.w3.org/2000/svg" width="10" height="2" fill="none" viewBox="0 0 10 2">
                  <path fill="#fff" d="M0 .375h10v1.25H0V.375Z"/>
                </svg>
              </button>
              <span class="quantity">{{ currentQuantity }}</span>
              <button class="icon-btn" @click="increase">
                <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" fill="none" viewBox="0 0 10 10">
                  <path fill="#fff" d="M10 4.375H5.625V0h-1.25v4.375H0v1.25h4.375V10h1.25V5.625H10v-1.25Z"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Cart Sidebar -->
      <aside class="cart-sidebar">
        <Cart 
          :items="cartItems" 
          @remove="removeFromCart"
          @open-confirm="openConfirm"
        />
      </aside>
    </div>

    <!-- ✅ OrderConfirmModal Component -->
    <OrderConfirmModal
      v-if="showConfirmModal"
      :cart-items="cartItems"
      :cart-total="cartTotal"
      :error-message="errorMsg"
      :is-submitting="submitting"
      @close="showConfirmModal = false"
      @confirm="confirmOrder"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { fetchProductById } from '@/api/products.js'
import Cart from '@/components/Cart.vue'
import OrderConfirmModal from '@/components/OrderConfirmModal.vue'  // ✅ استيراد OrderConfirmModal
import { useCart } from '@/composables/useCart'
import { createOrder } from '@/api/ordersApi.js'

const route = useRoute()
const router = useRouter()
const product = ref(null)
const loading = ref(true)
const error = ref(null)

// ✅ Cart state
const { cartItems, addToCart: addToCartGlobal, updateQuantity, removeFromCart, getQuantity } = useCart()

// ✅ Modal state
const showConfirmModal = ref(false)
const submitting = ref(false)
const errorMsg = ref('')

const currentQuantity = computed(() => {
  return product.value ? getQuantity(product.value.id) : 0
})

const cartTotal = computed(() =>
  cartItems.value.reduce((sum, item) => sum + item.price * item.quantity, 0)
)

async function loadProduct() {
  loading.value = true
  error.value = null
  try {
    const data = await fetchProductById(route.params.id)
    product.value = data
  } catch (e) {
    error.value = 'Failed to load product details.'
  } finally {
    loading.value = false
  }
}

function addToCart() {
  addToCartGlobal(product.value)
}

function increase() {
  updateQuantity(product.value.id, 1)
}

function decrease() {
  updateQuantity(product.value.id, -1)
}

// ✅ فتح modal التأكيد
function openConfirm() {
  showConfirmModal.value = true
}

// ✅ إرسال الطلب
async function confirmOrder(customerData) {
  errorMsg.value = ''
  
  const itemsPayload = cartItems.value.map(i => ({
    product_id: i.id,
    quantity: i.quantity,
  }))
  
  const payload = {
    customer_name: customerData.name,
    phone: customerData.phone,
    address: customerData.address,
    items: itemsPayload,
  }
  
  try {
    submitting.value = true
    await createOrder(payload)
    
    cartItems.value = []
    showConfirmModal.value = false
    
    // ✅ رجوع للصفحة الرئيسية بعد النجاح
    router.push('/')
  } catch (err) {
    errorMsg.value = err?.response?.data?.detail || 'Failed to submit order. Please try again.'
  } finally {
    submitting.value = false
  }
}

function goBack() {
  router.push('/')
}

onMounted(() => {
  loadProduct()
})
</script>

<style scoped>
.page-container {
  display: flex;
  gap: 20px;
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
}

.product-details-section {
  flex: 1;
  min-width: 0;
}

.product-details-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 40px;
  align-items: start;
}

.back-btn {
  grid-column: 1 / -1;
  background: transparent;
  border: 1px solid #ccc;
  padding: 8px 16px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s;
  width: fit-content;
}
.back-btn:hover {
  background: #f0f0f0;
  border-color: #999;
}

.image-section {
  width: 100%;
}

.product-image {
  max-width: 500px;
  max-height: 400px;
  width: 100%;
  height: auto;
  object-fit: cover;
  border-radius: 12px;
  display: block;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}

.info-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.product-name {
  font-size: 32px;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0;
}

.product-price {
  font-size: 28px;
  font-weight: bold;
  color: #C73B0F;
  margin: 0;
}

.product-description {
  font-size: 16px;
  line-height: 1.6;
  color: #666;
  margin: 0;
}

.add-to-cart-btn {
  font-weight: 600;
  background-color: #C73B0F;
  color: white;
  border: none;
  border-radius: 25px;
  padding: 12px 24px;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  gap: 8px;
  width: fit-content;
}

.add-to-cart-btn:hover {
  background-color: #a02f0a;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(199, 59, 15, 0.3);
}

.counter-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  background: #C73B0F;
  color: #fff;
  border-radius: 25px;
  padding: 8px 20px;
  width: 150px;
}

.counter-box .quantity {
  font-weight: 600;
  font-size: 16px;
}

.icon-btn {
  width: 24px;
  height: 24px;
  background: transparent;
  border: 1px solid #fff;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.icon-btn svg path {
  fill: #fff;
}

.icon-btn:hover {
  border-color: #CAAFA7;
}

.icon-btn:hover svg path {
  fill: #CAAFA7;
}

.cart-sidebar {
  width: 350px;
  position: sticky;
  top: 20px;
  flex-shrink: 0;
}

.loading, .error {
  text-align: center;
  padding: 40px;
  font-size: 18px;
}

.error {
  color: #c73b0f;
}

@media (max-width: 1024px) {
  .page-container {
    flex-direction: column;
  }
  
  .cart-sidebar {
    width: 100%;
    position: static;
  }
  
  .product-details-grid {
    grid-template-columns: 1fr;
  }
}
</style>
