import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Users, ChevronRight, Loader2 } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { Patient } from '../../lib/database.types'

interface PatientWithCount extends Patient {
  bookingCount: number
}

export default function PatientsPage() {
  const navigate = useNavigate()
  const [patients, setPatients] = useState<PatientWithCount[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    async function fetchPatients() {
      setLoading(true)

      // Fetch all patients
      const { data: patientData, error: pError } = await supabase
        .from('patients')
        .select('*')
        .order('name')

      if (pError) {
        console.error('Patients fetch error:', pError)
        setLoading(false)
        return
      }

      // Fetch visited booking counts (only where visit_status = 'visited')
      const { data: bookingData } = await supabase
        .from('bookings')
        .select('patient_id')
        .eq('visit_status', 'visited')

      // Aggregate counts client-side
      const countMap = new Map<string, number>()
      bookingData?.forEach((b) => {
        countMap.set(b.patient_id, (countMap.get(b.patient_id) ?? 0) + 1)
      })

      setPatients(
        (patientData ?? []).map((p) => ({
          ...p,
          bookingCount: countMap.get(p.id) ?? 0,
        }))
      )
      setLoading(false)
    }

    fetchPatients()
  }, [])

  // Client-side search filter
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return patients
    return patients.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.phone.includes(q)
    )
  }, [search, patients])

  // Initials avatar
  function initials(name: string) {
    return name
      .split(' ')
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('')
  }

  return (
    <div className="px-4 py-5 max-w-lg mx-auto">
      {/* Header */}
      <h2 className="font-heading font-extrabold text-[#1A2B3C] text-xl mb-1">
        Patients
      </h2>
      {!loading && (
        <p className="text-[#8A9AAB] text-xs font-semibold mb-4">
          {patients.length} patient{patients.length !== 1 ? 's' : ''} registered
        </p>
      )}

      {/* Search */}
      <div className="relative mb-5">
        <Search
          size={16}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8A9AAB] pointer-events-none"
        />
        <input
          type="text"
          placeholder="Search by name or phone…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-white text-[#1A2B3C] text-sm font-medium focus:outline-none focus:border-[#17A2A8] focus:ring-2 focus:ring-[#17A2A8]/20 transition-all"
        />
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <Loader2 size={28} className="animate-spin text-[#17A2A8]" />
          <p className="text-[#8A9AAB] text-sm font-medium">Loading patients…</p>
        </div>
      )}

      {/* Empty state */}
      {!loading && filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-16 h-16 rounded-full bg-[#E8FBFA] flex items-center justify-center mb-4">
            <Users size={28} className="text-[#17A2A8]" />
          </div>
          <p className="font-bold text-[#1A2B3C] text-base mb-1">
            {search ? 'No results' : 'No patients yet'}
          </p>
          <p className="text-[#8A9AAB] text-sm">
            {search
              ? `No patients matching "${search}"`
              : 'Patients appear here after their first booking.'}
          </p>
        </div>
      )}

      {/* Patient cards */}
      {!loading && filtered.map((patient) => (
        <button
          key={patient.id}
          onClick={() => navigate(`/admin/patients/${patient.id}`)}
          className="w-full bg-white rounded-2xl shadow-sm border border-gray-100 px-4 py-4 flex items-center gap-4 mb-3 hover:border-[#17A2A8]/40 hover:shadow-md active:scale-[0.99] transition-all cursor-pointer text-left min-h-[72px]"
        >
          {/* Avatar */}
          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#17A2A8] to-[#0D5C63] flex items-center justify-center shrink-0 shadow-sm">
            <span className="text-white font-extrabold text-sm">
              {initials(patient.name)}
            </span>
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <p className="font-bold text-[#1A2B3C] text-sm truncate">{patient.name}</p>
            <p className="text-[#8A9AAB] text-xs font-medium mt-0.5">{patient.phone}</p>
            <p className="text-[#17A2A8] text-[10px] font-bold mt-1">
              {patient.bookingCount} visit{patient.bookingCount !== 1 ? 's' : ''}
            </p>
          </div>

          <ChevronRight size={18} className="text-gray-300 shrink-0" />
        </button>
      ))}
    </div>
  )
}
