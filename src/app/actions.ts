'use server';

import { smartTaskBreakdown } from '@/ai/flows/smart-task-breakdown-flow';

export async function getSmartTaskBreakdown(taskText: string): Promise<{ subTasks: { text: string }[] } | { error: string }> {
  if (!taskText || taskText.trim().length === 0) {
    return { error: 'Task text cannot be empty.' };
  }

  try {
    const result = await smartTaskBreakdown({ highLevelTask: taskText });
    if (!result || !result.subTasks) {
      return { error: 'Could not generate sub-tasks. The AI model might have returned an unexpected response.' };
    }
    return { subTasks: result.subTasks.map(t => ({ text: t })) };
  } catch (error) {
    console.error('Error in getSmartTaskBreakdown:', error);
    return { error: 'An unexpected error occurred while breaking down the task.' };
  }
}
