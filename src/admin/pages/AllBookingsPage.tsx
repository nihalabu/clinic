import { useState, useEffect, useCallback } from 'react'
import { List, RefreshCw, Loader2 } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import BookingCard, { type BookingWithPatient, type BookingStatus, type VisitStatus } from '../components/BookingCard'

type Filter = 'pending' | 'confirmed' | 'cancelled' | 'all'

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'pending',   label: 'Pending'   },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'cancelled', label: 'Cancelled' },
  { key: 'all',       label: 'All'       },
]

export default function AllBookingsPage() {
  const [filter, setFilter] = useState<Filter>('pending')
  const [bookings, setBookings] = useState<BookingWithPatient[]>([])
  const [loading, setLoading] = useState(false)

  const fetchBookings = useCallback(async () => {
    setLoading(true)

    // Cancelled → most-recent first; everything else → soonest upcoming first
    const ascending = filter !== 'cancelled'

    let query = supabase
      .from('bookings')
      .select('*, patients(name, phone)')
      .order('date', { ascending })
      .order('time_slot', { ascending })

    if (filter !== 'all') {
      query = query.eq('status', filter)
    }

    const { data, error } = await query

    if (error) {
      console.error('AllBookings fetch error:', error)
      setBookings([])
    } else {
      setBookings((data ?? []) as BookingWithPatient[])
    }
    setLoading(false)
  }, [filter])

  useEffect(() => {
    fetchBookings()
  }, [fetchBookings])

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

  return (
    <div className="px-4 py-5 max-w-lg mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-heading font-extrabold text-[#1A2B3C] text-xl">
          All Bookings
        </h2>
        <button
          onClick={fetchBookings}
          disabled={loading}
          className="w-10 h-10 flex items-center justify-center bg-white border border-gray-200 rounded-xl text-[#17A2A8] hover:bg-[#E8FBFA] active:scale-95 transition-all cursor-pointer disabled:opacity-50"
          aria-label="Refresh"
        >
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-5 overflow-x-auto pb-1">
        {FILTERS.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`shrink-0 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer min-h-[36px] ${
              filter === key
                ? 'bg-[#0D5C63] text-white shadow-md'
                : 'bg-white text-[#5A6B7B] border border-gray-200 hover:border-[#17A2A8] hover:text-[#17A2A8]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <Loader2 size={28} className="animate-spin text-[#17A2A8]" />
          <p className="text-[#8A9AAB] text-sm font-medium">Loading…</p>
        </div>
      )}

      {/* Empty state */}
      {!loading && bookings.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-16 h-16 rounded-full bg-[#E8FBFA] flex items-center justify-center mb-4">
            <List size={28} className="text-[#17A2A8]" />
          </div>
          <p className="font-bold text-[#1A2B3C] text-base mb-1">No bookings</p>
          <p className="text-[#8A9AAB] text-sm">
            No {filter !== 'all' ? filter : ''} bookings found.
          </p>
        </div>
      )}

      {/* Count */}
      {!loading && bookings.length > 0 && (
        <p className="text-[#8A9AAB] text-xs font-semibold mb-3">
          {bookings.length} booking{bookings.length !== 1 ? 's' : ''}
        </p>
      )}

      {/* Booking cards — showDate=true so date is visible on each card */}
      {!loading && bookings.map((booking) => (
        <BookingCard
          key={booking.id}
          booking={booking}
          onStatusChange={handleStatusChange}
          showDate
        />
      ))}
    </div>
  )
}
