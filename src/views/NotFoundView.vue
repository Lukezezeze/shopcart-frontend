<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()
</script>

<template>
  <div class="not-found">
    <span class="code">404</span>
    <h1>页面走丢了</h1>
    <p>你访问的页面不存在，或者已经被移动。</p>
    <el-button type="primary" size="large" @click="router.push('/')">返回首页</el-button>
  </div>
</template>

<style scoped>
.not-found {
  display: flex;
  min-height: 100vh;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 24px;
  text-align: center;
  background:
    radial-gradient(circle at 50% 30%, #ffe9e6 0, transparent 46%),
    var(--app-bg);
}

.code {
  background: linear-gradient(135deg, var(--app-primary), #ff8a3d);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  font-size: clamp(80px, 18vw, 140px);
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.04em;
}

h1 {
  font-size: 24px;
}

p {
  margin-bottom: 12px;
  color: var(--app-text-secondary);
}
</style>
