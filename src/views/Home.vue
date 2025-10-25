<template>
  <div>
    <div class="page-container">
      <div class="left dessertsSection">
        <!-- شريط البحث والفلترة المصغر -->
        <div class="search-filter-bar">
          <div class="row g-2 align-items-center">
            <!-- صندوق البحث -->
            <div class="col-md-5 col-12">
              <input 
                v-model="searchQuery" 
                type="text" 
                class="form-control form-control-sm" 
                placeholder="🔍 Search desserts..."
              >
            </div>

            <!-- فلترة السعر -->
            <div class="col-md-2 col-4">
              <select v-model="priceFilter" class="form-select form-select-sm">
                <option value="">Price</option>
                <option value="low">&lt; $10</option>
                <option value="medium">$10-20</option>
                <option value="high">&gt; $20</option>
              </select>
            </div>

            <!-- الترتيب -->
            <div class="col-md-3 col-4">
              <select v-model="sortBy" class="form-select form-select-sm">
                <option value="">Sort</option>
                <option value="price-low">Price ↑</option>
                <option value="price-high">Price ↓</option>
                <option value="name">Name</option>
              </select>
            </div>

            <!-- عدد المنتجات -->
            <div class="col-md-2 col-4 text-end">
              <small class="text-muted">
                {{ filteredProductsCount }}/{{ totalProductsCount }}
              </small>
            </div>
          </div>
        </div>

        <!-- قائمة المنتجات -->
        <ProductList 
          :key="resetKey"
          :search-query="searchQuery"
          :price-filter="priceFilter"
          :sort-by="sortBy"
          @add-to-cart="addToCart"
          @update-quantity="updateQuantity"
          @products-filtered="updateProductsCount"
        />
      </div>

      <div class="right">
        <Cart
          :items="cartItems"
          @update-quantity="updateQuantity"
          @remove="removeFromCart"
          @open-confirm="openConfirm"
        />
      </div>
    </div>

    <!-- نافذة تأكيد الطلب -->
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
import { ref, computed } from 'vue'
import ProductList from '@/components/ProductList.vue'
import Cart from '@/components/Cart.vue'
import OrderConfirmModal from '@/components/OrderConfirmModal.vue'
import { createOrder } from '@/api/ordersApi.js'
import { useCart } from '@/composables/useCart'

// استخدام الكارت المشترك
const { cartItems, addToCart, updateQuantity, removeFromCart } = useCart()

// حالات البحث والفلترة
const searchQuery = ref('')
const priceFilter = ref('')
const sortBy = ref('')
const filteredProductsCount = ref(0)
const totalProductsCount = ref(0)

// باقي الحالات
const showConfirmModal = ref(false)
const resetKey = ref(0)
const submitting = ref(false)
const errorMsg = ref('')

// تحديث عدد المنتجات من ProductList
function updateProductsCount(filtered, total) {
  filteredProductsCount.value = filtered
  totalProductsCount.value = total
}

// فتح نافذة التأكيد
function openConfirm() {
  showConfirmModal.value = true
}

// إرسال الطلب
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
    
    // تفريغ الكارت بعد النجاح
    cartItems.value = []
    showConfirmModal.value = false
    resetKey.value++
  } catch (err) {
    errorMsg.value = err?.response?.data?.detail || 'Failed to submit order. Please try again.'
  } finally {
    submitting.value = false
  }
}

// حساب المجموع
const cartTotal = computed(() =>
  cartItems.value.reduce((sum, item) => sum + item.price * item.quantity, 0)
)
</script>

<style scoped>
.page-container {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  max-width: 1200px;
  margin: 0 auto;
  gap: 24px;
  padding: 20px 24px;
}

.left { 
  flex: 7; 
}

.right { 
  flex: 5; 
  max-width: 700px; 
  width: 100%; 
}

.dessertsSection { 
  margin-top: 20px; 
}

h1 {
  color: var(--color-rose-900);
  font-weight: 600;
  margin-bottom: 20px;
}

/* شريط البحث والفلترة المصغر */
.search-filter-bar {
  background: #fff;
  padding: 10px 12px; /* ✅ صغّرنا الـ padding */
  border-radius: 10px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
  margin-bottom: 16px; /* ✅ قللنا المسافة */
}

.search-filter-bar .form-control-sm,
.search-filter-bar .form-select-sm {
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  padding: 6px 10px; /* ✅ حجم أصغر */
  font-size: 13px; /* ✅ خط أصغر */
  transition: all 0.2s;
  background-color: var(--color-rose-50);
  height: 34px; /* ✅ ارتفاع أقل */
}

.search-filter-bar .form-control-sm:focus,
.search-filter-bar .form-select-sm:focus {
  border-color: var(--color-red);
  box-shadow: 0 0 0 2px rgba(199, 59, 15, 0.1);
  outline: none;
}

.search-filter-bar .form-control-sm::placeholder {
  color: #999;
  font-size: 13px;
}

/* عدد المنتجات */
.search-filter-bar small {
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
}

/* تجاوب مع الموبايل */
@media (max-width: 992px) {
  .page-container { 
    flex-direction: column; 
  }
  
  .right { 
    max-width: 100%; 
  }
}

@media (max-width: 576px) {
  .page-container {
    padding: 15px;
  }

  h1 {
    font-size: 24px;
  }

  .search-filter-bar {
    padding: 8px;
  }

  .search-filter-bar .form-control-sm,
  .search-filter-bar .form-select-sm {
    font-size: 12px;
    padding: 5px 8px;
    height: 32px;
  }
}
</style>
