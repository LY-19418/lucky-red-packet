<script setup lang="ts">
import { computed, ref } from 'vue'
import LuckyBest from '@/components/LuckyBest.vue'
import RedPacketItem from '@/components/RedPacketItem.vue'
import RedPacketSettingsPanel from '@/components/RedPacketSettingsPanel.vue'
import ResultSummary from '@/components/ResultSummary.vue'
import type { RedPacket, RedPacketSettings, SimulationOutcome, SimulationSummary } from '@/types'
import { buildGrabTimes } from '@/utils/grabTimeline'
import { formatCents } from '@/utils/money'
import { drawRedPackets } from '@/core/redPacket'

const outcome = ref<SimulationOutcome | null>(null)
const settings = ref<RedPacketSettings | null>(null)
const grabTimes = ref<number[]>([])
const errorMessage = ref('')

const packets = computed<RedPacket[]>(() => {
  if (!outcome.value) {
    return []
  }
  const { amounts, luckyIndex } = outcome.value
  return amounts.map((amount, index) => ({
    order: index + 1,
    amount,
    isLuckyBest: index === luckyIndex,
    grabbedAt: grabTimes.value[index] as number,
  }))
})

const summary = computed<SimulationSummary | null>(() => {
  const data = outcome.value
  const config = settings.value
  if (!data || !config) {
    return null
  }

  const amounts = data.amounts
  return {
    total: config.total,
    count: config.count,
    claimed: amounts.length,
    luckyOrder: data.luckyIndex + 1,
    luckyAmount: amounts[data.luckyIndex] as number,
    maxAmount: Math.max(...amounts),
    minAmount: Math.min(...amounts),
    averageAmount: config.total / config.count,
  }
})

function handleStart(value: RedPacketSettings): void {
  errorMessage.value = ''
  try {
    const startedAt = Date.now()
    // 开奖逻辑在工具层完成，页面只负责展示
    const next = drawRedPackets(value.total, value.count)
    outcome.value = next
    grabTimes.value = buildGrabTimes(startedAt, next.amounts.length)
    settings.value = value
  } catch (error) {
    outcome.value = null
    settings.value = null
    grabTimes.value = []
    errorMessage.value = error instanceof Error ? error.message : '开奖失败，请重试'
  }
}

function handleReset(): void {
  outcome.value = null
  settings.value = null
  grabTimes.value = []
  errorMessage.value = ''
}

function handleAgain(): void {
  if (settings.value) {
    handleStart(settings.value)
  }
}
</script>

<template>
  <div class="home">
    <div class="home-intro">
      <h1>拼手气红包</h1>
      <p>输入总金额与个数，看看每个位置能抢到多少</p>
    </div>

    <div class="home-grid">
      <RedPacketSettingsPanel
        :has-result="packets.length > 0"
        @start="handleStart"
        @reset="handleReset"
      />

      <section class="stage">
        <p v-if="errorMessage" class="stage-alert">{{ errorMessage }}</p>

        <div v-if="!packets.length && !errorMessage" class="stage-empty">
          <span class="empty-icon">福</span>
          <p>还没有开奖</p>
          <small>设置金额和个数后点击「开始抢红包」</small>
        </div>

        <template v-else-if="packets.length">
          <header class="stage-head">
            <span>共 {{ packets.length }} 个红包</span>
            <span v-if="settings">总金额 {{ formatCents(settings.total) }} 元</span>
          </header>

          <LuckyBest
            v-if="summary"
            :order="summary.luckyOrder"
            :amount="summary.luckyAmount"
          />

          <p class="list-caption">
            按领取顺序排列，时间为该人抢到红包的模拟时刻（精确到毫秒）
          </p>

          <ul class="packet-list">
            <RedPacketItem v-for="packet in packets" :key="packet.order" :packet="packet" />
          </ul>

          <ResultSummary v-if="summary" :summary="summary" @again="handleAgain" />
        </template>
      </section>
    </div>
  </div>
</template>

<style scoped>
.home {
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
  max-width: 1120px;
  margin: 0 auto;
}

.home-intro h1 {
  margin: 0;
  font-size: clamp(24px, 3.4vw, 34px);
  letter-spacing: 2px;
  background: linear-gradient(120deg, #ffe9bb, #f0b74a 70%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.home-intro p {
  margin: 8px 0 0;
  font-size: 14px;
  color: var(--text-muted);
}

.home-grid {
  display: grid;
  grid-template-columns: minmax(300px, 360px) minmax(0, 1fr);
  gap: 20px;
  align-items: start;
}

.stage {
  display: flex;
  flex-direction: column;
  gap: 18px;
  min-height: 460px;
  padding: clamp(18px, 2.4vw, 26px);
  border-radius: 24px;
  background: rgba(255, 245, 235, 0.05);
  border: 1px solid rgba(255, 214, 160, 0.14);
  box-shadow: var(--shadow-card);
  backdrop-filter: blur(10px);
}

.stage-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  font-size: 13px;
  color: var(--text-muted);
}

.stage-alert {
  margin: 0;
  padding: 12px 14px;
  border-radius: 14px;
  font-size: 13px;
  color: #ffb3b3;
  background: rgba(180, 30, 30, 0.25);
  border: 1px solid rgba(255, 120, 120, 0.35);
}

.stage-empty {
  margin: auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  text-align: center;
  color: rgba(255, 226, 200, 0.55);
}

.empty-icon {
  display: grid;
  place-items: center;
  width: 72px;
  height: 72px;
  border-radius: 50%;
  font-size: 26px;
  color: rgba(240, 183, 74, 0.85);
  border: 1px dashed rgba(240, 183, 74, 0.45);
  background: rgba(240, 183, 74, 0.08);
}

.stage-empty p {
  margin: 0;
  font-size: 15px;
  color: var(--text-muted);
}

.stage-empty small {
  font-size: 12px;
}

.list-caption {
  margin: -6px 0 0;
  font-size: 12px;
  color: rgba(255, 226, 200, 0.5);
}

.packet-list {
  display: flex;
  flex-direction: column;
  margin: 0;
  padding: 0;
  max-height: min(60vh, 560px);
  overflow-y: auto;
  list-style: none;
  border-top: 1px solid rgba(255, 214, 160, 0.1);
}

@media (max-width: 860px) {
  .home-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
