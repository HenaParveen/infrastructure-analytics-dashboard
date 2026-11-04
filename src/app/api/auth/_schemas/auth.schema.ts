import { z } from "zod";


export const loginSchema = z.object({
  email: z.string()
    .trim()
    .pipe(z.email().max(254)),


  // Login is not signup: preserve the exact password; do not trim it.
  password: z.string().min(1).max(256),
}).strict();


export type LoginInput = z.infer<typeof loginSchema>;


// Example REST-provider contract; adapt when the real contract arrives.
export const identityResponseSchema = z.object({
  accessToken: z.string().min(1).max(3500),
});


export const claimsSchema = z.object({
  sub: z.string().min(1).max(200),
  name: z.string().min(1).max(120).optional(),
  scope: z.string().max(1000).default(""),
  exp: z.number().int().positive(),
  iat: z.number().int().nonnegative(),
});