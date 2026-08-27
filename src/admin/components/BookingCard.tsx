import { useState } from 'react'
import {
  ChevronDown, ChevronUp, Phone, MessageSquare, Loader2,
  XCircle, ArrowLeft, CheckCircle2, FileText,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { formatSlotDisplay } from '../../utils/slots'

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled'
export type BookingSource = 'online' | 'phone' | 'walk-in'
export type VisitStatus   = 'pending' | 'visited'

export interface BookingWithPatient {
  id: string
  patient_id: string
  date: string
  time_slot: string              // "HH:MM:SS"
  reason: string | null
  cancellation_reason: string | null
  source: BookingSource
  status: BookingStatus
  visit_status?: VisitStatus
  created_at: string
  patients: { name: string; phone: string } | null
}

// ── Badge helpers ──────────────────────────────────────────
export const sourceBadge: Record<BookingSource, { label: string; className: string }> = {
  online:    { label: 'Online',   className: 'bg-[#17A2A8] text-white' },
  phone:     { label: 'Phone',    className: 'bg-orange-500 text-white' },
  'walk-in': { label: 'Walk-in',  className: 'bg-purple-500 text-white' },
}

export const statusBadge: Record<BookingStatus, { label: string; className: string }> = {
  pending:   { label: 'Pending',   className: 'bg-yellow-400 text-yellow-900' },
  confirmed: { label: 'Confirmed', className: 'bg-green-500 text-white' },
  cancelled: { label: 'Cancelled', className: 'bg-red-500 text-white' },
}

export const visitBadge: Record<'visited', { label: string; className: string }> = {
  visited: { label: 'Visited', className: 'bg-emerald-600 text-white' },
}

interface Props {
  booking: BookingWithPatient
  /** Called after a successful status or visit_status update */
  onStatusChange: (
    id: string,
    newStatus: BookingStatus,
    cancellationReason?: string,
    newVisitStatus?: VisitStatus
  ) => void
  /** Show date on the card header (used in All Bookings view) */
  showDate?: boolean
}

export default function BookingCard({ booking, onStatusChange, showDate = false }: Props) {
  const [expanded, setExpanded]         = useState(false)
  const [cancelMode, setCancelMode]     = useState(false)
  const [cancelReason, setCancelReason] = useState('')

  // Visit mode state
  const [visitMode, setVisitMode]       = useState(false)
  const [visitNote, setVisitNote]       = useState('')

  const [updating, setUpdating]         = useState(false)

  const src = sourceBadge[booking.source]
  const sts = statusBadge[booking.status]
  const currentVisitStatus = booking.visit_status ?? 'pending'

  const timeDisplay  = formatSlotDisplay(booking.time_slot.slice(0, 5))
  const patientName  = booking.patients?.name  ?? 'Unknown'
  const patientPhone = booking.patients?.phone ?? ''

  const hasTimePassed = (() => {
    const [hours, minutes] = booking.time_slot.split(':').map(Number)
    const dt = new Date(booking.date + 'T00:00:00')
    dt.setHours(hours, minutes, 0, 0)
    return new Date() >= dt
  })()

  const isVisited   = currentVisitStatus === 'visited'
  const isCancelled = booking.status === 'cancelled'
  const isConfirmed = booking.status === 'confirmed'
  const isPending   = booking.status === 'pending'

  // Can mark visited ONLY if confirmed, not yet visited, and appointment date/time has passed
  const canMarkVisited = isConfirmed && !isVisited && hasTimePassed

  // Can cancel ONLY if not already cancelled and not already visited
  const canCancel = !isCancelled && !isVisited

  const dateLabel = showDate
    ? new Date(booking.date + 'T00:00:00').toLocaleDateString('en-IN', {
        day: 'numeric', month: 'short', year: 'numeric',
      })
    : null

  // ── Confirm (pending → confirmed) ────────────────────────
  const handleConfirm = async () => {
    if (updating) return
    setUpdating(true)
    const { error } = await supabase
      .from('bookings')
      .update({ status: 'confirmed' })
      .eq('id', booking.id)
    if (!error) onStatusChange(booking.id, 'confirmed')
    else console.error('Confirm failed:', error)
    setUpdating(false)
  }

  // ── Cancel with reason ───────────────────────────────────
  const handleCancelConfirm = async () => {
    if (updating || !cancelReason.trim()) return
    setUpdating(true)
    const { error } = await supabase
      .from('bookings')
      .update({ status: 'cancelled', cancellation_reason: cancelReason.trim() })
      .eq('id', booking.id)
    if (!error) {
      onStatusChange(booking.id, 'cancelled', cancelReason.trim())
      setCancelMode(false)
      setCancelReason('')
    } else {
      console.error('Cancel failed:', error)
    }
    setUpdating(false)
  }

  // ── Save Visit Outcome (Visited) + Optional Remark ────────
  const handleSaveVisitOutcome = async () => {
    if (updating) return
    setUpdating(true)

    // 1. Update visit_status on booking to 'visited'
    const { error: bookingErr } = await supabase
      .from('bookings')
      .update({ visit_status: 'visited' })
      .eq('id', booking.id)

    if (bookingErr) {
      console.error('Visit status update failed:', bookingErr)
      setUpdating(false)
      return
    }

    // 2. If optional note is filled, save to remarks table linked with booking_id
    if (visitNote.trim()) {
      const { error: remarkErr } = await supabase
        .from('remarks')
        .insert({
          patient_id: booking.patient_id,
          booking_id: booking.id,
          note: visitNote.trim(),
        })

      if (remarkErr) {
        console.error('Failed to save visit remark:', remarkErr)
      }
    }

    onStatusChange(booking.id, booking.status, booking.cancellation_reason ?? undefined, 'visited')
    setVisitMode(false)
    setVisitNote('')
    setUpdating(false)
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-3">

      {/* ── Collapsed header row ── */}
      <button
        onClick={() => { setExpanded(v => !v); setCancelMode(false); setVisitMode(false) }}
        className="w-full text-left px-4 py-4 flex items-center gap-3 active:bg-gray-50 transition-colors cursor-pointer min-h-[72px]"
      >
        {/* Time (+ date in showDate mode) */}
        <div className="shrink-0 text-center w-16">
          <span className="font-heading font-extrabold text-[#0D5C63] text-base leading-none">
            {timeDisplay.split(' ')[0]}
          </span>
          <span className="block text-[10px] text-[#8A9AAB] font-bold">
            {timeDisplay.split(' ')[1]}
          </span>
          {showDate && dateLabel && (
            <span className="block text-[10px] text-[#17A2A8] font-bold mt-0.5 leading-tight">
              {dateLabel}
            </span>
          )}
        </div>

        {/* Divider */}
        <div className="w-px h-10 bg-gray-100 shrink-0" />

        {/* Name + badges */}
        <div className="flex-1 min-w-0">
          <p className="font-bold text-[#1A2B3C] text-sm truncate">{patientName}</p>
          <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${src.className}`}>
              {src.label}
            </span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${sts.className}`}>
              {sts.label}
            </span>
            {isConfirmed && isVisited && (
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${visitBadge.visited.className}`}>
                {visitBadge.visited.label}
              </span>
            )}
          </div>
        </div>

        {/* Expand chevron */}
        <div className="shrink-0 text-gray-400">
          {expanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </div>
      </button>

      {/* ── Expanded details ── */}
      {expanded && (
        <div className="border-t border-gray-100 px-4 pb-4 pt-3">

          {/* Phone */}
          {patientPhone && (
            <a
              href={`tel:${patientPhone}`}
              className="flex items-center gap-2.5 text-[#17A2A8] font-bold text-sm mb-2.5 hover:underline active:opacity-70"
            >
              <Phone size={15} className="shrink-0" />
              {patientPhone}
            </a>
          )}

          {/* Visit reason */}
          {booking.reason ? (
            <div className="flex items-start gap-2.5 mb-3">
              <MessageSquare size={15} className="text-[#8A9AAB] shrink-0 mt-0.5" />
              <p className="text-[#5A6B7B] text-sm leading-relaxed">{booking.reason}</p>
            </div>
          ) : (
            <p className="text-[#8A9AAB] text-xs italic mb-3">No reason provided.</p>
          )}

          {/* Cancellation reason (if cancelled) */}
          {isCancelled && booking.cancellation_reason && (
            <div className="flex items-start gap-2 bg-red-50 border border-red-100 rounded-xl px-3 py-2.5 mb-3">
              <XCircle size={14} className="text-red-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-[10px] font-bold text-red-400 uppercase tracking-wider mb-0.5">
                  Cancellation reason
                </p>
                <p className="text-red-700 text-sm leading-relaxed">
                  {booking.cancellation_reason}
                </p>
              </div>
            </div>
          )}

          {/* Visited status badge if already visited */}
          {isVisited && (
            <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-100 rounded-xl px-3 py-2.5 mb-3">
              <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
              <span className="text-emerald-800 font-bold text-xs">Patient Visited</span>
            </div>
          )}

          {/* ── VISIT TRACKING ACTION (Only shown after appointment date & time, if confirmed and not yet visited) ── */}
          {canMarkVisited && !cancelMode && (
            <div className="mb-3 pt-3 border-t border-gray-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-[#5A6B7B] uppercase tracking-wider flex items-center gap-1.5">
                  <FileText size={14} className="text-[#17A2A8]" /> Visit Outcome
                </span>
              </div>

              {!visitMode ? (
                <button
                  onClick={() => setVisitMode(true)}
                  className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer min-h-[44px] active:scale-[0.98] bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200"
                >
                  <CheckCircle2 size={15} /> Mark Visited
                </button>
              ) : (
                /* Inline visit note entry form */
                <div className="bg-[#E8FBFA] border border-[#17A2A8]/30 rounded-xl p-3">
                  <p className="text-xs font-bold text-[#0D5C63] mb-1.5 flex items-center gap-1.5">
                    <CheckCircle2 size={14} className="text-emerald-600" /> Confirm Patient Visited
                  </p>

                  <textarea
                    value={visitNote}
                    onChange={(e) => setVisitNote(e.target.value)}
                    placeholder="Add a note (optional)… e.g. Cleaning done, recommended checkup in 6 months"
                    rows={2}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-[#1A2B3C] text-xs focus:outline-none focus:border-[#17A2A8] focus:ring-2 focus:ring-[#17A2A8]/20 transition-all resize-none mb-2.5"
                    autoFocus
                  />

                  <div className="flex gap-2">
                    <button
                      onClick={() => { setVisitMode(false); setVisitNote('') }}
                      className="flex items-center gap-1 text-gray-500 font-bold text-xs px-3 py-2 rounded-xl border border-gray-300 hover:bg-gray-50 transition-colors cursor-pointer min-h-[40px]"
                    >
                      <ArrowLeft size={12} /> Cancel
                    </button>
                    <button
                      onClick={handleSaveVisitOutcome}
                      disabled={updating}
                      className="flex-1 flex items-center justify-center gap-1.5 bg-[#0D5C63] hover:bg-[#0a4a50] disabled:opacity-60 text-white font-bold text-xs py-2 rounded-xl transition-all cursor-pointer min-h-[40px] shadow-sm"
                    >
                      {updating ? <Loader2 size={13} className="animate-spin" /> : 'Save Outcome'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── Status Actions (Confirm / Cancel) ── */}
          {!cancelMode ? (
            <>
              {(isPending || canCancel) && (
                <div className="flex gap-2 mt-1">
                  {isPending && (
                    <button
                      onClick={handleConfirm}
                      disabled={updating}
                      className="flex-1 flex items-center justify-center gap-1.5 bg-green-500 hover:bg-green-600 disabled:opacity-60 text-white font-bold text-sm py-2.5 rounded-xl transition-colors cursor-pointer min-h-[44px] active:scale-[0.98]"
                    >
                      {updating ? <Loader2 size={14} className="animate-spin" /> : '✓ Confirm Booking'}
                    </button>
                  )}
                  {canCancel && (
                    <button
                      onClick={() => { setCancelMode(true); setVisitMode(false) }}
                      disabled={updating}
                      className="flex-1 flex items-center justify-center gap-1.5 bg-red-500 hover:bg-red-600 disabled:opacity-60 text-white font-bold text-sm py-2.5 rounded-xl transition-colors cursor-pointer min-h-[44px] active:scale-[0.98]"
                    >
                      ✗ Cancel Booking
                    </button>
                  )}
                </div>
              )}
            </>
          ) : (
            /* ── Inline cancel-reason form ── */
            <div className="bg-red-50 border border-red-200 rounded-xl p-3 mt-1">
              <p className="text-xs font-bold text-red-600 uppercase tracking-wider mb-2">
                Reason for cancellation
              </p>
              <textarea
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="e.g. Patient called to reschedule…"
                rows={2}
                className="w-full px-3 py-2.5 rounded-xl border border-red-200 bg-white text-[#1A2B3C] text-sm focus:outline-none focus:border-red-400 focus:ring-2 focus:ring-red-200 transition-all resize-none mb-2.5"
                autoFocus
              />
              <div className="flex gap-2">
                <button
                  onClick={() => { setCancelMode(false); setCancelReason('') }}
                  className="flex items-center gap-1 text-gray-500 font-bold text-sm px-3 py-2 rounded-xl border border-gray-300 hover:bg-gray-50 transition-colors cursor-pointer min-h-[44px] active:scale-[0.98]"
                >
                  <ArrowLeft size={13} /> Back
                </button>
                <button
                  onClick={handleCancelConfirm}
                  disabled={updating || !cancelReason.trim()}
                  className="flex-1 flex items-center justify-center gap-1.5 bg-red-500 hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-sm py-2.5 rounded-xl transition-colors cursor-pointer min-h-[44px] active:scale-[0.98]"
                >
                  {updating ? <Loader2 size={14} className="animate-spin" /> : 'Confirm Cancel'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
