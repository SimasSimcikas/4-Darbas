import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Neteisingas el. paštas"),
  password: z.string().min(4, "Per trumpas slaptažodis"),
});

export const registerSchema = z.object({
  name: z.string().min(2, "Įvesk vardą"),
  email: z.string().email("Neteisingas el. paštas"),
  password: z.string().min(6, "Bent 6 simboliai"),
});
