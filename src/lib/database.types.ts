// TypeScript types mirroring the Supabase database schema.
// Keep in sync with supabase/schema.sql

export type Json = string | number | boolean | null | { [key: string]: Json } | Json[]

export interface Database {
  public: {
    Tables: {
      clinic_settings: {
        Row: {
          id: string
          slot_duration_minutes: number
          working_hours_start: string   // "HH:MM:SS"
          working_hours_end: string     // "HH:MM:SS"
          working_days: number[]        // [1,2,3,4,5,6] = Mon-Sat
        }
        Insert: Partial<Database['public']['Tables']['clinic_settings']['Row']>
        Update: Partial<Database['public']['Tables']['clinic_settings']['Row']>
        Relationships: []
      }
      patients: {
        Row: {
          id: string
          name: string
          phone: string
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          phone: string
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['patients']['Insert']>
        Relationships: []
      }
      bookings: {
        Row: {
          id: string
          patient_id: string
          date: string                   // "YYYY-MM-DD"
          time_slot: string              // "HH:MM:SS"
          reason: string | null
          cancellation_reason: string | null
          source: 'online' | 'phone' | 'walk-in'
          status: 'pending' | 'confirmed' | 'cancelled'
          visit_status: 'pending' | 'visited'
          created_at: string
        }
        Insert: {
          id?: string
          patient_id: string
          date: string
          time_slot: string
          reason?: string | null
          cancellation_reason?: string | null
          source?: 'online' | 'phone' | 'walk-in'
          status?: 'pending' | 'confirmed' | 'cancelled'
          visit_status?: 'pending' | 'visited'
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['bookings']['Insert']>
        Relationships: [
          {
            foreignKeyName: "bookings_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          }
        ]
      }
      remarks: {
        Row: {
          id: string
          patient_id: string
          booking_id: string | null
          note: string
          created_at: string
        }
        Insert: {
          id?: string
          patient_id: string
          booking_id?: string | null
          note: string
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['remarks']['Insert']>
        Relationships: [
          {
            foreignKeyName: "remarks_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "remarks_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          }
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_booked_slots: {
        Args: { booking_date: string }
        Returns: { time_slot: string }[]
      }
      upsert_patient: {
        Args: { p_name: string; p_phone: string }
        Returns: string  // uuid
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

// Convenience row types
export type ClinicSettings = Database['public']['Tables']['clinic_settings']['Row']
export type Patient = Database['public']['Tables']['patients']['Row']
export type Booking = Database['public']['Tables']['bookings']['Row']
export type Remark = Database['public']['Tables']['remarks']['Row']
