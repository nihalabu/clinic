import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../../lib/supabase'
import { generateTimeSlots, formatSlotDisplay, isSlotInPast } from '../../utils/slots'
import type { ClinicSettings } from '../../lib/database.types'

export type SlotStatus = 'available' | 'booked' | 'past'

export interface SlotInfo {
  value: string     // "HH:MM"
  display: string   // "9:00 AM"
  status: SlotStatus
}

const FALLBACK_SETTINGS: ClinicSettings = {
  id: '',
  slot_duration_minutes: 30,
  working_hours_start: '09:00:00',
  working_hours_end: '18:00:00',
  working_days: [1, 2, 3, 4, 5, 6],
}

/**
 * Shared hook: given a date string (YYYY-MM-DD), returns the list of
 * time slots with availability status, and a loading flag.
 * Pass an optional excludeBookingId to exclude a specific booking
 * from the booked set (useful when editing an existing booking).
 */
export function useSlots(date: string, excludeBookingId?: string) {
  const [slots, setSlots] = useState<SlotInfo[]>([])
  const [loading, setLoading] = useState(false)
  const [settings, setSettings] = useState<ClinicSettings | null>(null)

  // Fetch clinic settings once
  useEffect(() => {
    supabase
      .from('clinic_settings')
      .select('*')
      .limit(1)
      .single()
      .then(({ data, error }) => {
        if (error) console.error('[useSlots] clinic_settings fetch failed:', error)
        if (data) setSettings(data)
      })
  }, [])

  const fetchSlots = useCallback(async () => {
    if (!date) { setSlots([]); return }

    const activeSettings = settings ?? FALLBACK_SETTINGS
    setLoading(true)

    let bookedSet = new Set<string>()

    try {
      const { data: bookedData, error } = await supabase.rpc('get_booked_slots', {
        booking_date: date,
      })
      if (error) {
        console.error('[useSlots] get_booked_slots failed:', error)
      } else {
        bookedSet = new Set(
          (bookedData ?? []).map((r) => r.time_slot.slice(0, 5))
        )
      }
    } catch (err) {
      console.error('[useSlots] unexpected error:', err)
    }

    const allSlots = generateTimeSlots(
      activeSettings.working_hours_start.slice(0, 5),
      activeSettings.working_hours_end.slice(0, 5),
      activeSettings.slot_duration_minutes
    )

    setSlots(
      allSlots.map((slot) => ({
        value: slot,
        display: formatSlotDisplay(slot),
        status: bookedSet.has(slot)
          ? 'booked'
          : isSlotInPast(date, slot)
          ? 'past'
          : 'available',
      }))
    )

    setLoading(false)
  }, [date, settings, excludeBookingId])

  useEffect(() => {
    fetchSlots()
  }, [fetchSlots])

  return { slots, loading, refetch: fetchSlots }
}
