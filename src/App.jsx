import { useEffect, useRef, useState } from 'react';
import { dateKey, availableTimes, validateBooking, validateContact, readReservations, saveReservation, displayTime, displayDate, OCCASIONS, SEATING } from './booking.js';

const initial = { date: '', time: '', guests: '2', occasion: 'Just dining', seating: 'Indoor', name: '', email: '', phone: '', notes: '' };
const steps = ['Reservation', 'Your details', 'Review'];
const menu = [
  { name: 'Greek salad', description: 'Crisp vegetables, olives, feta, and lemon dressing.', price: '$12' },
  { name: 'Lemon chicken', description: 'Herb-marinated chicken with seasonal vegetables.', price: '$22' },
  { name: 'Lemon cake', description: 'A bright citrus sponge with a silky lemon glaze.', price: '$8' }
];

function Brand() {
  return <span className="brand"><span className="lemon-mark" aria-hidden="true" /> LITTLE <strong>LEMON</strong></span>;
}

function Header() {
  return <header className="site-header"><div className="shell header-inner">
    <a className="brand-link" href="#home" aria-label="Little Lemon home"><Brand /></a>
    <nav aria-label="Main navigation"><a href="#home">Home</a><a href="#about">About</a><a href="#menu">Menu</a><a className="nav-reserve" href="#reserve">Reserve a table</a></nav>
  </div></header>;
}

function Field({ label, name, error, children, optional = false }) {
  return <div className="field"><label htmlFor={name}>{label}{optional ? <span className="optional"> (optional)</span> : <span className="required" aria-hidden="true"> *</span>}</label>
    {children}<p className="field-error" id={`${name}-error`} aria-live="polite">{error || ''}</p>
  </div>;
}

function Summary({ data }) {
  return <dl className="summary">
    <div><dt>Date</dt><dd>{displayDate(data.date)}</dd></div>
    <div><dt>Time</dt><dd>{displayTime(data.time)}</dd></div>
    <div><dt>Guests</dt><dd>{data.guests} {Number(data.guests) === 1 ? 'guest' : 'guests'}</dd></div>
    <div><dt>Seating</dt><dd>{data.seating}</dd></div>
    <div><dt>Occasion</dt><dd>{data.occasion}</dd></div>
  </dl>;
}

function Booking() {
  const [data, setData] = useState(initial);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [reserved, setReserved] = useState(null);
  const [slots, setSlots] = useState(() => readReservations(window.localStorage));
  const heading = useRef(null);
  const wasMounted = useRef(false);
  const times = availableTimes(data.date, slots);

  useEffect(() => {
    if (wasMounted.current) heading.current?.focus({ preventScroll: true });
    else wasMounted.current = true;
  }, [step, reserved]);

  function currentErrors(values = data) {
    return step === 0 ? validateBooking(values, slots) : validateContact(values);
  }
  function change(event) {
    const { name, value } = event.target;
    const next = { ...data, [name]: value, ...(name === 'date' ? { time: '' } : {}) };
    setData(next);
    const latest = currentErrors(next);
    setErrors(old => ({ ...old, [name]: touched[name] ? latest[name] : undefined, ...(name === 'date' ? { time: undefined } : {}) }));
  }
  function blur(event) {
    const { name } = event.target;
    setTouched(old => ({ ...old, [name]: true }));
    setErrors(old => ({ ...old, [name]: currentErrors()[name] }));
  }
  function fieldProps(name) {
    return { id: name, name, value: data[name], onChange: change, onBlur: blur, 'aria-invalid': Boolean(errors[name]), 'aria-describedby': `${name}-error` };
  }
  function next(event) {
    event.preventDefault();
    if (step < 2) {
      const found = currentErrors();
      setErrors(found);
      setTouched(Object.fromEntries(Object.keys(found).map(key => [key, true])));
      if (Object.keys(found).length) {
        document.getElementById(Object.keys(found)[0])?.focus();
        return;
      }
      setTouched({});
      setStep(step + 1);
      return;
    }
    const result = saveReservation(window.localStorage, data);
    if (!result.ok) {
      setErrors(result.errors);
      setSlots(readReservations(window.localStorage));
      if (Object.keys(result.errors).some(key => ['date', 'time', 'guests', 'occasion', 'seating'].includes(key))) setStep(0);
      else if (!result.errors.submit) setStep(1);
      return;
    }
    setReserved(result.reservation);
    setSlots(readReservations(window.localStorage));
  }
  function back() {
    setErrors({});
    setTouched({});
    setStep(step - 1);
  }
  function reset() {
    setData(initial);
    setReserved(null);
    setStep(0);
    setErrors({});
    setTouched({});
  }

  return <section className="booking-section" id="reserve" aria-labelledby="reservation-title">
    <div className="shell booking-layout">
      <aside className="booking-aside">
        <p className="eyebrow">A place at our table</p>
        <h2 id="reservation-title">Good food. Better company.</h2>
        <p>Plan your next dinner, celebration, or spontaneous lunch with us.</p>
        <div className="aside-rule" />
        <p className="hours-label">Opening hours</p><p>Daily · 12 PM – 10 PM</p>
        <p className="hours-label">Reservations</p><p>Up to 8 guests per table</p>
        <p className="demo-note">This is an educational demo. No actual restaurant booking is made.</p>
      </aside>
      <div className="booking-card">
        {reserved ? <div className="confirmation">
          <span className="success-symbol" aria-hidden="true">✓</span>
          <h2 ref={heading} tabIndex={-1}>Reservation confirmed!</h2>
          <p>Thank you, {data.name.trim()}. Your demo reservation has been saved.</p>
          <p className="reference">Reference <strong>{reserved.id}</strong></p>
          <Summary data={data} />
          <p className="muted">No confirmation email is sent in this demonstration.</p>
          <button className="primary" onClick={reset}>Book another table</button>
          <a className="return-link" href="#home">Return to home</a>
        </div> : <>
          <ol className="progress" aria-label="Booking progress">{steps.map((item, index) => <li key={item} className={index === step ? 'active' : index < step ? 'done' : ''} aria-current={index === step ? 'step' : undefined}><span>{index < step ? '✓' : index + 1}</span>{item}</li>)}</ol>
          <h2 ref={heading} tabIndex={-1}>{['Reserve your table', 'Tell us about yourself', 'Review your reservation'][step]}</h2>
          <p className="subtext">{['Choose your date, time, and party size.', 'We only ask for the details needed to reserve a table.', 'Make sure everything looks right before confirming.'][step]}</p>
          <form onSubmit={next} noValidate>
            {step < 2 && <p className="required-note">Fields marked * are required.</p>}
            {step === 0 && <>
              <div className="form-grid"><Field label="Date" name="date" error={errors.date}><input {...fieldProps('date')} type="date" min={dateKey()} required /></Field>
              <Field label="Time" name="time" error={errors.time}><select {...fieldProps('time')} required><option value="">{data.date ? 'Choose a time' : 'Choose a date first'}</option>{times.map(time => <option key={time} value={time}>{displayTime(time)}</option>)}</select></Field></div>
              {data.date && times.length === 0 && <p className="availability-message" role="status">No slots available for this date. Please choose another date.</p>}
              <div className="form-grid"><Field label="Number of guests" name="guests" error={errors.guests}><input {...fieldProps('guests')} type="number" min="1" max="8" step="1" required /></Field>
              <Field label="Occasion" name="occasion" error={errors.occasion}><select {...fieldProps('occasion')} required>{OCCASIONS.map(item => <option key={item}>{item}</option>)}</select></Field></div>
              <Field label="Seating preference" name="seating" error={errors.seating}><select {...fieldProps('seating')} required>{SEATING.map(item => <option key={item}>{item}</option>)}</select></Field>
            </>}
            {step === 1 && <>
              <Field label="Full name" name="name" error={errors.name}><input {...fieldProps('name')} required autoComplete="name" maxLength={100} /></Field>
              <div className="form-grid"><Field label="Email address" name="email" error={errors.email}><input {...fieldProps('email')} type="email" autoComplete="email" required /></Field>
              <Field label="Phone number" name="phone" error={errors.phone} optional><input {...fieldProps('phone')} type="tel" autoComplete="tel" /></Field></div>
              <Field label="Special requests" name="notes" error={errors.notes} optional><textarea {...fieldProps('notes')} maxLength={300} rows={3} placeholder="Allergies, accessibility needs, or a special celebration…" /></Field>
            </>}
            {step === 2 && <>
              <Summary data={data} />
              <dl className="summary contact-summary"><div><dt>Name</dt><dd>{data.name}</dd></div><div><dt>Email</dt><dd>{data.email}</dd></div>{data.phone && <div><dt>Phone</dt><dd>{data.phone}</dd></div>}{data.notes && <div><dt>Requests</dt><dd>{data.notes}</dd></div>}</dl>
              <p className="muted">Your contact details are not stored in this demo.</p>
            </>}
            {errors.submit && <p className="field-error" role="alert">{errors.submit}</p>}
            <div className="form-actions">{step > 0 && <button type="button" className="secondary" onClick={back}>Back</button>}<button type="submit" className="primary">{step === 2 ? 'Confirm reservation' : 'Continue'} <span aria-hidden="true">→</span></button></div>
          </form>
        </>}
      </div>
    </div>
  </section>;
}

function App() {
  return <>
    <a className="skip-link" href="#main">Skip to main content</a>
    <Header />
    <main id="main">
      <section className="hero" id="home" aria-labelledby="hero-title"><div className="shell hero-layout">
        <div className="hero-copy"><p className="eyebrow">Mediterranean dining · Chicago</p><h1 id="hero-title">A little taste<br />of sunshine.</h1><p className="hero-description">Fresh ingredients, familiar Mediterranean flavors, and a warm welcome. Come share a table at Little Lemon.</p><a className="primary hero-cta" href="#reserve">Reserve a table <span aria-hidden="true">→</span></a></div>
        <div className="hero-photo"><img src={`${import.meta.env.BASE_URL}mediterranean.png`} alt="Mediterranean salad, fresh lemons, olives, and bread on a rustic table" /><div className="photo-caption">Freshly prepared, always shared.</div></div>
      </div></section>
      <Booking />
      <section id="menu" className="menu-section shell" aria-labelledby="menu-title"><div className="section-heading"><h2 id="menu-title">From our kitchen</h2><p>A few of our favorites.</p></div><div className="menu-grid">{menu.map(item => <article key={item.name} className="menu-card"><div><h3>{item.name}</h3><span className="price">{item.price}</span></div><p>{item.description}</p></article>)}</div></section>
      <section id="about" className="about-section"><div className="shell"><h2>Made for gathering.</h2><p>Little Lemon is a fictional family-style restaurant inspired by the flavors of the Mediterranean. We believe good meals bring people together.</p><a href="#reserve">Find your table →</a></div></section>
    </main>
    <footer><div className="shell footer-inner"><Brand /><p>© {new Date().getFullYear()} Little Lemon · Educational capstone by Vidhi Dalmia</p><a href="#home">Back to top ↑</a></div></footer>
  </>;
}

export default App;
