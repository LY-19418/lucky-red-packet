import type { FairnessWorkerRequest, FairnessWorkerResponse } from '@/types'
import { runFairnessSimulation } from '@/core/fairness'

interface WorkerContext {
  postMessage: (message: FairnessWorkerResponse) => void
  onmessage: ((event: MessageEvent<FairnessWorkerRequest>) => void) | null
}

const context = self as unknown as WorkerContext

context.onmessage = (event: MessageEvent<FairnessWorkerRequest>) => {
  const request = event.data
  if (!request || request.type !== 'start') {
    return
  }

  try {
    const result = runFairnessSimulation(
      { rounds: request.rounds, count: request.count },
      (progress) => context.postMessage({ type: 'progress', progress }),
    )
    context.postMessage({ type: 'done', result })
  } catch (error) {
    context.postMessage({
      type: 'error',
      message: error instanceof Error ? error.message : '模拟失败，请重试',
    })
  }
}
