import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import prisma from '../config/prisma';
import User from '../models/User';

interface JwtPayload {
  id: string;
}

// Extend Request interface to include user
declare global {
  namespace Express {
    interface Request {
      user?: any;
    }
  }
}

const sanitizeUser = (user: any) => {
  if (!user) return user;
  const {
    password: _password,
    passwordResetOtpHash: _otpHash,
    passwordResetTokenHash: _tokenHash,
    ...safeUser
  } = user;
  return safeUser;
};

const authenticate = async (req: Request, res: Response, next: NextFunction, identityOnly: boolean) => {
  let token: string | undefined;

  // 1. Extract token from header or query param
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    const parts = req.headers.authorization.split(' ');
    if (parts.length === 2 && parts[1] && parts[1] !== 'null' && parts[1] !== 'undefined') {
      token = parts[1];
    }
  } else if (req.query && req.query.token) {
    token = String(req.query.token);
  }

  const secret = process.env.JWT_SECRET;
  if (token && secret) {
    try {
      const decoded = jwt.verify(token, secret, { algorithms: ['HS256'] }) as JwtPayload;
      if (typeof decoded.id === 'string' && decoded.id) {
        if (prisma) {
          const user = await prisma.user.findUnique({
            where: { id: decoded.id },
            ...(identityOnly && { select: { id: true, role: true } }),
          });
          if (user) req.user = { ...sanitizeUser(user), _id: user.id };
        }
        if (!req.user && mongoose.connection.readyState === 1 && mongoose.isValidObjectId(decoded.id)) {
          const user = await User.findById(decoded.id).select(identityOnly ? 'role' : '');
          if (user) req.user = sanitizeUser(user.toObject());
        }
      }
    } catch {
      return res.status(401).json({ message: 'Authentication required. Please log in.' });
    }
  }

  if (req.user) return next();

  // 4. If no valid user found
  return res.status(401).json({ message: 'Authentication required. Please log in.' });
};

export const protect = (req: Request, res: Response, next: NextFunction) => authenticate(req, res, next, false);
export const protectAccountIdentity = (req: Request, res: Response, next: NextFunction) => authenticate(req, res, next, true);

export const admin = (req: Request, res: Response, next: NextFunction) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  return res.status(403).json({ message: 'Not authorized as an admin' });
};

export const adminOrEmployee = (req: Request, res: Response, next: NextFunction) => {
  if (req.user && (req.user.role === 'admin' || req.user.role === 'employee')) {
    return next();
  }
  return res.status(403).json({ message: 'Admin or Employee access required' });
};

export const employerOrAdmin = (req: Request, res: Response, next: NextFunction) => {
  if (req.user && (req.user.role === 'employer' || req.user.role === 'admin' || req.user.role === 'employee')) {
    return next();
  }
  return res.status(403).json({ message: 'Employer, Admin or Employee access required' });
};
