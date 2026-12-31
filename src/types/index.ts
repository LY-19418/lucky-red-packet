/** 金额单位：分。全部金额计算均使用整数分，避免浮点误差。 */
export type Cent = number

/** 用户输入的合法化后的红包参数 */
export interface RedPacketSettings {
  /** 红包总金额（分） */
  total: Cent
  /** 红包个数 */
  count: number
}

/** 单个已揭晓的红包 */
export interface RedPacket {
  /** 领取顺序，从 1 开始 */
  order: number
  /** 金额（分） */
  amount: Cent
  /** 是否手气最佳 */
  isLuckyBest: boolean
  /** 抢到时间（毫秒时间戳，仅用于展示先后顺序） */
  grabbedAt: number
}

/** 一次开奖的原始结果 */
export interface SimulationOutcome {
  /** 洗牌后按领取顺序排列的金额（分） */
  amounts: Cent[]
  /** 手气最佳所在的领取顺序下标（0 起） */
  luckyIndex: number
}

/** 全部揭晓后的汇总数据 */
export interface SimulationSummary {
  /** 红包总金额（分） */
  total: Cent
  /** 红包总数量 */
  count: number
  /** 已领取数量 */
  claimed: number
  /** 手气最佳领取者序号（1 起） */
  luckyOrder: number
  /** 手气最佳金额（分） */
  luckyAmount: Cent
  /** 最大金额（分） */
  maxAmount: Cent
  /** 最小金额（分） */
  minAmount: Cent
  /** 平均金额（分，可能为小数） */
  averageAmount: number
}

/** 公平性实验参数 */
export interface FairnessExperimentOptions {
  /** 模拟轮数 */
  rounds: number
  /** 每轮红包个数 */
  count: number
}

/** 公平性实验进度（Worker 向主线程推送） */
export interface FairnessProgress {
  /** 已完成的轮数 */
  completed: number
  /** 总轮数 */
  rounds: number
}

/** 主线程发给 Worker 的实验请求 */
export interface FairnessWorkerRequest {
  type: 'start'
  rounds: number
  count: number
}

/** Worker 回传给主线程的消息 */
export type FairnessWorkerResponse =
  | { type: 'progress'; progress: FairnessProgress }
  | { type: 'done'; result: FairnessResult }
  | { type: 'error'; message: string }

/** 公平性实验结果 */
export interface FairnessResult {
  /** 模拟轮数 */
  rounds: number
  /** 每轮红包个数 */
  count: number
  /** 每个领取位置成为手气最佳的次数，下标 0 表示第 1 人 */
  wins: number[]
  /** 实验耗时（毫秒） */
  elapsedMs: number
}
