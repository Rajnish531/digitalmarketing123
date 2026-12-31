import type { Request, Response, NextFunction } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { adminAuth } from '../lib/firebase-admin.ts';
import { resolveAdminAccess } from '../db/repository.ts';

export interface AuthenticatedAdmin {
  id: string;
  uid: string;
  email: string;
  displayName: string | null;
  role: string;
}

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  admin?: AuthenticatedAdmin;
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: Missing authentication token.' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Unauthorized: Empty authentication token.' });
    return;
  }

  try {
    req.user = await adminAuth.verifyIdToken(token);
    next();
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    res.status(401).json({ error: 'Unauthorized: Invalid or expired session token.' });
  }
};

export const requireAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ error: 'Unauthorized.' });
    return;
  }

  const email = (req.user.email ?? '').trim().toLowerCase();
  if (!email) {
    res.status(403).json({ error: 'Forbidden: Verified email address required.' });
    return;
  }

  // Enforce email verification for admin access
  if (req.user.email_verified !== true) {
    res.status(403).json({ error: 'Forbidden: Google email must be verified.' });
    return;
  }

  try {
    const admin = await resolveAdminAccess({
      uid: req.user.uid,
      email,
      displayName: req.user.name ?? null,
    });

    if (!admin) {
      res.status(403).json({
        error: 'Forbidden: This account is not authorized for GI DIGITAL admin access.',
      });
      return;
    }

    req.admin = admin;
    next();
  } catch (error) {
    console.error('Error resolving admin access:', error);
    res.status(500).json({ error: 'Unable to verify administrator privileges right now.' });
  }
};
