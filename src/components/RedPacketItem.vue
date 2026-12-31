<script setup lang="ts">
import { computed } from 'vue'
import type { RedPacket } from '@/types'
import { formatCents } from '@/utils/money'
import { formatGrabTime } from '@/utils/time'

const props = defineProps<{ packet: RedPacket }>()

const amountText = computed(() => formatCents(props.packet.amount))
const timeText = computed(() => formatGrabTime(props.packet.grabbedAt))
</script>

<template>
  <li class="packet-row" :class="{ 'packet-row--lucky': packet.isLuckyBest }">
    <span class="packet-index" aria-hidden="true">{{ packet.order }}</span>
    <span class="packet-name">第 {{ packet.order }} 人</span>
    <span class="packet-time">{{ timeText }}</span>
    <span class="packet-right">
      <span v-if="packet.isLuckyBest" class="lucky-badge">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 8l4 3 5-7 5 7 4-3-2 11H5L3 8z" fill="currentColor" />
        </svg>
        手气最佳
      </span>
      <span class="packet-amount">
        {{ amountText }}
        <small>元</small>
      </span>
    </span>
  </li>
</template>

<style scoped>
.packet-row {
  display: grid;
  grid-template-columns: 30px minmax(0, 1fr) auto;
  grid-template-areas:
    'index name amount'
    'index time amount';
  column-gap: 12px;
  row-gap: 2px;
  align-items: center;
  padding: 11px 10px;
  border-bottom: 1px solid rgba(255, 214, 160, 0.1);
  transition: background 0.2s ease;
}

.packet-row:last-child {
  border-bottom: none;
}

.packet-row:hover {
  background: rgba(255, 245, 235, 0.05);
}

.packet-index {
  grid-area: index;
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  color: rgba(255, 226, 200, 0.72);
  background: rgba(255, 245, 235, 0.07);
}

.packet-name {
  grid-area: name;
  font-size: 14px;
  color: var(--text-primary);
}

.packet-time {
  grid-area: time;
  font-size: 12px;
  letter-spacing: 0.4px;
  font-variant-numeric: tabular-nums;
  color: rgba(255, 226, 200, 0.55);
}

.packet-right {
  grid-area: amount;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
}

.packet-amount {
  font-size: 17px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: #ffe7b0;
  white-space: nowrap;
}

.packet-amount small {
  margin-left: 2px;
  font-size: 11px;
  font-weight: 500;
  opacity: 0.65;
}

.lucky-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.5px;
  color: #4a0d0d;
  background: linear-gradient(140deg, #ffe7b0, #f0b74a);
  white-space: nowrap;
}

.lucky-badge svg {
  width: 10px;
  height: 10px;
}

/* 手气最佳整行高亮，不使用方框 */
.packet-row--lucky {
  background: linear-gradient(90deg, rgba(240, 183, 74, 0.16), rgba(240, 183, 74, 0) 72%);
  box-shadow: inset 2px 0 0 rgba(255, 221, 140, 0.9);
}

.packet-row--lucky .packet-index {
  color: #4a0d0d;
  background: linear-gradient(140deg, #ffe7b0, #f0b74a);
}

.packet-row--lucky .packet-amount {
  color: #fff3d6;
}

@media (min-width: 640px) {
  .packet-row {
    grid-template-columns: 34px minmax(0, 1fr) 128px auto;
    grid-template-areas: 'index name time amount';
    row-gap: 0;
    padding: 12px 10px;
  }
}

@media (max-width: 400px) {
  .lucky-badge {
    font-size: 9px;
    padding: 2px 6px;
  }

  .packet-amount {
    font-size: 15px;
  }
}
</style>
