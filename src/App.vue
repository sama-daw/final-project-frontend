<template>
  <div class="d-flex flex-column min-vh-100">
    <Header />
    
    <main class="flex-grow-1">
      <router-view />
    </main>
    
    <Footer />
  </div>
</template>

<script setup>
import Header from './components/Header.vue'
import Footer from './components/Footer.vue'
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Red Hat Text', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  background-color: var(--color-rose-50);
}
</style>
