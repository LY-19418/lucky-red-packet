<script setup lang="ts">
import { computed } from 'vue'
import type { FairnessResult } from '@/types'

const props = defineProps<{ result: FairnessResult }>()

const theory = computed(() => 1 / props.result.count)

const rows = computed(() =>
  props.result.wins.map((wins, index) => {
    const actual = wins / props.result.rounds
    return {
      position: index + 1,
      wins,
      actual,
      error: actual - theory.value,
    }
  }),
)

/** 柱子高度基准：取实际概率与理论概率的较大值留出余量，避免柱子顶出绘图区 */
const scale = computed(() => {
  const maxActual = Math.max(...rows.value.map((row) => row.actual), theory.value)
  return maxActual * 1.15
})

const theoryHeight = computed(() => `${(theory.value / scale.value) * 100}%`)

function barHeight(actual: number): string {
  return `${(actual / scale.value) * 100}%`
}

function formatPercent(value: number): string {
  return `${(value * 100).toFixed(2)}%`
}

function formatError(value: number): string {
  return `${value >= 0 ? '+' : ''}${(value * 100).toFixed(2)} pp`
}
</script>

<template>
  <section class="chart">
    <header class="chart-head">
      <div>
        <h2>各位置成为手气最佳的概率</h2>
        <p>{{ result.rounds.toLocaleString('zh-CN') }} 轮 × {{ result.count }} 个红包</p>
      </div>
      <div class="legend">
        <span class="legend-item"><i class="dot dot--bar"></i>实际概率</span>
        <span class="legend-item"><i class="dot dot--line"></i>理论概率 {{ formatPercent(theory) }}</span>
      </div>
    </header>

    <div class="plot-scroll">
      <div class="plot">
        <div class="plot-area">
          <div class="theory-line" :style="{ bottom: theoryHeight }">
            <span>{{ formatPercent(theory) }}</span>
          </div>
          <div
            v-for="row in rows"
            :key="row.position"
            class="bar-col"
            :title="`第 ${row.position} 人：${row.wins} 次 / ${formatPercent(row.actual)}`"
          >
            <div class="bar" :style="{ height: barHeight(row.actual) }"></div>
          </div>
        </div>
        <div class="axis">
          <span v-for="row in rows" :key="row.position" class="axis-label">{{ row.position }}</span>
        </div>
      </div>
    </div>

    <div class="table-scroll">
      <table>
        <thead>
          <tr>
            <th scope="col">领取位置</th>
            <th scope="col">成为最佳次数</th>
            <th scope="col">实际概率</th>
            <th scope="col">理论概率</th>
            <th scope="col">误差</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in rows" :key="row.position">
            <th scope="row">第 {{ row.position }} 人</th>
            <td>{{ row.wins.toLocaleString('zh-CN') }}</td>
            <td>{{ formatPercent(row.actual) }}</td>
            <td>{{ formatPercent(theory) }}</td>
            <td :class="row.error >= 0 ? 'error-up' : 'error-down'">{{ formatError(row.error) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<style scoped>
.chart {
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: clamp(18px, 2.4vw, 26px);
  border-radius: 24px;
  background: rgba(255, 245, 235, 0.05);
  border: 1px solid rgba(255, 214, 160, 0.16);
  box-shadow: var(--shadow-card);
}

.chart-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.chart-head h2 {
  margin: 0;
  font-size: 16px;
  letter-spacing: 1px;
}

.chart-head p {
  margin: 6px 0 0;
  font-size: 12px;
  color: var(--text-muted);
}

.legend {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
  font-size: 12px;
  color: var(--text-muted);
}

.legend-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.dot {
  width: 10px;
  height: 10px;
  border-radius: 3px;
}

.dot--bar {
  background: linear-gradient(180deg, #ffe7b0, #f0b74a);
}

.dot--line {
  height: 2px;
  border-radius: 0;
  background: repeating-linear-gradient(90deg, rgba(255, 226, 170, 0.9) 0 4px, transparent 4px 8px);
}

.plot-scroll {
  overflow-x: auto;
  padding: 6px 2px 2px;
}

.plot {
  width: max-content;
  min-width: 100%;
}

.plot-area {
  position: relative;
  display: flex;
  align-items: flex-end;
  gap: 6px;
  height: 240px;
  padding: 10px 4px 0;
  border-bottom: 1px solid rgba(255, 214, 160, 0.18);
}

.theory-line {
  position: absolute;
  left: 0;
  right: 0;
  border-top: 1px dashed rgba(255, 226, 170, 0.55);
  pointer-events: none;
}

.theory-line span {
  position: absolute;
  right: 0;
  top: -18px;
  font-size: 10px;
  color: rgba(255, 226, 170, 0.7);
}

.bar-col {
  flex: 1 0 26px;
  min-width: 26px;
  height: 100%;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.bar {
  width: 100%;
  max-width: 48px;
  min-height: 2px;
  border-radius: 6px 6px 2px 2px;
  background: linear-gradient(180deg, #ffe7b0, #f0b74a 75%, #d9912f);
  box-shadow: 0 4px 14px rgba(240, 183, 74, 0.25);
}

.axis {
  display: flex;
  gap: 6px;
  padding: 8px 4px 0;
}

.axis-label {
  flex: 1 0 26px;
  min-width: 26px;
  text-align: center;
  font-size: 11px;
  color: rgba(255, 226, 200, 0.55);
}

.table-scroll {
  max-height: 320px;
  overflow: auto;
  border-radius: 14px;
  border: 1px solid rgba(255, 214, 160, 0.14);
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

thead th {
  position: sticky;
  top: 0;
  z-index: 1;
  padding: 10px 12px;
  text-align: left;
  font-size: 12px;
  font-weight: 500;
  color: var(--text-muted);
  background: #3a0a0a;
  white-space: nowrap;
}

tbody th,
tbody td {
  padding: 9px 12px;
  text-align: left;
  font-weight: 400;
  border-top: 1px solid rgba(255, 214, 160, 0.08);
  font-variant-numeric: tabular-nums;
}

tbody th {
  color: var(--text-muted);
  white-space: nowrap;
}

tbody td {
  color: var(--text-primary);
}

.error-up {
  color: #ffc978;
}

.error-down {
  color: #8fd6b4;
}

@media (max-width: 520px) {
  thead th {
    padding: 8px 7px;
    font-size: 11px;
  }

  tbody th,
  tbody td {
    padding: 8px 7px;
    font-size: 12px;
  }
}
</style>
