<template>
  <div class="modal-backdrop" @click.self="$emit('close')">
    <div class="modal-content-wide p-4">
  
      <div class="modal-header-section">
        <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M21 32.121L13.5 24.6195L15.6195 22.5L21 27.879L32.3775 16.5L34.5 18.6225L21 32.121Z" fill="#1EA575"/>
          <path d="M24 3C19.8466 3 15.7865 4.23163 12.333 6.53914C8.8796 8.84665 6.18798 12.1264 4.59854 15.9636C3.0091 19.8009 2.59323 24.0233 3.40352 28.0969C4.21381 32.1705 6.21386 35.9123 9.15077 38.8492C12.0877 41.7861 15.8295 43.7862 19.9031 44.5965C23.9767 45.4068 28.1991 44.9909 32.0364 43.4015C35.8736 41.812 39.1534 39.1204 41.4609 35.667C43.7684 32.2135 45 28.1534 45 24C45 18.4305 42.7875 13.089 38.8493 9.15076C34.911 5.21249 29.5696 3 24 3ZM24 42C20.4399 42 16.9598 40.9443 13.9997 38.9665C11.0397 36.9886 8.73256 34.1774 7.37018 30.8883C6.0078 27.5992 5.65134 23.98 6.34587 20.4884C7.04041 16.9967 8.75474 13.7894 11.2721 11.2721C13.7894 8.75473 16.9967 7.0404 20.4884 6.34587C23.98 5.65133 27.5992 6.00779 30.8883 7.37017C34.1774 8.73255 36.9886 11.0397 38.9665 13.9997C40.9443 16.9598 42 20.4399 42 24C42 28.7739 40.1036 33.3523 36.7279 36.7279C33.3523 40.1036 28.7739 42 24 42Z" fill="#1EA575"/>
        </svg>
        <h2 class="fw-bold mt-3 mb-1">Order Confirmed</h2>
        <p class="text-muted">We hope you enjoy your food!</p>
      </div>

 
      <div class="modal-body-grid">
        
     
        <div class="order-items-section">
          <h5 class="fw-bold mb-3">Your Order</h5>
          <div class="items-container">
            <div 
              v-for="item in cartItems" 
              :key="item.id" 
              class="order-item"
            >
              <div class="item-details">
                <strong class="item-name">{{ item.name }}</strong>
                <div class="item-info">
                  <span class="quantity-badge">{{ item.quantity }}x</span>
                  <span class="item-price">${{ item.price.toFixed(2) }}</span>
                </div>
              </div>
              <div class="item-total">
                ${{ (item.price * item.quantity).toFixed(2) }}
              </div>
            </div>
          </div>

        
          <div class="order-total-row">
            <span class="total-label">Order Total</span>
            <span class="total-amount">${{ cartTotal.toFixed(2) }}</span>
          </div>
        </div>

       
        <div class="customer-info-section">
          <h5 class="fw-bold mb-3">Delivery Information</h5>
          <form @submit.prevent="handleSubmit">
            <div class="mb-3">
              <label class="form-label">Full Name</label>
              <input 
                v-model="customerData.name" 
                class="form-control" 
                placeholder="Your name" 
                required 
              />
            </div>
            
            <div class="mb-3">
              <label class="form-label">Phone Number</label>
              <input 
                v-model="customerData.phone" 
                class="form-control" 
                placeholder="01XXXXXXXX" 
                required 
              />
            </div>
            
            <div class="mb-3">
              <label class="form-label">Delivery Address</label>
              <textarea 
                v-model="customerData.address" 
                class="form-control" 
                rows="3" 
                placeholder="City, Street, Building" 
                required
              ></textarea>
            </div>

            <p v-if="errorMessage" class="text-danger small">{{ errorMessage }}</p>

            <button 
              type="submit" 
              class="btn w-100 rounded-pill fw-bold confirm-order-btn"
              :disabled="isSubmitting"
            >
              {{ isSubmitting ? 'Processing...' : 'Confirm Order' }}
            </button>
          </form>
        </div>

      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  cartItems: {
    type: Array,
    required: true
  },
  cartTotal: {
    type: Number,
    required: true
  },
  errorMessage: {
    type: String,
    default: ''
  },
  isSubmitting: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['close', 'confirm'])

const customerData = ref({
  name: '',
  phone: '',
  address: ''
})

function handleSubmit() {
  emit('confirm', customerData.value)
}
</script>

<style scoped>

.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  padding: 20px;
}


.modal-content-wide {
  background: #fff;
  border-radius: 16px;
  width: 90vw;
  max-width: 900px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 10px 50px rgba(0, 0, 0, 0.2);
}


.modal-header-section {
  text-align: center;
  padding-bottom: 20px;
  border-bottom: 1px solid #e0e0e0;
}


.modal-body-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 30px;
  margin-top: 20px;
}


.order-items-section {
  padding: 20px;
  background: #f9f9f9;
  border-radius: 12px;
}

.items-container {
  max-height: 300px;
  overflow-y: auto;
  margin-bottom: 15px;
}

.order-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #e0e0e0;
}

.order-item:last-child {
  border-bottom: none;
}

.item-details {
  flex: 1;
}

.item-name {
  display: block;
  font-size: 14px;
  color: #333;
  margin-bottom: 4px;
}

.item-info {
  display: flex;
  gap: 8px;
  align-items: center;
  font-size: 13px;
}

.quantity-badge {
  color: #C73B0F;
  font-weight: 600;
}

.item-price {
  color: #888;
}

.item-total {
  font-weight: 600;
  color: #C73B0F;
  font-size: 15px;
}


.order-total-row {
  display: flex;
  justify-content: space-between;
  padding-top: 15px;
  border-top: 2px solid #C73B0F;
  margin-top: 10px;
}

.total-label {
  font-size: 16px;
  font-weight: 600;
}

.total-amount {
  font-size: 20px;
  font-weight: bold;
  color: #C73B0F;
}


.customer-info-section {
  padding: 20px;
}

.form-label {
  font-size: 13px;
  font-weight: 600;
  color: #555;
  margin-bottom: 6px;
}

.form-control {
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 10px 12px;
  font-size: 14px;
  transition: all 0.2s;
}

.form-control:focus {
  border-color: #C73B0F;
  box-shadow: 0 0 0 3px rgba(199, 59, 15, 0.1);
  outline: none;
}


.confirm-order-btn {
  background: #C73B0F;
  color: white;
  border: none;
  padding: 12px;
  font-size: 16px;
  margin-top: 10px;
  transition: all 0.3s;
}

.confirm-order-btn:hover:not(:disabled) {
  background: #a02f0a;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(199, 59, 15, 0.3);
}

.confirm-order-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}


@media (max-width: 768px) {
  .modal-body-grid {
    grid-template-columns: 1fr;
  }

  .modal-content-wide {
    max-width: 95vw;
  }
}
</style>
