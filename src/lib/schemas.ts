import { z } from "zod";

export const quoteRequestSchema = z.object({
  customerName: z.string().min(2),
  customerEmail: z.string().email(),
  sourceCurrency: z.string().length(3),
  destinationCurrency: z.string().length(3),
  sourceAmount: z.coerce.number().positive(),
});

export const dealRequestSchema = quoteRequestSchema.extend({
  beneficiaryName: z.string().min(2),
  beneficiaryCountry: z.string().min(2),
  payoutMethod: z.string().min(2),
  purpose: z.string().min(10),
  releaseCondition: z.string().min(5),
});

export type QuoteRequestInput = z.infer<typeof quoteRequestSchema>;
export type DealRequestInput = z.infer<typeof dealRequestSchema>;
