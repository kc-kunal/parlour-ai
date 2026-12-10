// Gemini function calling ke liye sabhi 6 parlour tools ke schemas define karta hai
import { Type } from '@google/genai';

export const toolDeclarations = [
  {
    name: 'get_services',
    description: 'Get active parlour services with price, duration, and serviceId.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        category: {
          type: Type.STRING,
          description: 'Optional category filter like Threading, Waxing, Facial, Hair, Makeup, Mehndi.',
        },
      },
    },
  },
  {
    name: 'check_available_slots',
    description: 'Check open 30-minute appointment slots for a date (YYYY-MM-DD) and serviceId.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        date: {
          type: Type.STRING,
          description: 'Appointment date in YYYY-MM-DD format in Asia/Kolkata timezone.',
        },
        serviceId: {
          type: Type.STRING,
          description: 'The service document id from get_services.',
        },
      },
      required: ['date', 'serviceId'],
    },
  },
  {
    name: 'book_appointment',
    description: 'Book an appointment after customer confirms service, date, and time.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING, description: 'Customer full name.' },
        phone: { type: Type.STRING, description: 'Customer phone number.' },
        serviceId: { type: Type.STRING, description: 'Service document id.' },
        startTime: {
          type: Type.STRING,
          description: 'Start datetime in ISO or YYYY-MM-DD HH:MM format in Asia/Kolkata timezone.',
        },
      },
      required: ['name', 'phone', 'serviceId', 'startTime'],
    },
  },
  {
    name: 'get_my_appointments',
    description: 'Get upcoming booked appointments for a customer phone number.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        phone: { type: Type.STRING, description: 'Customer phone number.' },
      },
      required: ['phone'],
    },
  },
  {
    name: 'cancel_appointment',
    description: 'Cancel an existing appointment if it belongs to the given phone number.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        appointmentId: { type: Type.STRING, description: 'Appointment document id.' },
        phone: { type: Type.STRING, description: 'Customer phone number for ownership check.' },
      },
      required: ['appointmentId', 'phone'],
    },
  },
  {
    name: 'escalate_to_owner',
    description: 'Escalate complaints, refunds, skin reactions, custom bridal requests, or unclear issues to the owner.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        reason: { type: Type.STRING, description: 'Short reason why owner attention is needed.' },
      },
      required: ['reason'],
    },
  },
];
