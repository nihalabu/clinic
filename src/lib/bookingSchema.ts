import { z } from 'zod'

// Today's date string "YYYY-MM-DD" for min date validation
const todayStr = () => new Date().toISOString().split('T')[0]

export const bookingSchema = z.object({
  name: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name is too long'),

  phone: z
    .string()
    .regex(
      /^[6-9]\d{9}$/,
      'Enter a valid 10-digit Indian mobile number (starting with 6-9)'
    ),

  email: z
    .string()
    .email('Enter a valid email address')
    .optional()
    .or(z.literal('')),

  date: z
    .string()
    .min(1, 'Please select a date')
    .refine((val) => val >= todayStr(), {
      message: 'Date cannot be in the past',
    })
    .refine(
      (val) => {
        // 0 = Sunday — clinic is closed
        const day = new Date(val + 'T00:00:00').getDay()
        return day !== 0
      },
      { message: 'The clinic is closed on Sundays' }
    ),

  timeSlot: z.string().min(1, 'Please select a time slot'),

  reason: z.string().max(500, 'Reason is too long').optional().or(z.literal('')),
})

export type BookingFormValues = z.infer<typeof bookingSchema>
