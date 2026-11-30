//  A tiny helper module with two functions:
// 1, signToken(payload) — creates a JWT from a payload.
// 2, verifyToken(token) — verifies a JWT and returns the payload (or throws if invalid).

import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

// // Takes a data object → returns a signed token string
// "payload". It's the actual data we want to travel with the token.
// ex, the user info { id: 1, staffId: 'STF-001', name: 'Abdulrahman Ahmed', username: 'admin', role: 'ADMIN',........}
export function signToken(payload) {
  //jwt.sign is a function that takes those three things and returns the signed token string. 
  // it is like requesting : "stamp this paper with my secret ?"
  return jwt.sign(
    payload, // the data (id, username, role, …)
    env.jwtSecret, // secret stamp
    { expiresIn: env.jwtExpiresIn }, // valid for 1 day
  );
}
// Takes a token string → returns the original payload (or throws)
// Verify a JWT and return its payload
// Throws if invalid or expired
export function verifyToken(token) {
  return jwt.verify(
    token, // the client's token
    env.jwtSecret, // same secret used to sign
  );
}
