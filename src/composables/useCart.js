import { ref, computed } from 'vue'


const cartItems = ref([])

export function useCart() {

  function addToCart(product) {
    const existingItem = cartItems.value.find(item => item.id === product.id)
    
    if (existingItem) {
      existingItem.quantity++
    } else {
      cartItems.value.push({
        id: product.id,
        name: product.name,
        price: Number(product.price),
        quantity: 1,
        image: product.image_desktop
      })
    }
  }


  function updateQuantity(productId, change) {
    const item = cartItems.value.find(i => i.id === productId)
    if (item) {
      item.quantity += change
      if (item.quantity <= 0) {
        removeFromCart(productId)
      }
    }
  }

  function removeFromCart(productId) {
    cartItems.value = cartItems.value.filter(item => item.id !== productId)
  }


  function getQuantity(productId) {
    const item = cartItems.value.find(i => i.id === productId)
    return item ? item.quantity : 0
  }


  const totalItems = computed(() => 
    cartItems.value.reduce((sum, item) => sum + item.quantity, 0)
  )

  const totalPrice = computed(() =>
    cartItems.value.reduce((sum, item) => sum + item.price * item.quantity, 0)
  )

  return {
    cartItems,
    addToCart,
    updateQuantity,
    removeFromCart,
    getQuantity,
    totalItems,
    totalPrice
  }
}
