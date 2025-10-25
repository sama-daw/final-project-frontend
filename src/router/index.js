import { createRouter, createWebHistory } from 'vue-router'
import Home from '@/views/Home.vue'
import NotFound from '@/views/NotFound.vue'
import ProductDetails from '@/views/ProductDetails.vue'
import Login from '@/views/Login.vue'
import AddProduct from '@/views/AddProduct.vue'
import EditProduct from '@/views/EditProduct.vue'

const routes = [
  { path: '/', name: 'Home', component: Home },
  { path: '/products/:id', name: 'ProductDetails', component: ProductDetails },
  { 
    path: '/products/add', 
    name: 'AddProduct', 
    component: AddProduct,
    beforeEnter: (to, from, next) => {
      if (!isAuthenticated()) {
        next('/login')
      } else {
        next()
      }
    }
  },
  { 
    path: '/products/:id/edit', 
    name: 'EditProduct', 
    component: EditProduct,
    beforeEnter: (to, from, next) => {
      if (!isAuthenticated()) {
        next('/login')
      } else {
        next()
      }
    }
  },
  { path: '/login', name: 'Login', component: Login },
  { path: '/:pathMatch(.*)*', name: 'NotFound', component: NotFound }, 
]

const router = createRouter({
  history: createWebHistory('/final-project-frontend/'), 
  routes,
})


router.beforeEach((to, from, next) => {
  const redirect = new URLSearchParams(window.location.search).get('redirect');
  if (redirect) {

    window.history.replaceState({}, '', redirect);
    next(redirect);
  } else {
    next();
  }
})

function isAuthenticated() {
  return !!localStorage.getItem('auth_token')
}

export default router
