import * as jose from "jose";

const getJwtSecret = (): Uint8Array => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("JWT_SECRET environment variable is required in production.");
    }
    console.warn("⚠️ JWT_SECRET not provided, using insecure development fallback.");
    return new TextEncoder().encode("insecure-dev-fallback-secret-key-at-least-32-chars-long");
  }
  return new TextEncoder().encode(secret);
};

// PBKDF2 secure password hashing using standard Web Crypto (Edge-safe)
export async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const passwordBuffer = encoder.encode(password);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  
  const key = await crypto.subtle.importKey(
    "raw",
    passwordBuffer,
    { name: "PBKDF2" },
    false,
    ["deriveBits"]
  );
  
  const derivedKey = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: salt,
      iterations: 100000,
      hash: "SHA-256"
    },
    key,
    256
  );
  
  const hashHex = Array.from(new Uint8Array(derivedKey))
    .map(b => b.toString(16).padStart(2, "0"))
    .join("");
  
  const saltHex = Array.from(salt)
    .map(b => b.toString(16).padStart(2, "0"))
    .join("");
  
  return `${saltHex}:${hashHex}`;
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  try {
    const parts = storedHash.split(":");
    if (parts.length !== 2) return false;
    const [saltHex, originalHashHex] = parts;
    
    const encoder = new TextEncoder();
    const passwordBuffer = encoder.encode(password);
    
    // Parse hex salt back to Uint8Array
    const saltMatch = saltHex.match(/.{1,2}/g);
    if (!saltMatch) return false;
    const salt = new Uint8Array(saltMatch.map(byte => parseInt(byte, 16)));
    
    const key = await crypto.subtle.importKey(
      "raw",
      passwordBuffer,
      { name: "PBKDF2" },
      false,
      ["deriveBits"]
    );
    
    const derivedKey = await crypto.subtle.deriveBits(
      {
        name: "PBKDF2",
        salt: salt,
        iterations: 100000,
        hash: "SHA-256"
      },
      key,
      256
    );
    
    const hashHex = Array.from(new Uint8Array(derivedKey))
      .map(b => b.toString(16).padStart(2, "0"))
      .join("");
    
    // Constant time comparison (simple secure check)
    if (hashHex.length !== originalHashHex.length) return false;
    let result = 0;
    for (let i = 0; i < hashHex.length; i++) {
      result |= hashHex.charCodeAt(i) ^ originalHashHex.charCodeAt(i);
    }
    return result === 0;
  } catch (e) {
    console.error("Password verification error:", e);
    return false;
  }
}

// Session signing and verification using jose
export async function signSession(payload: { userId: string; username: string }, expiry: string = "2h"): Promise<string> {
  const secret = getJwtSecret();
  return new jose.SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiry)
    .sign(secret);
}

export async function verifySession(token: string): Promise<{ userId: string; username: string } | null> {
  try {
    const secret = getJwtSecret();
    const { payload } = await jose.jwtVerify(token, secret, {
      algorithms: ["HS256"],
    });
    return payload as { userId: string; username: string };
  } catch (err) {
    return null;
  }
}
