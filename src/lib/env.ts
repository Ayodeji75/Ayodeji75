import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  AUTH_SECRET: z.string().min(16),
  APP_URL: z.string().url(),
  FX_PROVIDER: z.enum(["mock", "currencyapi", "openexchangerates"]).default("mock"),
  FX_API_KEY: z.string().optional().default(""),
  KYC_PROVIDER: z.enum(["mock", "persona", "sumsub"]).default("mock"),
  KYC_API_KEY: z.string().optional().default(""),
  FRAUD_PROVIDER: z.enum(["mock", "seon", "sift"]).default("mock"),
  FRAUD_API_KEY: z.string().optional().default(""),
  ESCROW_PROVIDER: z.enum(["mock", "escrowcom", "mangopay", "liquidtrust"]).default("mock"),
  ESCROW_API_KEY: z.string().optional().default(""),
  NOTIFY_PROVIDER: z.enum(["mock", "resend"]).default("mock"),
  RESEND_API_KEY: z.string().optional().default(""),
  FROM_EMAIL: z.string().email(),
});

export const env = envSchema.parse({
  DATABASE_URL: process.env.DATABASE_URL,
  AUTH_SECRET: process.env.AUTH_SECRET,
  APP_URL: process.env.APP_URL,
  FX_PROVIDER: process.env.FX_PROVIDER,
  FX_API_KEY: process.env.FX_API_KEY,
  KYC_PROVIDER: process.env.KYC_PROVIDER,
  KYC_API_KEY: process.env.KYC_API_KEY,
  FRAUD_PROVIDER: process.env.FRAUD_PROVIDER,
  FRAUD_API_KEY: process.env.FRAUD_API_KEY,
  ESCROW_PROVIDER: process.env.ESCROW_PROVIDER,
  ESCROW_API_KEY: process.env.ESCROW_API_KEY,
  NOTIFY_PROVIDER: process.env.NOTIFY_PROVIDER,
  RESEND_API_KEY: process.env.RESEND_API_KEY,
  FROM_EMAIL: process.env.FROM_EMAIL,
});
