export const OCCASIONS = ['Just dining', 'Birthday', 'Anniversary', 'Other'];
export const SEATING = ['Indoor', 'Outdoor'];
export const TIMES = ['12:00', '12:30', '13:00', '13:30', '17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00'];
export const STORAGE_KEY = 'little-lemon-demo-reservations-v1';

export function dateKey(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}

export function availableTimes(date, reservations = [], now = new Date()) {
  if (!date || date < dateKey(now)) return [];
  return TIMES.filter(time => new Date(`${date}T${time}`) > now &&
    !reservations.some(reservation => reservation.date === date && reservation.time === time));
}

export function validateBooking(data, reservations = [], now = new Date()) {
  const errors = {};
  const parsed = new Date(`${data.date}T00:00:00`);
  if (!data.date) errors.date = 'Choose a reservation date.';
  else if (Number.isNaN(parsed.getTime()) || dateKey(parsed) !== data.date || data.date < dateKey(now)) errors.date = 'Choose today or a future date.';
  if (!data.time) errors.time = 'Select an available time.';
  else if (!availableTimes(data.date, reservations, now).includes(data.time)) errors.time = 'This time is no longer available. Choose another.';
  const guests = Number(data.guests);
  if (!Number.isInteger(guests) || guests < 1 || guests > 8) errors.guests = 'Choose between 1 and 8 guests.';
  if (!SEATING.includes(data.seating)) errors.seating = 'Choose a seating preference.';
  if (!OCCASIONS.includes(data.occasion)) errors.occasion = 'Choose an occasion.';
  return errors;
}

export function validateContact(data) {
  const errors = {};
  if (!data.name.trim()) errors.name = 'Enter your name.';
  else if (data.name.trim().length > 100) errors.name = 'Use 100 characters or fewer.';
  if (!data.email.trim()) errors.email = 'Enter your email address.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) errors.email = 'Enter a valid email address.';
  if (data.phone.trim() && (!/^[+\d\s().-]+$/.test(data.phone) || data.phone.replace(/\D/g, '').length < 7 || data.phone.replace(/\D/g, '').length > 15)) errors.phone = 'Enter a valid phone number.';
  if (data.notes.length > 300) errors.notes = 'Keep requests within 300 characters.';
  return errors;
}

export function readReservations(storage) {
  try {
    const result = JSON.parse(storage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(result) ? result.filter(item => item && typeof item.date === 'string' && typeof item.time === 'string') : [];
  } catch {
    return [];
  }
}

// The capstone uses a local demo store; contact information is never persisted.
export function saveReservation(storage, data, now = new Date()) {
  const reservations = readReservations(storage);
  const errors = { ...validateBooking(data, reservations, now), ...validateContact(data) };
  if (Object.keys(errors).length) return { ok: false, errors };
  const reservation = { date: data.date, time: data.time, guests: Number(data.guests), seating: data.seating, id: `LL-${Math.random().toString(36).slice(2, 8).toUpperCase()}` };
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify([...reservations, reservation]));
    return { ok: true, reservation };
  } catch {
    return { ok: false, errors: { submit: 'Could not save your reservation. Enable browser storage and try again.' } };
  }
}

export function displayTime(time) {
  if (!time) return 'Not selected';
  const [hour, minute] = time.split(':').map(Number);
  return `${hour % 12 || 12}:${String(minute).padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`;
}

export function displayDate(date) {
  if (!date) return 'Not selected';
  return new Date(`${date}T00:00:00`).toLocaleDateString('en-US', { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' });
}
