export type Task = {
  id: string;
  text: string;
  completed: boolean;
  subTasks?: { text: string }[];
  isBreakingDown?: boolean;
};
