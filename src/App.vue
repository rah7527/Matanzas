<script setup lang="ts">
import { RouterLink, RouterView, useRoute } from 'vue-router';

const route = useRoute();
</script>

<template>
  <div class="app-shell">
    <header class="app-header">
      <img
        src="/MatanzasRiverkeeper.jpg"
        alt="Matanzas Riverkeeper"
        class="brand-logo"
      />
    </header>

    <main class="page-content">
      <RouterView />
    </main>

    <nav class="bottom-nav">
      <RouterLink
        to="/"
        class="nav-item"
        :class="{ active: route.path === '/' }"
      >
        <span class="nav-icon">📅</span>
        <span class="nav-label">Forecast</span>
      </RouterLink>

      <RouterLink to="/weather" class="nav-item" active-class="active">
        <span class="nav-icon">🌤️</span>
        <span class="nav-label">Current Conditions</span>
      </RouterLink>

      <RouterLink to="/tides" class="nav-item" active-class="active">
        <span class="nav-icon">🌊</span>
        <span class="nav-label">Tides</span>
      </RouterLink>

      <RouterLink to="/report" class="nav-item" active-class="active">
        <span class="nav-icon">📢</span>
        <span class="nav-label">Report</span>
      </RouterLink>

      <RouterLink to="/shop" class="nav-item" active-class="active">
        <span class="nav-icon">🛒</span>
        <span class="nav-label">Shop</span>
      </RouterLink>

      <RouterLink to="/about" class="nav-item" active-class="active">
        <span class="nav-icon">ℹ️</span>
        <span class="nav-label">About</span>
      </RouterLink>
    </nav>
  </div>
</template>

<style>
*, *::before, *::after {
  box-sizing: border-box;
}

html, body, #app {
  margin: 0 !important;
  padding: 0 !important;
  width: 100% !important;
  height: 100% !important;
  max-width: none !important;
  overflow: hidden !important;
  display: block !important;
  background-color: #f5f7fa;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
}
</style>

<style scoped>
.app-shell {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background-color: #f5f7fa;
}

.app-header {
  flex: 0 0 auto;
  background: #ffffff;
  border-bottom: 1px solid #e8e8e8;
  padding-top: calc(10px + env(safe-area-inset-top));
  padding-bottom: 10px;
  padding-left: 16px;
  padding-right: 16px;
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.brand-logo {
  height: 86px;
  width: auto;
  max-width: 100%;
  display: block;
}

.page-content {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  -webkit-overflow-scrolling: touch;
  padding-bottom: 16px;
}

.bottom-nav {
  flex: 0 0 auto;
  background: #ffffff;
  border-top: 1px solid #e8e8e8;
  display: flex;
  justify-content: space-around;
  align-items: center;
  padding-top: 8px;
  padding-bottom: calc(8px + env(safe-area-inset-bottom));
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.05);
  z-index: 1000;
}

.nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-decoration: none;
  color: #8c8c8c;
  font-size: 11px;
  font-weight: 500;
  padding: 4px 8px;
  gap: 3px;
  flex: 1;
  text-align: center;
  -webkit-tap-highlight-color: transparent;
}

.nav-item.active,
.nav-item.router-link-exact-active {
  color: #1890ff;
  font-weight: 700;
}

.nav-icon {
  font-size: 20px;
  line-height: 1;
}
</style>