<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import FairnessChart from '@/components/FairnessChart.vue'
import type {
  FairnessProgress,
  FairnessResult,
  FairnessWorkerRequest,
  FairnessWorkerResponse,
} from '@/types'
import { MAX_PACKET_COUNT } from '@/utils/validation'

type Status = 'idle' | 'running' | 'done'

const ROUND_OPTIONS = [1_000, 10_000, 100_000]

const rounds = ref(10_000)
const countText = ref('10')
const status = ref<Status>('idle')
const progress = ref<FairnessProgress | null>(null)
const result = ref<FairnessResult | null>(null)
const errorMessage = ref('')

let worker: Worker | null = null

const running = computed(() => status.value === 'running')
const percent = computed(() => {
  if (!progress.value) {
    return 0
  }
  return Math.min(100, Math.floor((progress.value.completed / progress.value.rounds) * 100))
})

function stopWorker(): void {
  if (worker) {
    worker.terminate()
    worker = null
  }
}

function start(): void {
  if (running.value) {
    return
  }

  const text = countText.value.trim()
  if (!/^\d+$/.test(text) || Number(text) < 1 || Number(text) > MAX_PACKET_COUNT) {
    errorMessage.value = `每轮红包个数需为 1 ~ ${MAX_PACKET_COUNT} 的整数`
    return
  }

  const count = Number(text)
  errorMessage.value = ''
  result.value = null
  status.value = 'running'
  progress.value = { completed: 0, rounds: rounds.value }

  try {
    worker = new Worker(new URL('../workers/fairness.worker.ts', import.meta.url), {
      type: 'module',
    })
  } catch {
    errorMessage.value = '当前浏览器无法启动 Web Worker，请更换浏览器'
    status.value = 'idle'
    progress.value = null
    return
  }

  worker.onmessage = (event: MessageEvent<FairnessWorkerResponse>) => {
    const data = event.data
    if (data.type === 'progress') {
      progress.value = data.progress
      return
    }
    if (data.type === 'done') {
      result.value = data.result
      progress.value = { completed: data.result.rounds, rounds: data.result.rounds }
      status.value = 'done'
      stopWorker()
      return
    }
    errorMessage.value = data.message
    status.value = 'idle'
    progress.value = null
    stopWorker()
  }

  worker.onerror = (event: ErrorEvent) => {
    errorMessage.value = event.message || '模拟失败，请重试'
    status.value = 'idle'
    progress.value = null
    stopWorker()
  }

  const request: FairnessWorkerRequest = { type: 'start', rounds: rounds.value, count }
  worker.postMessage(request)
}

function cancel(): void {
  stopWorker()
  progress.value = null
  status.value = result.value ? 'done' : 'idle'
}

function reset(): void {
  result.value = null
  errorMessage.value = ''
  progress.value = null
  status.value = 'idle'
}

onBeforeUnmount(stopWorker)
</script>

<template>
  <div class="lab">
    <div class="lab-intro">
      <h1>公平性实验室</h1>
      <p>重复真实模拟，验证每个领取位置成为手气最佳的概率是否相同</p>
    </div>

    <section class="lab-controls">
      <div class="control">
        <span class="control-label">模拟轮数</span>
        <div class="rounds-group" role="group" aria-label="模拟轮数">
          <button
            v-for="option in ROUND_OPTIONS"
            :key="option"
            type="button"
            class="rounds-btn"
            :class="{ 'rounds-btn--active': rounds === option }"
            :disabled="running"
            @click="rounds = option"
          >
            {{ option.toLocaleString('zh-CN') }}
          </button>
        </div>
      </div>

      <div class="control">
        <label class="control-label" for="lab-count">每轮红包个数</label>
        <div class="count-shell">
          <input
            id="lab-count"
            v-model="countText"
            type="text"
            inputmode="numeric"
            autocomplete="off"
            :disabled="running"
          />
          <span class="unit">个</span>
        </div>
        <span class="control-hint">1 ~ {{ MAX_PACKET_COUNT }}</span>
      </div>

      <div class="control-actions">
        <button class="btn-run" type="button" :disabled="running" @click="start">
          {{ running ? '模拟中…' : result ? '重新实验' : '开始实验' }}
        </button>
        <button v-if="running" class="btn-cancel" type="button" @click="cancel">取消</button>
        <button
          v-else-if="result"
          class="btn-cancel"
          type="button"
          @click="reset"
        >
          清空数据
        </button>
      </div>

      <p v-if="errorMessage" class="lab-error">{{ errorMessage }}</p>

      <div v-if="running" class="progress">
        <div class="progress-head">
          <span>
            正在模拟 {{ (progress?.completed ?? 0).toLocaleString('zh-CN') }} /
            {{ (progress?.rounds ?? rounds).toLocaleString('zh-CN') }} 轮
          </span>
          <span>{{ percent }}%</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" :style="{ width: `${percent}%` }"></div>
        </div>
      </div>
    </section>

    <div v-if="result" class="lab-result">
      <FairnessChart :result="result" />
      <p class="result-meta">
        完成 {{ result.rounds.toLocaleString('zh-CN') }} 轮真实模拟，耗时
        {{ result.elapsedMs.toLocaleString('zh-CN') }} ms，未使用任何预设数据。
      </p>
    </div>

    <div v-else-if="!running" class="lab-empty">
      <span class="empty-icon">率</span>
      <p>还没有实验数据</p>
      <small>选择轮数与每轮红包个数后点击「开始实验」</small>
    </div>
  </div>
</template>

<style scoped>
.lab {
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
  max-width: 1120px;
  margin: 0 auto;
}

.lab-intro h1 {
  margin: 0;
  font-size: clamp(24px, 3.4vw, 34px);
  letter-spacing: 2px;
  background: linear-gradient(120deg, #ffe9bb, #f0b74a 70%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.lab-intro p {
  margin: 8px 0 0;
  font-size: 14px;
  color: var(--text-muted);
}

.lab-controls {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: clamp(18px, 2.4vw, 26px);
  border-radius: 24px;
  background: linear-gradient(160deg, rgba(120, 20, 20, 0.72), rgba(61, 11, 11, 0.86));
  border: 1px solid rgba(255, 214, 160, 0.18);
  box-shadow: var(--shadow-card);
}

.control {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.control-label {
  min-width: 96px;
  font-size: 13px;
  color: var(--text-muted);
}

.rounds-group {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.rounds-btn {
  padding: 9px 18px;
  border-radius: 12px;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  color: var(--text-muted);
  background: rgba(255, 245, 235, 0.06);
  border: 1px solid rgba(255, 214, 160, 0.22);
  cursor: pointer;
  transition: color 0.2s ease, background 0.2s ease, border-color 0.2s ease;
}

.rounds-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.rounds-btn--active {
  color: #4a0d0d;
  font-weight: 700;
  background: linear-gradient(140deg, #ffe7b0, #f0b74a);
  border-color: transparent;
}

.count-shell {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 12px;
  width: 120px;
  border-radius: 12px;
  background: rgba(255, 245, 235, 0.06);
  border: 1px solid rgba(255, 214, 160, 0.22);
}

.count-shell:focus-within {
  border-color: rgba(240, 183, 74, 0.75);
  box-shadow: 0 0 0 3px rgba(240, 183, 74, 0.18);
}

.count-shell input {
  width: 100%;
  padding: 10px 0;
  border: none;
  outline: none;
  background: transparent;
  color: var(--text-primary);
  font-size: 15px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.unit,
.control-hint {
  font-size: 12px;
  color: var(--text-muted);
}

.control-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.btn-run {
  padding: 12px 26px;
  border: none;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 1px;
  color: #4a0d0d;
  background: linear-gradient(140deg, #ffe7b0, #f0b74a 65%, #e08f2c);
  box-shadow: 0 12px 26px rgba(240, 183, 74, 0.3);
  cursor: pointer;
}

.btn-run:disabled {
  opacity: 0.55;
  cursor: not-allowed;
  box-shadow: none;
}

.btn-cancel {
  padding: 12px 20px;
  border-radius: 12px;
  font-size: 13px;
  color: var(--text-primary);
  background: rgba(255, 245, 235, 0.07);
  border: 1px solid rgba(255, 214, 160, 0.25);
  cursor: pointer;
}

.lab-error {
  margin: 0;
  padding: 10px 14px;
  border-radius: 12px;
  font-size: 13px;
  color: #ffb3b3;
  background: rgba(180, 30, 30, 0.25);
  border: 1px solid rgba(255, 120, 120, 0.35);
}

.progress {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.progress-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  font-size: 12px;
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
}

.progress-track {
  height: 8px;
  border-radius: 999px;
  overflow: hidden;
  background: rgba(255, 245, 235, 0.1);
}

.progress-fill {
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #f0b74a, #ffe7b0);
  transition: width 0.2s ease;
}

.lab-result {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.result-meta {
  margin: 0;
  font-size: 12px;
  color: rgba(255, 226, 200, 0.55);
}

.lab-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 60px 20px;
  text-align: center;
  border-radius: 24px;
  background: rgba(255, 245, 235, 0.04);
  border: 1px dashed rgba(255, 214, 160, 0.22);
  color: rgba(255, 226, 200, 0.55);
}

.empty-icon {
  display: grid;
  place-items: center;
  width: 72px;
  height: 72px;
  border-radius: 50%;
  font-size: 24px;
  color: rgba(240, 183, 74, 0.85);
  border: 1px dashed rgba(240, 183, 74, 0.45);
  background: rgba(240, 183, 74, 0.08);
}

.lab-empty p {
  margin: 0;
  font-size: 15px;
  color: var(--text-muted);
}

.lab-empty small {
  font-size: 12px;
}
</style>
