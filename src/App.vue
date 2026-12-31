<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <div class="app-shell">
    <div class="app-glow" aria-hidden="true"></div>
    <header class="app-header">
      <RouterLink class="brand" to="/">
        <span class="brand-icon">红包</span>
        <span class="brand-text">
          <strong>拼手气红包模拟器</strong>
          <small>二倍均值 + Fisher-Yates 洗牌</small>
        </span>
      </RouterLink>
      <nav class="app-nav">
        <RouterLink to="/" class="nav-link">抢红包</RouterLink>
        <RouterLink to="/lab" class="nav-link">公平性实验室</RouterLink>
      </nav>
    </header>

    <main class="app-main">
      <RouterView />
    </main>

    <footer class="app-footer">
      所有金额均为真实模拟结果 · 随机数由 Web Crypto API 生成
    </footer>
  </div>
</template>

<style scoped>
.app-shell {
  position: relative;
  min-height: 100vh;
  padding: 24px clamp(16px, 4vw, 48px) 40px;
  display: flex;
  flex-direction: column;
  gap: 24px;
  overflow: hidden;
}

.app-glow {
  position: fixed;
  inset: -20% -10% auto -10%;
  height: 60vh;
  background: radial-gradient(circle at 50% 0%, rgba(255, 196, 106, 0.28), transparent 65%);
  pointer-events: none;
  z-index: 0;
}

.app-header {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  text-decoration: none;
  color: inherit;
}

.brand-icon {
  display: grid;
  place-items: center;
  width: 52px;
  height: 52px;
  border-radius: 16px;
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 1px;
  color: #4a0d0d;
  background: linear-gradient(150deg, #ffe7b0, #f0b74a 70%);
  box-shadow: 0 10px 24px rgba(240, 183, 74, 0.35), inset 0 -2px 6px rgba(120, 60, 0, 0.25);
}

.brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1.3;
}

.brand-text strong {
  font-size: clamp(17px, 2.2vw, 21px);
  letter-spacing: 1px;
}

.brand-text small {
  font-size: 12px;
  color: var(--text-muted);
}

.app-nav {
  display: flex;
  gap: 8px;
  padding: 6px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 220, 170, 0.16);
  backdrop-filter: blur(10px);
}

.nav-link {
  padding: 8px 18px;
  border-radius: 999px;
  font-size: 14px;
  color: var(--text-muted);
  text-decoration: none;
  transition: color 0.2s ease, background 0.2s ease;
}

.nav-link:hover {
  color: var(--text-primary);
}

.nav-link.router-link-active {
  color: #4a0d0d;
  background: linear-gradient(140deg, #ffe7b0, #f0b74a);
  font-weight: 600;
  box-shadow: 0 6px 16px rgba(240, 183, 74, 0.3);
}

.app-main {
  position: relative;
  z-index: 1;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.app-footer {
  position: relative;
  z-index: 1;
  text-align: center;
  font-size: 12px;
  color: rgba(255, 226, 200, 0.5);
}
</style>
