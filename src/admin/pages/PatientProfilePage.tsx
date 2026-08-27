import { useState, useEffect, type FormEvent } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft, Phone, Calendar, Clock, MessageSquare,
  StickyNote, PlusCircle, Loader2, XCircle, Tag,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { formatSlotDisplay } from '../../utils/slots'
import { statusBadge, sourceBadge, visitBadge } from '../components/BookingCard'
import type { Patient, Remark, Booking } from '../../lib/database.types'

interface RemarkWithBooking extends Remark {
  bookings?: { date: string } | null
}

function formatDate(dateStr: string) {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  })
}

function formatDateTime(isoStr: string) {
  return new Date(isoStr).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

function initials(name: string) {
  return name.split(' ').slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('')
}

export default function PatientProfilePage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const [patient, setPatient]   = useState<Patient | null>(null)
  const [bookings, setBookings] = useState<Booking[]>([])
  const [remarks, setRemarks]   = useState<RemarkWithBooking[]>([])
  const [loading, setLoading]   = useState(true)

  // Remark form state
  const [noteText, setNoteText]       = useState('')
  const [savingNote, setSavingNote]   = useState(false)
  const [noteError, setNoteError]     = useState('')

  useEffect(() => {
    if (!id) return

    async function load() {
      setLoading(true)

      const [patientRes, bookingsRes, remarksRes] = await Promise.all([
        supabase.from('patients').select('*').eq('id', id!).single(),
        supabase
          .from('bookings')
          .select('*')
          .eq('patient_id', id!)
          .order('date', { ascending: false })
          .order('time_slot', { ascending: false }),
        supabase
          .from('remarks')
          .select('*, bookings(date)')
          .eq('patient_id', id!)
          .order('created_at', { ascending: false }),
      ])

      if (patientRes.error) console.error('Patient fetch error:', patientRes.error)
      else setPatient(patientRes.data)

      setBookings((bookingsRes.data ?? []) as Booking[])
      setRemarks((remarksRes.data ?? []) as RemarkWithBooking[])
      setLoading(false)
    }

    load()
  }, [id])

  const handleAddNote = async (e: FormEvent) => {
    e.preventDefault()
    if (!noteText.trim() || !id) return
    setSavingNote(true)
    setNoteError('')

    const { data, error } = await supabase
      .from('remarks')
      .insert({ patient_id: id, note: noteText.trim() })
      .select('*, bookings(date)')
      .single()

    if (error) {
      setNoteError('Failed to save note. Please try again.')
    } else {
      setRemarks((prev) => [data as RemarkWithBooking, ...prev])
      setNoteText('')
    }
    setSavingNote(false)
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-3">
        <Loader2 size={28} className="animate-spin text-[#17A2A8]" />
        <p className="text-[#8A9AAB] text-sm font-medium">Loading profile…</p>
      </div>
    )
  }

  if (!patient) {
    return (
      <div className="px-4 py-8 text-center">
        <p className="text-[#1A2B3C] font-bold mb-2">Patient not found.</p>
        <button onClick={() => navigate('/admin/patients')} className="text-[#17A2A8] text-sm font-bold">
          ← Back to Patients
        </button>
      </div>
    )
  }

  return (
    <div className="px-4 py-5 max-w-lg mx-auto pb-10">

      {/* Back button */}
      <button
        onClick={() => navigate('/admin/patients')}
        className="flex items-center gap-1.5 text-[#17A2A8] font-bold text-sm mb-5 active:opacity-70 cursor-pointer"
      >
        <ArrowLeft size={16} /> Back to Patients
      </button>

      {/* ── Patient header ── */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-5">
        <div className="flex items-center gap-4">
          {/* Avatar */}
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#17A2A8] to-[#0D5C63] flex items-center justify-center shrink-0 shadow-md">
            <span className="text-white font-extrabold text-lg">{initials(patient.name)}</span>
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="font-heading font-extrabold text-[#1A2B3C] text-xl leading-tight">
              {patient.name}
            </h2>
            <a
              href={`tel:${patient.phone}`}
              className="flex items-center gap-1.5 text-[#17A2A8] font-bold text-sm mt-1 hover:underline"
            >
              <Phone size={14} />
              {patient.phone}
            </a>
          </div>
        </div>
        <div className="flex items-center gap-4 mt-4 pt-4 border-t border-gray-100">
          <div className="text-center">
            <p className="font-extrabold text-[#0D5C63] text-2xl">
              {bookings.filter((b) => b.visit_status === 'visited').length}
            </p>
            <p className="text-[#8A9AAB] text-[10px] font-bold uppercase tracking-wider">Total Visits</p>
          </div>
          <div className="w-px h-8 bg-gray-100" />
          <div>
            <p className="text-[10px] font-bold text-[#8A9AAB] uppercase tracking-wider">Patient since</p>
            <p className="text-[#1A2B3C] font-bold text-sm">
              {new Date(patient.created_at).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
            </p>
          </div>
        </div>
      </div>

      {/* ── Remarks / Notes section ── */}
      <section className="mb-5">
        <div className="flex items-center gap-2 mb-3">
          <StickyNote size={16} className="text-[#17A2A8]" />
          <h3 className="font-heading font-extrabold text-[#1A2B3C] text-base">
            Notes {remarks.length > 0 && <span className="text-[#8A9AAB] font-bold text-sm">({remarks.length})</span>}
          </h3>
        </div>

        {/* Add note form */}
        <form onSubmit={handleAddNote} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-3">
          <textarea
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="Add a general note about this patient…"
            rows={2}
            className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-[#F8FAFC] text-[#1A2B3C] text-sm focus:outline-none focus:border-[#17A2A8] focus:ring-2 focus:ring-[#17A2A8]/20 transition-all resize-none mb-2.5"
          />
          {noteError && (
            <p className="text-red-500 text-xs mb-2">{noteError}</p>
          )}
          <button
            type="submit"
            disabled={savingNote || !noteText.trim()}
            className="flex items-center gap-1.5 bg-[#17A2A8] hover:bg-[#149298] disabled:opacity-50 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all cursor-pointer min-h-[44px] active:scale-[0.98]"
          >
            {savingNote ? (
              <Loader2 size={13} className="animate-spin" />
            ) : (
              <PlusCircle size={13} />
            )}
            Save Note
          </button>
        </form>

        {/* Existing remarks */}
        {remarks.length === 0 && (
          <p className="text-[#8A9AAB] text-xs italic px-1">No notes yet.</p>
        )}
        {remarks.map((remark) => (
          <div
            key={remark.id}
            className="bg-white rounded-2xl shadow-sm border border-gray-100 px-4 py-3 mb-2"
          >
            {/* Tag if linked to a specific booking visit */}
            {remark.bookings?.date && (
              <div className="inline-flex items-center gap-1 bg-[#E8FBFA] text-[#0D5C63] text-[10px] font-bold px-2 py-0.5 rounded-full mb-1.5 border border-[#17A2A8]/30">
                <Tag size={10} className="text-[#17A2A8]" /> Visit Note — {formatDate(remark.bookings.date)}
              </div>
            )}
            <p className="text-[#1A2B3C] text-sm leading-relaxed">{remark.note}</p>
            <p className="text-[#8A9AAB] text-[10px] font-bold mt-2">
              {formatDateTime(remark.created_at)}
            </p>
          </div>
        ))}
      </section>

      {/* ── Visit History ── */}
      <section>
        <div className="flex items-center gap-2 mb-3">
          <Calendar size={16} className="text-[#17A2A8]" />
          <h3 className="font-heading font-extrabold text-[#1A2B3C] text-base">
            Visit History {bookings.length > 0 && <span className="text-[#8A9AAB] font-bold text-sm">({bookings.length})</span>}
          </h3>
        </div>

        {bookings.length === 0 && (
          <p className="text-[#8A9AAB] text-xs italic px-1">No bookings yet.</p>
        )}

        {bookings.map((booking) => {
          const sts = statusBadge[booking.status]
          const src = sourceBadge[booking.source]
          const vSts = booking.visit_status && booking.visit_status !== 'pending' ? visitBadge[booking.visit_status] : null

          return (
            <div
              key={booking.id}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 px-4 py-4 mb-3"
            >
              {/* Top row: date + badges */}
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <div className="flex items-center gap-1.5 text-[#0D5C63] font-bold text-sm">
                    <Calendar size={13} />
                    {formatDate(booking.date)}
                  </div>
                  <div className="flex items-center gap-1.5 text-[#8A9AAB] text-xs font-medium mt-0.5">
                    <Clock size={12} />
                    {formatSlotDisplay(booking.time_slot.slice(0, 5))}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${sts.className}`}>
                    {sts.label}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${src.className}`}>
                    {src.label}
                  </span>
                  {vSts && (
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${vSts.className}`}>
                      {vSts.label}
                    </span>
                  )}
                </div>
              </div>

              {/* Reason */}
              {booking.reason && (
                <div className="flex items-start gap-2 mt-2">
                  <MessageSquare size={13} className="text-[#8A9AAB] shrink-0 mt-0.5" />
                  <p className="text-[#5A6B7B] text-xs leading-relaxed">{booking.reason}</p>
                </div>
              )}

              {/* Cancellation reason */}
              {booking.status === 'cancelled' && booking.cancellation_reason && (
                <div className="flex items-start gap-1.5 mt-2 bg-red-50 rounded-xl px-3 py-2">
                  <XCircle size={12} className="text-red-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[9px] font-bold text-red-400 uppercase tracking-wider">Cancelled:</p>
                    <p className="text-red-700 text-xs">{booking.cancellation_reason}</p>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </section>
    </div>
  )
}
