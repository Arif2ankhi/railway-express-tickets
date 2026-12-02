import type { AuthUser } from "../modules/identity/auth.middleware.ts";

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export {};
