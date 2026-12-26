# Little Lemon — Front-End Developer Capstone

A React restaurant website with a mobile-first, accessible table reservation flow, by Vidhi Dalmia.

## Run locally

Requirements: Node.js 18+ and npm.

```sh
npm install
npm start
```

Open the local URL printed in the terminal (usually http://localhost:5173).

```sh
npm test
npm run build
npm run preview
```

## User experience

The reservation journey moves from the landing page to booking details, customer information, a review screen and confirmation. The visual approach uses Little Lemon-inspired green and yellow, readable serif headings, accessible labels, explicit error feedback and a responsive single-column layout on small screens. The user can return to previous steps without losing their input.

## Features

- Date, available times, guest count (1–8), occasion and seating.
- Required name and email, optional phone and special requests.
- Inline validation on blur and validation before advancing or submitting.
- No reservations in the past, no duplicate time slots in the current browser, error messages for failed storage, review and confirmation with a booking reference.
- Semantic landmarks, keyboard focus, visible focus indicators, skip link, meaningful image description, reduced motion support and responsive CSS.
- Unit tests for validation, available times, save behavior, edge cases and display formatting.

## Project structure

- `src/App.jsx`: reusable page and form components.
- `src/booking.js`: pure validation, availability and local demo persistence.
- `src/styles.css`: responsive design.
- `tests/booking.test.js`: unit tests using Node's test runner.
- `public/`: original visual asset.

## Demo limitations

The restaurant is fictional. This educational front-end demo uses deterministic sample time slots and browser localStorage, not a real reservation backend. No personal contact information is stored, no email is sent, and bookings are not shared across devices. The same local slot can only be reserved once for demonstration purposes. Clearing site storage resets reservations.

For real deployment, connect to a server that validates reservation availability and confirms bookings atomically.

## Manual review

Choose a future date and available time, enter guest count and continue. Submit empty fields and an invalid email to check meaningful feedback. Enter valid details, review them, go back and edit, then confirm. Try the same date and time again. Resize the browser to mobile size and navigate using the keyboard.
