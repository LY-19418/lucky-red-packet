<script setup lang="ts">
import { computed } from 'vue'
import { formatCents } from '@/utils/money'

const props = defineProps<{
  /** 手气最佳领取者序号，1 起 */
  order: number
  /** 手气最佳金额（分） */
  amount: number
}>()

const amountText = computed(() => formatCents(props.amount))
</script>

<template>
  <section class="lucky-banner" aria-label="手气最佳">
    <span class="trophy" aria-hidden="true">
      <svg viewBox="0 0 24 24">
        <path
          d="M6 4h12v2h3v3a5 5 0 0 1-4.6 4.98A6 6 0 0 1 13 16.9V19h3v2H8v-2h3v-2.1a6 6 0 0 1-3.4-2.92A5 5 0 0 1 3 9V6h3V4zm0 4H5v1a3 3 0 0 0 1.4 2.53A7.6 7.6 0 0 1 6 10V8zm12 0v2c0 .52-.04 1.02-.1 1.5A3 3 0 0 0 19 9V8h-1z"
          fill="currentColor"
        />
      </svg>
    </span>

    <div class="lucky-text">
      <span class="lucky-label">手气最佳</span>
      <span class="lucky-who">第 {{ order }} 人</span>
    </div>

    <span class="lucky-amount">
      {{ amountText }}
      <small>元</small>
    </span>
  </section>
</template>

<style scoped>
.lucky-banner {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 18px 22px;
  border-radius: 20px;
  background: linear-gradient(120deg, rgba(255, 226, 170, 0.16), rgba(217, 44, 44, 0.35));
  border: 1px solid rgba(255, 221, 140, 0.55);
  box-shadow: 0 16px 36px rgba(240, 183, 74, 0.14), inset 0 0 30px rgba(255, 226, 170, 0.06);
}

.trophy {
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  border-radius: 14px;
  color: #4a0d0d;
  background: linear-gradient(150deg, #ffe7b0, #f0b74a);
  box-shadow: 0 10px 22px rgba(240, 183, 74, 0.35);
}

.trophy svg {
  width: 26px;
  height: 26px;
}

.lucky-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.lucky-label {
  font-size: 12px;
  letter-spacing: 3px;
  color: var(--gold-300);
}

.lucky-who {
  font-size: 17px;
  font-weight: 700;
}

.lucky-amount {
  margin-left: auto;
  font-size: clamp(24px, 3.4vw, 34px);
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  background: linear-gradient(120deg, #fff4d8, #f0b74a);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.lucky-amount small {
  margin-left: 4px;
  font-size: 12px;
  font-weight: 500;
  color: var(--text-muted);
  -webkit-text-fill-color: var(--text-muted);
}

@media (max-width: 520px) {
  .lucky-banner {
    flex-wrap: wrap;
    gap: 12px;
  }

  .lucky-amount {
    margin-left: 0;
  }
}
</style>
