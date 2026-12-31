<script setup lang="ts">
import { computed } from 'vue'
import type { SimulationSummary } from '@/types'
import { formatCents } from '@/utils/money'

const props = defineProps<{ summary: SimulationSummary }>()

const emit = defineEmits<{ again: [] }>()

const stats = computed(() => [
  { label: '红包总金额', value: `${formatCents(props.summary.total)} 元` },
  { label: '红包总数量', value: `${props.summary.count} 个` },
  { label: '已领取数量', value: `${props.summary.claimed} 个` },
  { label: '手气最佳金额', value: `${formatCents(props.summary.luckyAmount)} 元` },
  { label: '最大金额', value: `${formatCents(props.summary.maxAmount)} 元` },
  { label: '最小金额', value: `${formatCents(props.summary.minAmount)} 元` },
  { label: '平均金额', value: `${formatCents(props.summary.averageAmount)} 元` },
])
</script>

<template>
  <section class="summary">
    <header class="summary-head">
      <h2>本次结果</h2>
      <p>
        手气最佳：<strong>第 {{ summary.luckyOrder }} 人</strong>
      </p>
    </header>

    <dl class="summary-grid">
      <div v-for="item in stats" :key="item.label" class="summary-item">
        <dt>{{ item.label }}</dt>
        <dd>{{ item.value }}</dd>
      </div>
    </dl>

    <button class="btn-again" type="button" @click="emit('again')">再次模拟</button>
  </section>
</template>

<style scoped>
.summary {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: clamp(18px, 2.2vw, 24px);
  border-radius: 22px;
  background: linear-gradient(160deg, rgba(255, 226, 170, 0.09), rgba(61, 11, 11, 0.55));
  border: 1px solid rgba(255, 214, 160, 0.22);
}

.summary-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.summary-head h2 {
  margin: 0;
  font-size: 16px;
  letter-spacing: 1px;
}

.summary-head p {
  margin: 0;
  font-size: 13px;
  color: var(--text-muted);
}

.summary-head strong {
  color: var(--gold-300);
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(132px, 1fr));
  gap: 10px;
  margin: 0;
}

.summary-item {
  padding: 12px 14px;
  border-radius: 14px;
  background: rgba(0, 0, 0, 0.2);
  border: 1px solid rgba(255, 214, 160, 0.12);
}

.summary-item dt {
  font-size: 11px;
  letter-spacing: 0.5px;
  color: rgba(255, 226, 200, 0.6);
}

.summary-item dd {
  margin: 6px 0 0;
  font-size: 16px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: var(--gold-300);
}

.btn-again {
  align-self: flex-start;
  padding: 11px 26px;
  border: none;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 1px;
  color: #4a0d0d;
  background: linear-gradient(140deg, #ffe7b0, #f0b74a 65%, #e08f2c);
  box-shadow: 0 10px 24px rgba(240, 183, 74, 0.28);
  cursor: pointer;
  transition: transform 0.15s ease;
}

.btn-again:hover {
  transform: translateY(-1px);
}
</style>
