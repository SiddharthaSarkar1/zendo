'use server';
/**
 * @fileOverview This file implements a Genkit flow for breaking down high-level tasks into actionable sub-tasks.
 *
 * - smartTaskBreakdown - A function that handles the task breakdown process.
 * - SmartTaskBreakdownInput - The input type for the smartTaskBreakdown function.
 * - SmartTaskBreakdownOutput - The return type for the smartTaskBreakdown function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SmartTaskBreakdownInputSchema = z.object({
  highLevelTask: z
    .string()
    .describe('A high-level to-do item that needs to be broken down.'),
});
export type SmartTaskBreakdownInput = z.infer<typeof SmartTaskBreakdownInputSchema>;

const SmartTaskBreakdownOutputSchema = z.object({
  subTasks: z
    .array(z.string())
    .describe('A list of specific, actionable sub-tasks for the high-level item.'),
});
export type SmartTaskBreakdownOutput = z.infer<typeof SmartTaskBreakdownOutputSchema>;

export async function smartTaskBreakdown(
  input: SmartTaskBreakdownInput
): Promise<SmartTaskBreakdownOutput> {
  return smartTaskBreakdownFlow(input);
}

const smartTaskBreakdownPrompt = ai.definePrompt({
  name: 'smartTaskBreakdownPrompt',
  input: {schema: SmartTaskBreakdownInputSchema},
  output: {schema: SmartTaskBreakdownOutputSchema},
  prompt: `You are an AI assistant skilled at breaking down complex tasks into actionable, clear sub-tasks.
Given a high-level to-do item, provide a list of specific, achievable steps that a user can follow to complete the main task.
Make sure each sub-task is concise and directly related to the main task.

Return the output as a JSON object with a single field 'subTasks' which is an array of strings.

High-level task: {{{highLevelTask}}}`,
});

const smartTaskBreakdownFlow = ai.defineFlow(
  {
    name: 'smartTaskBreakdownFlow',
    inputSchema: SmartTaskBreakdownInputSchema,
    outputSchema: SmartTaskBreakdownOutputSchema,
  },
  async input => {
    const {output} = await smartTaskBreakdownPrompt(input);
    return output!;
  }
);
