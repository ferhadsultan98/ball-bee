// The old site's backend: the Firebase database and the Cloudinary account that keeps the pictures.
// The PUBLIC_ values point tests at stand-ins, so that they never touch the real ones.
export const DB = import.meta.env.PUBLIC_DB || 'https://ball-bee-default-rtdb.firebaseio.com';
export const UPLOAD = import.meta.env.PUBLIC_UPLOAD || 'https://api.cloudinary.com/v1_1/dbiltdpxh/image/upload';
export const PRESET = 'farhadsultan';
/** Name and password of the panel, as a hash (PBKDF2). A new one: node tools/gate.mjs */
export const GATE = import.meta.env.PUBLIC_GATE || 'a22807012865618b65805c09d71d5670d6bb478761fca319ae44b64d21a0d18f';
