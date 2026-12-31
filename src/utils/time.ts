/** 把毫秒时间戳格式化为「时:分:秒.毫秒」，例如 20:14:32.145 */
export function formatGrabTime(timestamp: number): string {
  const date = new Date(timestamp)
  const pad = (value: number, length = 2): string => String(value).padStart(length, '0')

  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}.${pad(
    date.getMilliseconds(),
    3,
  )}`
}
