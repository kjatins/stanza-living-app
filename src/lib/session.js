/* Hand-off between the two apps. The Explore app writes a booking when a room is
 * reserved; the Resident app reads it (and its own login session) on start-up. */
const BOOKING = 'stanza.booking', SESSION = 'stanza.residentSession';
const read = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
const write = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage unavailable */ } };

export const getBooking = () => read(BOOKING);
export const saveBooking = b => write(BOOKING, b);
export const hasSession = () => !!read(SESSION);
export const startSession = phone => write(SESSION, { phone, at: Date.now() });
export const endSession = () => write(SESSION, null);

/** Relative URLs so both apps work from the dev server and from dist/. */
export const RESIDENT_APP_URL = 'resident.html';
export const EXPLORE_APP_URL = './';
