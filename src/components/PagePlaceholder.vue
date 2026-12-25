<script setup>
defineProps({
  title: { type: String, required: true },
  description: { type: String, default: '页面等待原型确认中' },
  hint: { type: String, default: '' }
})
</script>

<template>
  <div class="container page">
    <h1 class="page-title">{{ title }}</h1>
    <div class="placeholder-card">
      <el-empty :description="description" />
      <slot />
      <p v-if="hint" class="hint">{{ hint }}</p>
    </div>
  </div>
</template>

<style scoped>
.placeholder-card {
  display: grid;
  place-items: center;
  gap: 16px;
  padding: 48px 24px;
  border: 1px dashed var(--app-border);
  border-radius: var(--app-radius);
  background: var(--app-surface);
}

.hint {
  max-width: 640px;
  color: var(--app-text-secondary);
  font-size: 13px;
  text-align: center;
}
</style>
