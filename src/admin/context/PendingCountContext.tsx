import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { supabase } from '../../lib/supabase'

interface PendingCountContextType {
  pendingCount: number
  refetchPendingCount: () => Promise<void>
}

const PendingCountContext = createContext<PendingCountContextType>({
  pendingCount: 0,
  refetchPendingCount: async () => {},
})

export function PendingCountProvider({ children }: { children: React.ReactNode }) {
  const [pendingCount, setPendingCount] = useState<number>(0)

  const refetchPendingCount = useCallback(async () => {
    const { count, error } = await supabase
      .from('bookings')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'pending')

    if (!error && count !== null) {
      setPendingCount(count)
    }
  }, [])

  useEffect(() => {
    refetchPendingCount()

    // Listen for realtime booking updates (status changes, new bookings, deletions)
    const channel = supabase
      .channel('public:bookings-pending-count')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'bookings' },
        () => {
          refetchPendingCount()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [refetchPendingCount])

  return (
    <PendingCountContext.Provider value={{ pendingCount, refetchPendingCount }}>
      {children}
    </PendingCountContext.Provider>
  )
}

export function usePendingCount() {
  return useContext(PendingCountContext)
}
