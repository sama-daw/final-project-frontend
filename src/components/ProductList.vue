<template>
  <div>
   
    <div v-if="filteredProducts.length === 0" class="no-results">
      <h4>😞 No products found</h4>
      <p>Try different search terms or filters</p>
    </div>

  
    <div v-else class="product-list">
      <ProductCard
        v-for="product in filteredProducts"
        :key="product.id"
        :product="product"
        class="product-card"
        @add-to-cart="$emit('add-to-cart', $event)"
        @update-quantity="(id, delta) => $emit('update-quantity', id, delta)"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import ProductCard from './ProductCard.vue'
import { fetchProducts } from '@/api/products.js'


const emit = defineEmits(['add-to-cart', 'update-quantity', 'products-filtered'])


const props = defineProps({
  searchQuery: {
    type: String,
    default: ''
  },
  priceFilter: {
    type: String,
    default: ''
  },
  sortBy: {
    type: String,
    default: ''
  }
})

const products = ref([])

onMounted(async () => {
  try {
    const response = await fetchProducts()
    products.value = response.results ?? response
  } catch (error) {
    console.error('Failed to load products:', error)
  }
})


const filteredProducts = computed(() => {
  let result = [...products.value]


  if (props.searchQuery) {
    result = result.filter(p => 
      p.name.toLowerCase().includes(props.searchQuery.toLowerCase())
    )
  }


  if (props.priceFilter === 'low') {
    result = result.filter(p => p.price < 10)
  } else if (props.priceFilter === 'medium') {
    result = result.filter(p => p.price >= 10 && p.price <= 20)
  } else if (props.priceFilter === 'high') {
    result = result.filter(p => p.price > 20)
  }

 
  if (props.sortBy === 'price-low') {
    result.sort((a, b) => a.price - b.price)
  } else if (props.sortBy === 'price-high') {
    result.sort((a, b) => b.price - a.price)
  } else if (props.sortBy === 'name') {
    result.sort((a, b) => a.name.localeCompare(b.name))
  }

  return result
})


watch([filteredProducts, products], () => {
  emit('products-filtered', filteredProducts.value.length, products.value.length)
}, { immediate: true })
</script>


<style scoped>
.product-card {
  flex: 1 1 calc(33.333% - 16px);
  max-width: 250px;
  margin: 8px;
}

.product-list {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-top: 20px;
}

.no-results {
  text-align: center;
  padding: 60px 20px;
  color: #666;
}

.no-results h4 {
  font-size: 24px;
  margin-bottom: 10px;
  color: #333;
}

.no-results p {
  font-size: 16px;
  color: #999;
}

@media (max-width: 992px) {
  .product-list {
    grid-template-columns: repeat(2, 1fr);
  }
}
@media (max-width: 576px) {
  .product-list {
    grid-template-columns: 1fr;
  }
}
</style>
