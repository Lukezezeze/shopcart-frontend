<script setup>
import ShopFooter from '@/components/shop/ShopFooter.vue'
import ShopHeader from '@/components/shop/ShopHeader.vue'
</script>

<template>
  <div class="app-layout">
    <ShopHeader :show-top-bar="false" :show-nav="true" sticky-header />
    <main class="app-main">
      <RouterView v-slot="{ Component }">
        <Transition name="fade" mode="out-in">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </main>
    <ShopFooter variant="compact" />
  </div>
</template>

<style scoped>
.app-layout {
  display: flex;
  min-height: 100vh;
  flex-direction: column;
}

.app-main {
  flex: 1;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.18s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
