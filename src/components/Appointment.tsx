import { useState, useEffect, useCallback } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { motion, AnimatePresence } from 'framer-motion'
import { Phone, Mail, Clock, User, Calendar, MessageSquare, CheckCircle, AlertCircle, Loader2 } from 'lucide-react'
import { CLINIC } from '../utils/constants'
import { fadeInLeft, fadeInRight } from '../utils/animations'
import { supabase } from '../lib/supabase'
import { bookingSchema, type BookingFormValues } from '../lib/bookingSchema'
import { generateTimeSlots, formatSlotDisplay, isSlotInPast } from '../utils/slots'
import type { ClinicSettings } from '../lib/database.types'

// Fallback if clinic_settings fetch fails — keeps slots working regardless
const FALLBACK_SETTINGS: ClinicSettings = {
  id: '',
  slot_duration_minutes: 30,
  working_hours_start: '09:00:00',
  working_hours_end: '18:00:00',
  working_days: [1, 2, 3, 4, 5, 6],
}

// ── Types ────────────────────────────────────────────────────
type SlotStatus = 'available' | 'booked' | 'past' | 'selected'
type FormState = 'idle' | 'submitting' | 'success' | 'error'

interface SlotInfo {
  value: string        // "HH:MM"
  display: string      // "9:00 AM"
  status: SlotStatus
}

// ── Helpers ──────────────────────────────────────────────────
function todayStr(): string {
  return new Date().toISOString().split('T')[0]
}

function formatDateDisplay(dateStr: string): string {
  if (!dateStr) return ''
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
}

// ── Component ────────────────────────────────────────────────
export default function Appointment() {
  const [clinicSettings, setClinicSettings] = useState<ClinicSettings | null>(null)
  const [slots, setSlots] = useState<SlotInfo[]>([])
  const [slotsLoading, setSlotsLoading] = useState(false)
  const [formState, setFormState] = useState<FormState>('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const [confirmedDate, setConfirmedDate] = useState('')
  const [confirmedSlot, setConfirmedSlot] = useState('')

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      name: '',
      phone: '',
      email: '',
      date: '',
      timeSlot: '',
      reason: '',
    },
  })

  const watchedDate = watch('date')
  const watchedSlot = watch('timeSlot')

  // ── Fetch clinic settings on mount ───────────────────────
  useEffect(() => {
    async function fetchSettings() {
      const { data, error } = await supabase
        .from('clinic_settings')
        .select('*')
        .limit(1)
        .single()
      if (error) {
        console.error('[clinic_settings] fetch failed — using fallback defaults:', error)
      }
      if (data) setClinicSettings(data)
    }
    fetchSettings()
  }, [])

  // ── Fetch booked slots whenever date changes ──────────────
  const fetchSlots = useCallback(
    async (date: string) => {
      if (!date) return

      // Use DB settings if loaded, otherwise fall back to defaults
      const settings = clinicSettings ?? FALLBACK_SETTINGS

      setSlotsLoading(true)
      setValue('timeSlot', '')

      let bookedSet = new Set<string>()

      try {
        const { data: bookedData, error } = await supabase.rpc('get_booked_slots', {
          booking_date: date,
        })
        if (error) {
          console.error('[get_booked_slots] RPC failed — showing all slots as available:', error)
        } else {
          bookedSet = new Set(
            (bookedData ?? []).map((r: { time_slot: string }) =>
              r.time_slot.slice(0, 5) // "HH:MM:SS" → "HH:MM"
            )
          )
        }
      } catch (err) {
        console.error('[get_booked_slots] unexpected error:', err)
      }

      const allSlots = generateTimeSlots(
        settings.working_hours_start.slice(0, 5),
        settings.working_hours_end.slice(0, 5),
        settings.slot_duration_minutes
      )

      const slotInfos: SlotInfo[] = allSlots.map((slot) => {
        let status: SlotStatus = 'available'
        if (bookedSet.has(slot)) status = 'booked'
        else if (isSlotInPast(date, slot)) status = 'past'
        return { value: slot, display: formatSlotDisplay(slot), status }
      })

      setSlots(slotInfos)
      setSlotsLoading(false)
    },
    [clinicSettings, setValue]
  )

  useEffect(() => {
    if (watchedDate) {
      fetchSlots(watchedDate)
    } else {
      setSlots([])
    }
  }, [watchedDate, clinicSettings, fetchSlots])

  // ── Handle slot button click ──────────────────────────────
  function selectSlot(slot: SlotInfo) {
    if (slot.status === 'booked' || slot.status === 'past') return
    setValue('timeSlot', slot.value, { shouldValidate: true })
  }

  // ── Form submit ───────────────────────────────────────────
  async function onSubmit(values: BookingFormValues) {
    setFormState('submitting')
    setErrorMessage('')

    try {
      // 1. Upsert patient via secure RPC (bypasses RLS, returns patient uuid)
      const { data: patientId, error: patientError } = await supabase
        .rpc('upsert_patient', { p_name: values.name, p_phone: values.phone })

      if (patientError || !patientId) {
        throw new Error('Could not save patient information. Please try again.')
      }

      // 2. Insert booking
      const { error: bookingError } = await supabase.from('bookings').insert({
        patient_id: patientId,
        date: values.date,
        time_slot: values.timeSlot + ':00', // "HH:MM" → "HH:MM:00"
        reason: values.reason || null,
        source: 'online',
        status: 'pending',
      })

      if (bookingError) {
        // Unique constraint violation = slot was taken between load and submit
        if (bookingError.code === '23505') {
          await fetchSlots(values.date) // refresh slots to show the conflict
          throw new Error(
            'That slot was just taken by someone else. Please choose another time.'
          )
        }
        throw new Error('Booking failed. Please try again or call us directly.')
      }

      // 3. Success
      setConfirmedDate(formatDateDisplay(values.date))
      setConfirmedSlot(formatSlotDisplay(values.timeSlot))
      setFormState('success')
      reset()
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Something went wrong.')
      setFormState('error')
    }
  }

  // ── Slot button style ─────────────────────────────────────
  function slotClassName(slot: SlotInfo): string {
    const base = 'py-2.5 px-1 rounded-xl text-xs font-bold transition-all'
    if (slot.status === 'booked' || slot.status === 'past') {
      return `${base} bg-gray-100 text-gray-400 cursor-not-allowed line-through`
    }
    if (watchedSlot === slot.value) {
      return `${base} bg-[#17A2A8] text-white shadow-md shadow-[#17A2A8]/30 cursor-pointer`
    }
    return `${base} bg-[#E8FBFA] text-[#1A2B3C] hover:bg-[#D0F5F3] cursor-pointer`
  }

  // ── Render ────────────────────────────────────────────────
  return (
    <section id="contact" className="bg-[#E8FBFA] py-16 md:py-24 lg:py-28 scroll-mt-24">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-start">

          {/* Left Column — unchanged from Phase 1 */}
          <motion.div
            variants={fadeInLeft}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
          >
            <p className="text-[#17A2A8] font-bold text-sm tracking-widest uppercase mb-3">
              APPOINTMENT
            </p>
            <h2 className="font-heading text-[#1A2B3C] text-3xl sm:text-4xl md:text-5xl font-extrabold leading-tight mb-6">
              Get in touch to book your first appointment
            </h2>
            <p className="text-[#5A6B7B] text-base md:text-lg leading-relaxed mb-8">
              Ready to take the first step toward a healthier smile? Reach out to
              us to schedule your consultation. We're here to answer your
              questions and find the perfect time for your visit.
            </p>

            <div className="space-y-5">
              <a href={CLINIC.phoneLink} className="flex items-center gap-4 group">
                <div className="w-10 h-10 rounded-full bg-[#17A2A8] text-white flex items-center justify-center shrink-0 shadow-md shadow-[#17A2A8]/20 group-hover:scale-110 transition-transform">
                  <Phone size={18} />
                </div>
                <span className="text-[#1A2B3C] font-bold text-base md:text-lg">{CLINIC.phone}</span>
              </a>

              <a href={`mailto:${CLINIC.email}`} className="flex items-center gap-4 group">
                <div className="w-10 h-10 rounded-full bg-[#17A2A8] text-white flex items-center justify-center shrink-0 shadow-md shadow-[#17A2A8]/20 group-hover:scale-110 transition-transform">
                  <Mail size={18} />
                </div>
                <span className="text-[#1A2B3C] font-bold text-base md:text-lg">{CLINIC.email}</span>
              </a>

              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-[#17A2A8] text-white flex items-center justify-center shrink-0 shadow-md shadow-[#17A2A8]/20">
                  <Clock size={18} />
                </div>
                <span className="text-[#1A2B3C] font-bold text-base md:text-lg">Mon – Sat: 9:00 AM – 6:00 PM</span>
              </div>
            </div>
          </motion.div>

          {/* Right Column — booking form / confirmation */}
          <motion.div
            variants={fadeInRight}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
          >
            <AnimatePresence mode="wait">
              {/* ── Success State ── */}
              {formState === 'success' ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                  className="bg-white rounded-3xl p-7 sm:p-9 shadow-2xl shadow-black/8 border border-gray-100 text-center"
                >
                  <div className="w-16 h-16 rounded-full bg-[#E8FBFA] flex items-center justify-center mx-auto mb-5">
                    <CheckCircle size={36} className="text-[#17A2A8]" />
                  </div>
                  <h3 className="font-heading text-[#1A2B3C] text-2xl font-extrabold mb-3">
                    Appointment Requested!
                  </h3>
                  <p className="text-[#5A6B7B] text-sm leading-relaxed mb-6">
                    Your appointment request for{' '}
                    <span className="font-bold text-[#1A2B3C]">{confirmedDate}</span> at{' '}
                    <span className="font-bold text-[#1A2B3C]">{confirmedSlot}</span> has been
                    received. The clinic will confirm your booking shortly.
                  </p>
                  <button
                    onClick={() => setFormState('idle')}
                    className="w-full bg-[#17A2A8] hover:bg-[#149298] text-white font-extrabold py-3.5 rounded-xl text-sm transition-all duration-200 shadow-lg shadow-[#17A2A8]/30 active:scale-[0.98] cursor-pointer"
                  >
                    Book Another Appointment
                  </button>
                </motion.div>
              ) : (
                /* ── Form State ── */
                <motion.form
                  key="form"
                  onSubmit={handleSubmit(onSubmit)}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="bg-white rounded-3xl p-7 sm:p-9 shadow-2xl shadow-black/8 border border-gray-100"
                  noValidate
                >
                  <h3 className="font-heading text-[#1A2B3C] text-2xl font-extrabold mb-6">
                    Book an Appointment
                  </h3>

                  {/* Name */}
                  <div className="mb-5">
                    <div className="relative">
                      <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8A9AAB]" />
                      <input
                        {...register('name')}
                        type="text"
                        placeholder="Full Name"
                        className={`w-full pl-11 pr-4 py-3.5 rounded-xl border text-[#1A2B3C] text-sm font-medium focus:outline-none focus:border-[#17A2A8] focus:ring-2 focus:ring-[#17A2A8]/20 transition-all bg-white ${errors.name ? 'border-red-400' : 'border-gray-200'}`}
                      />
                    </div>
                    {errors.name && (
                      <p className="text-red-500 text-xs mt-1.5 ml-1">{errors.name.message}</p>
                    )}
                  </div>

                  {/* Phone */}
                  <div className="mb-5">
                    <div className="relative">
                      <Phone size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8A9AAB]" />
                      <input
                        {...register('phone')}
                        type="tel"
                        placeholder="Phone Number (10 digits)"
                        className={`w-full pl-11 pr-4 py-3.5 rounded-xl border text-[#1A2B3C] text-sm font-medium focus:outline-none focus:border-[#17A2A8] focus:ring-2 focus:ring-[#17A2A8]/20 transition-all bg-white ${errors.phone ? 'border-red-400' : 'border-gray-200'}`}
                      />
                    </div>
                    {errors.phone && (
                      <p className="text-red-500 text-xs mt-1.5 ml-1">{errors.phone.message}</p>
                    )}
                  </div>

                  {/* Email */}
                  <div className="mb-5">
                    <div className="relative">
                      <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8A9AAB]" />
                      <input
                        {...register('email')}
                        type="email"
                        placeholder="Email Address (optional)"
                        className={`w-full pl-11 pr-4 py-3.5 rounded-xl border text-[#1A2B3C] text-sm font-medium focus:outline-none focus:border-[#17A2A8] focus:ring-2 focus:ring-[#17A2A8]/20 transition-all bg-white ${errors.email ? 'border-red-400' : 'border-gray-200'}`}
                      />
                    </div>
                    {errors.email && (
                      <p className="text-red-500 text-xs mt-1.5 ml-1">{errors.email.message}</p>
                    )}
                  </div>

                  {/* Date */}
                  <div className="mb-5">
                    <div className="relative">
                      <Calendar size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8A9AAB]" />
                      <input
                        {...register('date')}
                        type="date"
                        min={todayStr()}
                        className={`w-full pl-11 pr-4 py-3.5 rounded-xl border text-[#1A2B3C] text-sm font-medium focus:outline-none focus:border-[#17A2A8] focus:ring-2 focus:ring-[#17A2A8]/20 transition-all bg-white ${errors.date ? 'border-red-400' : 'border-gray-200'}`}
                      />
                    </div>
                    {errors.date && (
                      <p className="text-red-500 text-xs mt-1.5 ml-1">{errors.date.message}</p>
                    )}
                  </div>

                  {/* Time Slots */}
                  <div className="mb-5">
                    <label className="text-xs font-bold text-[#1A2B3C] uppercase tracking-wider mb-2 block">
                      Select Time Slot
                    </label>

                    {!watchedDate ? (
                      <p className="text-[#8A9AAB] text-xs italic py-3">
                        Select a date above to see available slots.
                      </p>
                    ) : slotsLoading ? (
                      <div className="flex items-center gap-2 py-3 text-[#8A9AAB] text-xs">
                        <Loader2 size={14} className="animate-spin" />
                        Loading available slots…
                      </div>
                    ) : slots.length === 0 ? (
                      <p className="text-[#8A9AAB] text-xs italic py-3">
                        No slots available for this date.
                      </p>
                    ) : (
                      <div className="grid grid-cols-4 gap-2">
                        {slots.map((slot) => (
                          <button
                            key={slot.value}
                            type="button"
                            disabled={slot.status === 'booked' || slot.status === 'past'}
                            onClick={() => selectSlot(slot)}
                            title={
                              slot.status === 'booked'
                                ? 'Already booked'
                                : slot.status === 'past'
                                ? 'Time has passed'
                                : undefined
                            }
                            className={slotClassName(slot)}
                          >
                            {slot.display}
                          </button>
                        ))}
                      </div>
                    )}

                    {errors.timeSlot && (
                      <p className="text-red-500 text-xs mt-1.5 ml-1">{errors.timeSlot.message}</p>
                    )}
                  </div>

                  {/* Reason */}
                  <div className="mb-6">
                    <div className="relative">
                      <MessageSquare size={18} className="absolute left-4 top-4 text-[#8A9AAB]" />
                      <textarea
                        {...register('reason')}
                        placeholder="Briefly describe your concern (optional)"
                        rows={3}
                        className="w-full pl-11 pr-4 py-3.5 rounded-xl border border-gray-200 text-[#1A2B3C] text-sm font-medium focus:outline-none focus:border-[#17A2A8] focus:ring-2 focus:ring-[#17A2A8]/20 transition-all resize-none bg-white"
                      />
                    </div>
                    {errors.reason && (
                      <p className="text-red-500 text-xs mt-1.5 ml-1">{errors.reason.message}</p>
                    )}
                  </div>

                  {/* Error Banner */}
                  {formState === 'error' && errorMessage && (
                    <div className="flex items-start gap-2.5 bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-5">
                      <AlertCircle size={16} className="text-red-500 shrink-0 mt-0.5" />
                      <p className="text-red-600 text-xs font-medium leading-relaxed">{errorMessage}</p>
                    </div>
                  )}

                  {/* Submit */}
                  <button
                    type="submit"
                    disabled={formState === 'submitting'}
                    className="w-full bg-[#17A2A8] hover:bg-[#149298] disabled:opacity-70 disabled:cursor-not-allowed text-white font-extrabold py-4 rounded-xl text-base transition-all duration-200 shadow-lg shadow-[#17A2A8]/30 active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2"
                  >
                    {formState === 'submitting' ? (
                      <>
                        <Loader2 size={18} className="animate-spin" />
                        Confirming…
                      </>
                    ) : (
                      'Confirm Booking'
                    )}
                  </button>

                  <p className="text-center text-[#8A9AAB] text-xs font-semibold mt-3">
                    We'll call you to confirm your appointment
                  </p>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>

        </div>
      </div>
    </section>
  )
}
