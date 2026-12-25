// The old site's backend: the Firebase database and the Cloudinary account that keeps the pictures.
// The PUBLIC_ values point tests at stand-ins, so that they never touch the real ones.
export const DB = import.meta.env.PUBLIC_DB || 'https://ball-bee-default-rtdb.firebaseio.com';
export const UPLOAD = import.meta.env.PUBLIC_UPLOAD || 'https://api.cloudinary.com/v1_1/dbiltdpxh/image/upload';
export const PRESET = 'farhadsultan';
// Signing in to the panel is Firebase's own (Authentication, e-mail and password). The key only names the project;
// what may be read and written is decided by the database's rules (tools/firebase-rules.json).
const KEY = 'AIzaSyA10P0eLd-NWyUunvcqx42ggvKb7jHMRs0';
const MOCK = import.meta.env.PUBLIC_AUTH;
export const SIGN_IN = MOCK ? `${MOCK}/sign` : `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${KEY}`;
export const RENEW = MOCK ? `${MOCK}/renew` : `https://securetoken.googleapis.com/v1/token?key=${KEY}`;
