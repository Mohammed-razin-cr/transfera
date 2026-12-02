// Shared wire-protocol + crypto helpers for all browser pages.
// Loaded before any page-specific script. Depends on nacl-fast.min.js.

const MSG_METADATA = 0x01, MSG_READY = 0x02, MSG_COMPLETE = 0x03, MSG_ERROR = 0x04;
const MSG_CHUNK = 0x10, MSG_VERSION = 0x20;
const MSG_SDP_OFFER = 0x30, MSG_SDP_ANSWER = 0x31, MSG_ICE_CANDIDATE = 0x32;
const MSG_P2P_READY = 0x33, MSG_P2P_FAIL = 0x34, MSG_PEER_JOIN = 0x35;
const MSG_SESSION_END = 0x36;
const MSG_CLIPBOARD = 0x40;
const MSG_DirectLink_READY = MSG_P2P_READY, MSG_DirectLink_FAIL = MSG_P2P_FAIL;

const PROTOCOL_VERSION = 3;

const ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
  { urls: 'stun:stun.cloudflare.com:3478' }
];

function encode(type, payload) {
  const r = new Uint8Array(5 + payload.length);
  r[0] = type;
  r[1] = (payload.length >> 24) & 0xff;
  r[2] = (payload.length >> 16) & 0xff;
  r[3] = (payload.length >> 8) & 0xff;
  r[4] = payload.length & 0xff;
  r.set(payload, 5);
  return r;
}

function decode(data) {
  if (data.length < 5) return null;
  const type = data[0];
  const len = (data[1] << 24) | (data[2] << 16) | (data[3] << 8) | data[4];
  if (data.length < 5 + len) return null;
  return { type, payload: data.subarray(5, 5 + len) };
}

function encrypt(data, key) {
  const nonce = nacl.randomBytes(24);
  const enc = nacl.secretbox(data, nonce, key);
  const r = new Uint8Array(24 + enc.length);
  r.set(nonce);
  r.set(enc, 24);
  return r;
}

function decrypt(data, key) {
  if (data.length < 24) return null;
  const nonce = data.subarray(0, 24);
  const ct = data.subarray(24);
  return nacl.secretbox.open(ct, nonce, key);
}

function hasWebCrypto() {
  return !!(typeof crypto !== 'undefined' && crypto.subtle && typeof crypto.getRandomValues === 'function');
}

async function importAesGcmKey(rawKey) {
  if (!hasWebCrypto()) return null;
  return crypto.subtle.importKey('raw', rawKey, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
}

async function encryptAesGcm(data, aesKey) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, aesKey, data);
  const out = new Uint8Array(12 + ct.byteLength);
  out.set(iv, 0);
  out.set(new Uint8Array(ct), 12);
  return out;
}

async function decryptAesGcm(data, aesKey) {
  if (data.byteLength < 28) throw new Error('Frame too short');
  const u8 = data instanceof Uint8Array ? data : new Uint8Array(data);
  const iv = u8.subarray(0, 12);
  const ct = u8.subarray(12);
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, aesKey, ct);
  return new Uint8Array(pt);
}

// Vault envelope prefix ("TAG1") identifying hardware AES-256-GCM blobs.
const VAULT_GCM_MAGIC = [0x54, 0x41, 0x47, 0x31];

function isVaultGcmBlob(bytes) {
  return !!(
    bytes &&
    bytes.length >= 4 + 12 + 16 &&
    bytes[0] === VAULT_GCM_MAGIC[0] &&
    bytes[1] === VAULT_GCM_MAGIC[1] &&
    bytes[2] === VAULT_GCM_MAGIC[2] &&
    bytes[3] === VAULT_GCM_MAGIC[3]
  );
}

async function encryptVaultBlob(plaintextBytes, keyBytes) {
  if (!hasWebCrypto()) {
    return encrypt(plaintextBytes, keyBytes);
  }
  const aesKey = await importAesGcmKey(keyBytes);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, aesKey, plaintextBytes);
  const out = new Uint8Array(4 + 12 + ct.byteLength);
  out.set(VAULT_GCM_MAGIC, 0);
  out.set(iv, 4);
  out.set(new Uint8Array(ct), 16);
  return out;
}

async function decryptVaultBlob(encryptedBytes, keyBytes) {
  if (isVaultGcmBlob(encryptedBytes) && hasWebCrypto()) {
    try {
      const aesKey = await importAesGcmKey(keyBytes);
      const iv = encryptedBytes.subarray(4, 16);
      const ct = encryptedBytes.subarray(16);
      const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, aesKey, ct);
      return new Uint8Array(pt);
    } catch (_) {
      // Fall through in case a random NaCl nonce started with TAG1 bytes.
    }
  }
  return decrypt(encryptedBytes, keyBytes);
}

function formatSize(bytes) {
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return (bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1) + ' ' + units[i];
}
