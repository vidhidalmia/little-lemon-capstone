import test from 'node:test';
import assert from 'node:assert/strict';
import { availableTimes, validateBooking, validateContact, saveReservation, readReservations, displayTime, STORAGE_KEY } from '../src/booking.js';

const now = new Date(2026, 11, 25, 15, 0);
const valid = { date: '2026-12-26', time: '18:00', guests: '2', seating: 'Indoor', occasion: 'Just dining', name: 'Emily', email: 'emily@example.com', phone: '', notes: '' };
const fakeStorage = () => { const data = new Map(); return { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) }; };

test('valid reservation and contact have no errors', () => {
  assert.deepEqual(validateBooking(valid, [], now), {});
  assert.deepEqual(validateContact(valid), {});
});
test('date and time are required', () => {
  const errors = validateBooking({ ...valid, date: '', time: '' }, [], now);
  assert.ok(errors.date); assert.ok(errors.time);
});
test('past and impossible dates are rejected', () => {
  assert.ok(validateBooking({ ...valid, date: '2026-12-24' }, [], now).date);
  assert.ok(validateBooking({ ...valid, date: '2026-02-31' }, [], now).date);
});
test('guest count is integer between one and eight', () => {
  for (const guests of ['0', '9', '1.5', '']) assert.ok(validateBooking({ ...valid, guests }, [], now).guests);
  for (const guests of ['1', '8']) assert.equal(validateBooking({ ...valid, guests }, [], now).guests, undefined);
});
test('past time slots and occupied slots are excluded', () => {
  assert.ok(!availableTimes('2026-12-25', [], now).includes('13:00'));
  assert.ok(!availableTimes(valid.date, [{ date: valid.date, time: valid.time }], now).includes(valid.time));
});
test('required contact fields and malformed emails are rejected', () => {
  assert.ok(validateContact({ ...valid, name: ' ', email: '' }).name);
  assert.ok(validateContact({ ...valid, email: 'not-an-email' }).email);
});
test('invalid phone and excessively long requests are rejected', () => {
  assert.ok(validateContact({ ...valid, phone: 'abc' }).phone);
  assert.ok(validateContact({ ...valid, notes: 'a'.repeat(301) }).notes);
});
test('reservation saves and prevents repeated booking of a slot', () => {
  const storage = fakeStorage();
  assert.equal(saveReservation(storage, valid, now).ok, true);
  assert.equal(readReservations(storage).length, 1);
  assert.equal(saveReservation(storage, valid, now).ok, false);
  assert.equal(JSON.parse(storage.getItem(STORAGE_KEY))[0].email, undefined);
});
test('storage failures are reported meaningfully', () => {
  const storage = { getItem: () => null, setItem: () => { throw Error('blocked'); } };
  assert.ok(saveReservation(storage, valid, now).errors.submit);
});
test('display time handles noon and evening', () => {
  assert.equal(displayTime('12:00'), '12:00 PM');
  assert.equal(displayTime('18:30'), '6:30 PM');
});
