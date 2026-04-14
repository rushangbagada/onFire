import crypto from "crypto";

const ALGORITHM = "aes-256-gcm";

function getKey(): Buffer {
  const keyHex = process.env.SENTINEL_ENCRYPTION_KEY;
  if (!keyHex || keyHex.length !== 64) {
    throw new Error("Invalid or missing SENTINEL_ENCRYPTION_KEY. Must be 64 hex chars (32 bytes).");
  }
  return Buffer.from(keyHex, "hex");
}

function getPrevKey(): Buffer | null {
  const keyHex = process.env.SENTINEL_ENCRYPTION_KEY_PREV;
  return keyHex && keyHex.length === 64 ? Buffer.from(keyHex, "hex") : null;
}

export function generateIV(): Buffer {
  return crypto.randomBytes(12);
}

export function encrypt(plaintext: string): string {
  const key = getKey();
  const iv = generateIV();
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  
  let ciphertext = cipher.update(plaintext, "utf8", "base64");
  ciphertext += cipher.final("base64");
  const authTag = cipher.getAuthTag().toString("base64");
  
  return JSON.stringify({
    iv: iv.toString("base64"),
    ciphertext,
    authTag
  });
}

export function decrypt(encrypted: string): string {
  try {
    return tryDecrypt(encrypted, getKey());
  } catch (err) {
    const prevKey = getPrevKey();
    if (prevKey) {
      try {
        return tryDecrypt(encrypted, prevKey);
      } catch (err2) {
        throw new Error("Decryption failed with both primary and previous keys.");
      }
    }
    throw err;
  }
}

function tryDecrypt(encrypted: string, key: Buffer): string {
  const { iv, ciphertext, authTag } = JSON.parse(encrypted);
  const decipher = crypto.createDecipheriv(ALGORITHM, key, Buffer.from(iv, "base64"));
  decipher.setAuthTag(Buffer.from(authTag, "base64"));
  
  let plaintext = decipher.update(ciphertext, "base64", "utf8");
  plaintext += decipher.final("utf8");
  return plaintext;
}
