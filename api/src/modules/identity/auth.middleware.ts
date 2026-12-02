import type { NextFunction, Request, Response } from "express";
import { ObjectId } from "mongodb";
import { db } from "../../config/db.ts";

export type Role = "passenger" | "operator" | "admin";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: Role;
}

interface SessionDoc {
  _id: ObjectId;
  token: string;
  userId: ObjectId;
  expiresAt: Date;
}

interface UserDoc {
  _id: ObjectId;
  email: string;
  name: string;
  role?: Role;
}

const SESSION_COOKIE_NAMES = [
  "better-auth.session_token",
  "__Secure-better-auth.session_token",
];

const getCookie = (header: string | undefined, name: string): string | undefined => {
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const separator = part.indexOf("=");
    if (separator === -1) continue;
    if (part.slice(0, separator).trim() === name) {
      return decodeURIComponent(part.slice(separator + 1).trim());
    }
  }
  return undefined;
};

// Better Auth signs the cookie as "<token>.<signature>"; the DB stores the token.
const readSessionToken = (req: Request): string | undefined => {
  for (const name of SESSION_COOKIE_NAMES) {
    const value = getCookie(req.headers.cookie, name);
    if (value) return value.split(".")[0];
  }
  return undefined;
};

const unauthorized = (res: Response, message: string) =>
  res.status(401).json({ error: { code: "UNAUTHENTICATED", message } });

export const requireAuth = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = readSessionToken(req);
    if (!token) return unauthorized(res, "Authentication required.");

    const session = await db
      .collection<SessionDoc>("session")
      .findOne({ token, expiresAt: { $gt: new Date() } });
    if (!session) return unauthorized(res, "Session is invalid or expired.");

    const user = await db.collection<UserDoc>("user").findOne({ _id: session.userId });
    if (!user) return unauthorized(res, "Session user no longer exists.");

    req.user = {
      id: user._id.toHexString(),
      email: user.email,
      name: user.name,
      role: user.role ?? "passenger",
    };
    return next();
  } catch (error) {
    return next(error);
  }
};

export const requireRole =
  (...roles: Role[]) =>
  (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) return unauthorized(res, "Authentication required.");
    if (!roles.includes(req.user.role)) {
      return res
        .status(403)
        .json({ error: { code: "FORBIDDEN", message: "Insufficient permissions." } });
    }
    return next();
  };
