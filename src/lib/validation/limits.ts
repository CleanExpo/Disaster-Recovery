import { z } from 'zod';

/** The most characters a rule lets an answer have, so a box can stop there. Undefined when the rule sets none. */
export function maxLengthOf(schema: z.AnyZodObject, field: string): number | undefined {
  let rule: z.ZodTypeAny | undefined = schema.shape[field];
  while (
    rule instanceof z.ZodOptional ||
    rule instanceof z.ZodDefault ||
    rule instanceof z.ZodEffects
  ) {
    rule = rule instanceof z.ZodEffects ? rule.innerType() : rule._def.innerType;
  }
  return rule instanceof z.ZodString ? (rule.maxLength ?? undefined) : undefined;
}
