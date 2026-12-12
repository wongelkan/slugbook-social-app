import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

/**
 * @param {object} data - payload to embed in the token
 * @returns {string} signed JWT string
 */
// sign payload into JWT (HS256, 30min expiry) for login response
export function sign(data) {
  return jwt.sign(data, process.env.SECRET, {
    expiresIn: '30m',
    algorithm: 'HS256',
  });
}

// code copied from 11.Auth lecture slide 35
/**
 * verify JWT and return decoded payload without iat/exp
 * throws if the token is invalid or expired
 * @param {string} token - JWT string to verify
 * @returns {object} decoded payload
 */
export function verify(token) {
  let data;
  jwt.verify(token, process.env.SECRET, (err, plain) => {
    if (err) throw err;
    data = plain;
    delete data.iat;
    delete data.exp;
  });
  return data;
}
