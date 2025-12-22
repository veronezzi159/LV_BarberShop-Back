import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const ACCESS_TOKEN_SECRET = process.env.JWT_SECRET || 'defaultsecret';
const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET || 'defaultrefresh';

export const generateAccessToken = (payload: object): string => {
  return jwt.sign(payload, ACCESS_TOKEN_SECRET, { expiresIn: '7d' });
};

export const generateRefreshToken = (payload: object): string => {
  return jwt.sign(payload, REFRESH_TOKEN_SECRET, { expiresIn: '7d' });
};

export const verifyAccessToken = (token: string): object | null => {
  try {
    return jwt.verify(token, ACCESS_TOKEN_SECRET) as object | null;
  } catch {
    return null;
  }
};

export async function hashPassword(password: string): Promise<string> {
  return await bcrypt.hash(password, 10);
}

export const verifyRefreshToken = (token: string): object | null => {
  try {
    return jwt.verify(token, REFRESH_TOKEN_SECRET) as object | null;;
  } catch {
    return null;
  }
};