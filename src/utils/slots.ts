/**
 * Generate all possible time slots between startTime and endTime
 * at the given duration interval.
 *
 * @param startTime - "HH:MM" or "HH:MM:SS"  e.g. "09:00"
 * @param endTime   - "HH:MM" or "HH:MM:SS"  e.g. "18:00"
 * @param durationMinutes - slot length in minutes e.g. 30
 * @returns Array of slot strings in "HH:MM" format e.g. ["09:00","09:30",...,"17:30"]
 */
export function generateTimeSlots(
  startTime: string,
  endTime: string,
  durationMinutes: number
): string[] {
  const slots: string[] = []

  const [startH, startM] = startTime.split(':').map(Number)
  const [endH, endM] = endTime.split(':').map(Number)

  let currentMinutes = startH * 60 + startM
  const endMinutes = endH * 60 + endM

  while (currentMinutes < endMinutes) {
    const h = Math.floor(currentMinutes / 60)
    const m = currentMinutes % 60
    slots.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`)
    currentMinutes += durationMinutes
  }

  return slots
}

/**
 * Convert a "HH:MM" slot string to a display label like "9:00 AM" or "2:30 PM".
 */
export function formatSlotDisplay(slot: string): string {
  const [hStr, mStr] = slot.split(':')
  const h = parseInt(hStr, 10)
  const m = mStr
  const period = h < 12 ? 'AM' : 'PM'
  const displayH = h === 0 ? 12 : h > 12 ? h - 12 : h
  return `${displayH}:${m} ${period}`
}

/**
 * Returns true if the given slot (HH:MM) has already passed today.
 * Always returns false for future dates.
 *
 * @param dateStr  - "YYYY-MM-DD"
 * @param slot     - "HH:MM"
 */
export function isSlotInPast(dateStr: string, slot: string): boolean {
  const now = new Date()
  const todayStr = now.toISOString().split('T')[0]
  if (dateStr !== todayStr) return false

  const [h, m] = slot.split(':').map(Number)
  const slotMinutes = h * 60 + m
  const nowMinutes = now.getHours() * 60 + now.getMinutes()
  return slotMinutes <= nowMinutes
}
