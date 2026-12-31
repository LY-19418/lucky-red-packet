<script setup lang="ts">
import { computed, ref } from 'vue'
import type { RedPacketSettings } from '@/types'
import { formatCents } from '@/utils/money'
import { MAX_PACKET_COUNT, validateRedPacketInput } from '@/utils/validation'

const props = withDefaults(
  defineProps<{
    /** 开奖进行中，禁用输入 */
    busy?: boolean
    /** 是否已有结果，用于显示「重新开始」 */
    hasResult?: boolean
  }>(),
  { busy: false, hasResult: false },
)

const emit = defineEmits<{
  start: [settings: RedPacketSettings]
  reset: []
}>()

const totalText = ref('100')
const countText = ref('10')
const submitted = ref(false)

const validation = computed(() => validateRedPacketInput(totalText.value, countText.value))
const errorMessage = computed(() => (validation.value.ok ? '' : validation.value.message))
const showError = computed(() => submitted.value && !validation.value.ok)

const preview = computed(() => {
  if (!validation.value.ok) {
    return ''
  }
  const { total, count } = validation.value.value
  const average = formatCents(total / count)
  return `共 ${total} 分 · 平均每个约 ${average} 元`
})

function submit(): void {
  submitted.value = true
  if (!validation.value.ok) {
    return
  }
  emit('start', validation.value.value)
}

function handleReset(): void {
  submitted.value = false
  emit('reset')
}

function onTotalInput(event: Event): void {
  totalText.value = (event.target as HTMLInputElement).value
}

function onCountInput(event: Event): void {
  countText.value = (event.target as HTMLInputElement).value
}
</script>

<template>
  <section class="settings">
    <header class="settings-head">
      <h2>红包设置</h2>
      <p>二倍均值算法 + Fisher-Yates 洗牌</p>
    </header>

    <div class="field">
      <label class="field-label" for="total-amount">红包总金额</label>
      <div class="input-shell" :class="{ 'input-shell--error': showError }">
        <input
          id="total-amount"
          :value="totalText"
          type="text"
          inputmode="decimal"
          autocomplete="off"
          placeholder="例如 100"
          :disabled="props.busy"
          @input="onTotalInput"
          @keyup.enter="submit"
        />
        <span class="unit">元</span>
      </div>
    </div>

    <div class="field">
      <label class="field-label" for="packet-count">红包个数</label>
      <div class="input-shell" :class="{ 'input-shell--error': showError }">
        <input
          id="packet-count"
          :value="countText"
          type="text"
          inputmode="numeric"
          autocomplete="off"
          :placeholder="`1 ~ ${MAX_PACKET_COUNT}`"
          :disabled="props.busy"
          @input="onCountInput"
          @keyup.enter="submit"
        />
        <span class="unit">个</span>
      </div>
    </div>

    <p class="feedback" :class="{ 'feedback--error': showError }">
      {{ showError ? errorMessage : preview || '输入金额与个数后开始抢红包' }}
    </p>

    <div class="actions">
      <button class="btn btn--primary" type="button" :disabled="props.busy" @click="submit">
        {{ props.busy ? '开奖中…' : '开始抢红包' }}
      </button>
      <button
        class="btn btn--ghost"
        type="button"
        :disabled="props.busy || !props.hasResult"
        @click="handleReset"
      >
        重新开始
      </button>
    </div>

    <footer class="algorithm-note">
      <strong>算法说明</strong>
      <p>
        每人可领金额上界为「剩余金额 ÷ 剩余人数 × 2」，并为后续每人预留 1 分；生成后再整体洗牌，让金额与抢的先后顺序无关。
      </p>
    </footer>
  </section>
</template>

<style scoped>
.settings {
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: clamp(20px, 2.4vw, 28px);
  border-radius: 24px;
  background: linear-gradient(160deg, rgba(120, 20, 20, 0.72), rgba(61, 11, 11, 0.86));
  border: 1px solid rgba(255, 214, 160, 0.18);
  box-shadow: var(--shadow-card);
  backdrop-filter: blur(14px);
}

.settings-head h2 {
  margin: 0;
  font-size: 19px;
  letter-spacing: 1px;
}

.settings-head p {
  margin: 6px 0 0;
  font-size: 12px;
  color: var(--gold-300);
  opacity: 0.85;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.field-label {
  font-size: 13px;
  color: var(--text-muted);
}

.input-shell {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 14px;
  border-radius: 14px;
  background: rgba(255, 245, 235, 0.06);
  border: 1px solid rgba(255, 214, 160, 0.22);
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.input-shell:focus-within {
  border-color: rgba(240, 183, 74, 0.75);
  box-shadow: 0 0 0 3px rgba(240, 183, 74, 0.18);
}

.input-shell--error {
  border-color: rgba(255, 120, 120, 0.65);
}

.input-shell input {
  flex: 1;
  min-width: 0;
  padding: 13px 0;
  border: none;
  outline: none;
  background: transparent;
  color: var(--text-primary);
  font-size: 17px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.input-shell input::placeholder {
  color: rgba(255, 226, 200, 0.35);
  font-weight: 400;
}

.input-shell input:disabled {
  opacity: 0.6;
}

.unit {
  font-size: 13px;
  color: var(--text-muted);
}

.feedback {
  margin: -4px 0 0;
  min-height: 18px;
  font-size: 12px;
  color: rgba(255, 226, 200, 0.6);
}

.feedback--error {
  color: #ff9b9b;
}

.actions {
  display: grid;
  grid-template-columns: 1.4fr 1fr;
  gap: 10px;
}

.btn {
  padding: 13px 16px;
  border: none;
  border-radius: 14px;
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 1px;
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.2s ease, opacity 0.2s ease;
}

.btn:disabled {
  cursor: not-allowed;
  opacity: 0.45;
  box-shadow: none;
}

.btn--primary {
  color: #4a0d0d;
  background: linear-gradient(140deg, #ffe7b0, #f0b74a 65%, #e08f2c);
  box-shadow: 0 12px 26px rgba(240, 183, 74, 0.32);
}

.btn--primary:not(:disabled):hover {
  transform: translateY(-1px);
}

.btn--ghost {
  color: var(--text-primary);
  background: rgba(255, 245, 235, 0.07);
  border: 1px solid rgba(255, 214, 160, 0.25);
}

.btn--ghost:not(:disabled):hover {
  background: rgba(255, 245, 235, 0.12);
}

.algorithm-note {
  padding: 14px;
  border-radius: 16px;
  font-size: 12px;
  line-height: 1.7;
  color: rgba(255, 226, 200, 0.66);
  background: rgba(0, 0, 0, 0.18);
  border: 1px dashed rgba(255, 214, 160, 0.2);
}

.algorithm-note strong {
  display: block;
  margin-bottom: 4px;
  color: var(--gold-300);
  font-size: 12px;
  letter-spacing: 1px;
}

.algorithm-note p {
  margin: 0;
}

@media (max-width: 560px) {
  .actions {
    grid-template-columns: 1fr;
  }
}
</style>
