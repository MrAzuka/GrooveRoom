// src/schemas/auth.ts
import { z } from "zod";

// shared: format only, says nothing about whether the account exists
const email = z
  .string()
  .trim()
  .min(1, "Enter your email.")
  .email("Enter a valid email.");

// sign-in: just "not empty"; the server decides if it's correct
export const signInSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password."),
});

// sign-up: real password rules plus a matching confirmation
export const signUpSchema = z
  .object({
    email,
    password: z
      .string()
      .min(8, "Use at least 8 characters.")
      .regex(/[A-Za-z]/, "Include at least one letter.")
      .regex(/[0-9]/, "Include at least one number."),
    confirmPassword: z.string().min(1, "Confirm your password."),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords don't match.",
    path: ["confirmPassword"], // show the error under the confirm field
  });

export type SignInValues = z.infer<typeof signInSchema>;
export type SignUpValues = z.infer<typeof signUpSchema>;
