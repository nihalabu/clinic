import { useState, useEffect, useCallback } from 'react'
import { CalendarDays, RefreshCw, Loader2 } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import BookingCard, { type BookingWithPatient, type BookingStatus, type VisitStatus } from '../components/BookingCard'

function todayStr() {
  return new Date().toISOString().split('T')[0]
}

function formatDateHeader(dateStr: string) {
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export default function TodaysBookingsPage() {
  const [selectedDate, setSelectedDate] = useState(todayStr())
  const [bookings, setBookings] = useState<BookingWithPatient[]>([])
  const [loading, setLoading] = useState(false)

  const fetchBookings = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('bookings')
      .select('*, patients(name, phone)')
      .eq('date', selectedDate)
      .order('time_slot', { ascending: true })

    if (error) {
      console.error('fetchBookings error:', error)
      setBookings([])
    } else {
      setBookings((data ?? []) as BookingWithPatient[])
    }
    setLoading(false)
  }, [selectedDate])

  useEffect(() => {
    fetchBookings()
  }, [fetchBookings])

  // Optimistic status & visit_status update — update local state without refetch
  const handleStatusChange = (
    id: string,
    newStatus: BookingStatus,
    cancellationReason?: string,
    newVisitStatus?: VisitStatus
  ) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === id
          ? {
              ...b,
              status: newStatus,
              cancellation_reason:
                newStatus === 'cancelled'
                  ? (cancellationReason ?? null)
                  : newStatus === 'pending'
                  ? null
                  : b.cancellation_reason,
              visit_status: newVisitStatus ?? b.visit_status,
            }
          : b
      )
    )
  }

  const pending = bookings.filter((b) => b.status === 'pending').length
  const confirmed = bookings.filter((b) => b.status === 'confirmed').length

  return (
    <div className="px-4 py-5 max-w-lg mx-auto">
      {/* Date picker row */}
      <div className="flex items-center gap-3 mb-5">
        <div className="flex-1 relative">
          <CalendarDays
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#17A2A8] pointer-events-none"
          />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full pl-9 pr-3 py-3 rounded-xl border border-gray-200 bg-white text-[#1A2B3C] text-sm font-bold focus:outline-none focus:border-[#17A2A8] focus:ring-2 focus:ring-[#17A2A8]/20 transition-all cursor-pointer"
          />
        </div>
        <button
          onClick={fetchBookings}
          disabled={loading}
          className="w-11 h-11 flex items-center justify-center bg-white border border-gray-200 rounded-xl text-[#17A2A8] hover:bg-[#E8FBFA] active:scale-95 transition-all cursor-pointer disabled:opacity-50"
          aria-label="Refresh"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Date label */}
      <h2 className="font-heading font-extrabold text-[#1A2B3C] text-lg mb-1">
        {selectedDate === todayStr() ? "Today's Bookings" : formatDateHeader(selectedDate)}
      </h2>

      {/* Summary pills */}
      {bookings.length > 0 && !loading && (
        <div className="flex items-center gap-2 mb-4 flex-wrap">
          <span className="text-[#5A6B7B] text-xs font-semibold">
            {bookings.length} booking{bookings.length !== 1 ? 's' : ''}
          </span>
          {pending > 0 && (
            <span className="text-[10px] font-bold bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full">
              {pending} pending
            </span>
          )}
          {confirmed > 0 && (
            <span className="text-[10px] font-bold bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
              {confirmed} confirmed
            </span>
          )}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <Loader2 size={28} className="animate-spin text-[#17A2A8]" />
          <p className="text-[#8A9AAB] text-sm font-medium">Loading bookings…</p>
        </div>
      )}

      {/* Empty state */}
      {!loading && bookings.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-16 h-16 rounded-full bg-[#E8FBFA] flex items-center justify-center mb-4">
            <CalendarDays size={28} className="text-[#17A2A8]" />
          </div>
          <p className="font-bold text-[#1A2B3C] text-base mb-1">No bookings</p>
          <p className="text-[#8A9AAB] text-sm">
            No appointments scheduled for this date.
          </p>
        </div>
      )}

      {/* Booking cards */}
      {!loading && bookings.length > 0 && (
        <div className="mt-2">
          {bookings.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              onStatusChange={handleStatusChange}
            />
          ))}
        </div>
      )}
    </div>
  )
}
