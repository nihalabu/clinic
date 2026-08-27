import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { User, Phone, Calendar, MessageSquare, CheckCircle, AlertCircle, Loader2 } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useSlots } from '../hooks/useSlots'
import { formatSlotDisplay } from '../../utils/slots'



const adminBookingSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z
    .string()
    .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'),
  date: z
    .string()
    .min(1, 'Please select a date')
    .refine((v) => {
      const day = new Date(v + 'T00:00:00').getDay()
      return day !== 0
    }, 'Clinic is closed on Sundays'),
  timeSlot: z.string().min(1, 'Please select a time slot'),
  source: z.enum(['phone', 'walk-in']),
  reason: z.string().optional().or(z.literal('')),
})

type AdminBookingForm = z.infer<typeof adminBookingSchema>

type FormState = 'idle' | 'submitting' | 'success' | 'error'

function formatDateDisplay(dateStr: string) {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-IN', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })
}

export default function AddBookingPage() {
  const [formState, setFormState] = useState<FormState>('idle')
  const [errorMsg, setErrorMsg] = useState('')
  const [confirmedDate, setConfirmedDate] = useState('')
  const [confirmedSlot, setConfirmedSlot] = useState('')

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<AdminBookingForm>({
    resolver: zodResolver(adminBookingSchema),
    defaultValues: {
      name: '',
      phone: '',
      date: '',
      timeSlot: '',
      source: 'phone',
      reason: '',
    },
  })

  const watchedDate = watch('date')
  const watchedSlot = watch('timeSlot')

  const { slots, loading: slotsLoading } = useSlots(watchedDate)

  function slotClassName(value: string, status: string) {
    const base = 'py-2.5 px-1 rounded-xl text-xs font-bold transition-all'
    if (status === 'booked' || status === 'past') {
      return `${base} bg-gray-100 text-gray-400 cursor-not-allowed line-through`
    }
    if (watchedSlot === value) {
      return `${base} bg-[#0D5C63] text-white shadow-md cursor-pointer`
    }
    return `${base} bg-[#E8FBFA] text-[#1A2B3C] hover:bg-[#D0F5F3] cursor-pointer`
  }

  const onSubmit = async (values: AdminBookingForm) => {
    setFormState('submitting')
    setErrorMsg('')

    try {
      // Upsert patient via secure RPC
      const { data: patientId, error: patientError } = await supabase
        .rpc('upsert_patient', { p_name: values.name, p_phone: values.phone })

      if (patientError || !patientId) {
        throw new Error('Could not save patient information. Please try again.')
      }

      // Insert booking — staff entries are immediately confirmed
      const { error: bookingError } = await supabase.from('bookings').insert({
        patient_id: patientId as string,
        date: values.date,
        time_slot: values.timeSlot + ':00',
        reason: values.reason || null,
        source: values.source,
        status: 'confirmed',
      })

      if (bookingError) {
        if (bookingError.code === '23505') {
          throw new Error('That slot is already booked. Please choose another time.')
        }
        throw new Error('Failed to create booking. Please try again.')
      }

      setConfirmedDate(formatDateDisplay(values.date))
      setConfirmedSlot(formatSlotDisplay(values.timeSlot))
      setFormState('success')
      reset()
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Something went wrong.')
      setFormState('error')
    }
  }

  // ── Success state ──────────────────────────────────────────
  if (formState === 'success') {
    return (
      <div className="px-4 py-8 max-w-lg mx-auto flex flex-col items-center text-center">
        <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-4">
          <CheckCircle size={32} className="text-green-500" />
        </div>
        <h2 className="font-heading font-extrabold text-[#1A2B3C] text-xl mb-2">
          Booking Confirmed!
        </h2>
        <p className="text-[#5A6B7B] text-sm leading-relaxed mb-7">
          Appointment scheduled for{' '}
          <span className="font-bold text-[#1A2B3C]">{confirmedDate}</span> at{' '}
          <span className="font-bold text-[#1A2B3C]">{confirmedSlot}</span>.
        </p>
        <button
          onClick={() => setFormState('idle')}
          className="w-full bg-[#17A2A8] hover:bg-[#149298] text-white font-extrabold py-4 rounded-xl text-sm transition-all shadow-lg shadow-[#17A2A8]/30 active:scale-[0.98] cursor-pointer"
        >
          Add Another Booking
        </button>
      </div>
    )
  }

  // ── Form state ─────────────────────────────────────────────
  return (
    <div className="px-4 py-5 max-w-lg mx-auto">
      <h2 className="font-heading font-extrabold text-[#1A2B3C] text-xl mb-1">
        Add Booking
      </h2>
      <p className="text-[#8A9AAB] text-xs font-medium mb-6">
        Log a phone or walk-in appointment. Status set to Confirmed automatically.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">

        {/* Source */}
        <div>
          <label className="block text-xs font-bold text-[#5A6B7B] uppercase tracking-wider mb-1.5">
            Source
          </label>
          <select
            {...register('source')}
            className="w-full px-4 py-3.5 rounded-xl border border-gray-200 bg-white text-[#1A2B3C] text-sm font-medium focus:outline-none focus:border-[#0D5C63] focus:ring-2 focus:ring-[#0D5C63]/20 transition-all cursor-pointer"
          >
            <option value="phone">📞 Phone Call</option>
            <option value="walk-in">🚶 Walk-in</option>
          </select>
        </div>

        {/* Name */}
        <div>
          <div className="relative">
            <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8A9AAB]" />
            <input
              {...register('name')}
              type="text"
              placeholder="Patient Full Name"
              className={`w-full pl-10 pr-4 py-3.5 rounded-xl border text-[#1A2B3C] text-sm font-medium focus:outline-none focus:border-[#0D5C63] focus:ring-2 focus:ring-[#0D5C63]/20 transition-all bg-white ${errors.name ? 'border-red-400' : 'border-gray-200'}`}
            />
          </div>
          {errors.name && <p className="text-red-500 text-xs mt-1 ml-1">{errors.name.message}</p>}
        </div>

        {/* Phone */}
        <div>
          <div className="relative">
            <Phone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8A9AAB]" />
            <input
              {...register('phone')}
              type="tel"
              placeholder="10-digit Mobile Number"
              className={`w-full pl-10 pr-4 py-3.5 rounded-xl border text-[#1A2B3C] text-sm font-medium focus:outline-none focus:border-[#0D5C63] focus:ring-2 focus:ring-[#0D5C63]/20 transition-all bg-white ${errors.phone ? 'border-red-400' : 'border-gray-200'}`}
            />
          </div>
          {errors.phone && <p className="text-red-500 text-xs mt-1 ml-1">{errors.phone.message}</p>}
        </div>

        {/* Date */}
        <div>
          <div className="relative">
            <Calendar size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8A9AAB]" />
            <input
              {...register('date')}
              type="date"
              className={`w-full pl-10 pr-4 py-3.5 rounded-xl border text-[#1A2B3C] text-sm font-medium focus:outline-none focus:border-[#0D5C63] focus:ring-2 focus:ring-[#0D5C63]/20 transition-all bg-white ${errors.date ? 'border-red-400' : 'border-gray-200'}`}
            />
          </div>
          {errors.date && <p className="text-red-500 text-xs mt-1 ml-1">{errors.date.message}</p>}
        </div>

        {/* Time Slots */}
        <div>
          <label className="block text-xs font-bold text-[#5A6B7B] uppercase tracking-wider mb-2">
            Time Slot
          </label>
          {!watchedDate ? (
            <p className="text-[#8A9AAB] text-xs italic py-2">Select a date first.</p>
          ) : slotsLoading ? (
            <div className="flex items-center gap-2 py-2 text-[#8A9AAB] text-xs">
              <Loader2 size={13} className="animate-spin" />
              Loading slots…
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-2">
              {slots.map((slot) => (
                <button
                  key={slot.value}
                  type="button"
                  disabled={slot.status === 'booked' || slot.status === 'past'}
                  onClick={() => {
                    if (slot.status !== 'booked' && slot.status !== 'past') {
                      setValue('timeSlot', slot.value, { shouldValidate: true })
                    }
                  }}
                  className={slotClassName(slot.value, slot.status)}
                >
                  {slot.display}
                </button>
              ))}
            </div>
          )}
          {errors.timeSlot && <p className="text-red-500 text-xs mt-1 ml-1">{errors.timeSlot.message}</p>}
        </div>

        {/* Reason */}
        <div>
          <div className="relative">
            <MessageSquare size={16} className="absolute left-3.5 top-4 text-[#8A9AAB]" />
            <textarea
              {...register('reason')}
              rows={3}
              placeholder="Reason / concern (optional)"
              className="w-full pl-10 pr-4 py-3.5 rounded-xl border border-gray-200 text-[#1A2B3C] text-sm font-medium focus:outline-none focus:border-[#0D5C63] focus:ring-2 focus:ring-[#0D5C63]/20 transition-all resize-none bg-white"
            />
          </div>
        </div>

        {/* Error Banner */}
        {formState === 'error' && errorMsg && (
          <div className="flex items-start gap-2.5 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
            <AlertCircle size={15} className="text-red-500 shrink-0 mt-0.5" />
            <p className="text-red-600 text-xs font-medium">{errorMsg}</p>
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={formState === 'submitting'}
          className="w-full bg-[#0D5C63] hover:bg-[#0a4a50] disabled:opacity-70 text-white font-extrabold py-4 rounded-xl text-sm transition-all shadow-lg active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2 min-h-[52px]"
        >
          {formState === 'submitting' ? (
            <><Loader2 size={17} className="animate-spin" /> Saving…</>
          ) : (
            'Confirm Booking'
          )}
        </button>
      </form>
    </div>
  )
}
