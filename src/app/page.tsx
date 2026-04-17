"use client";

import { useState, useMemo, useTransition } from "react";
import { Plus, Sparkles, Trash2, Loader2, CheckCircle } from "lucide-react";
import { getSmartTaskBreakdown } from "@/app/actions";
import { type Task } from "@/lib/types";
import { ZenDoLogo } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTaskText, setNewTaskText] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "completed">("all");
  const [isAdding, startAddingTransition] = useTransition();
  const { toast } = useToast();

  const handleAddTask = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;

    startAddingTransition(() => {
      const newTask: Task = {
        id: Date.now().toString(),
        text: newTaskText.trim(),
        completed: false,
      };
      setTasks(prevTasks => [newTask, ...prevTasks]);
      setNewTaskText("");
    });
  };

  const handleToggleComplete = (id: string) => {
    setTasks(tasks.map(task =>
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
  };

  const handleDeleteTask = (id: string) => {
    setTasks(tasks.filter(task => task.id !== id));
  };

  const handleBreakdownTask = async (id: string, text: string) => {
    setTasks(tasks.map(task =>
      task.id === id ? { ...task, isBreakingDown: true } : task
    ));

    const result = await getSmartTaskBreakdown(text);

    if ("error" in result) {
      toast({
        variant: "destructive",
        title: "Breakdown Failed",
        description: result.error,
      });
      setTasks(prev => prev.map(task =>
        task.id === id ? { ...task, isBreakingDown: false } : task
      ));
    } else {
      setTasks(prev => prev.map(task =>
        task.id === id ? { ...task, subTasks: result.subTasks, isBreakingDown: false } : task
      ));
    }
  };

  const filteredTasks = useMemo(() => {
    if (filter === "active") {
      return tasks.filter(task => !task.completed);
    }
    if (filter === "completed") {
      return tasks.filter(task => task.completed);
    }
    return tasks;
  }, [tasks, filter]);

  const activeTaskCount = useMemo(() => tasks.filter(task => !task.completed).length, [tasks]);

  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4 sm:p-6 md:p-8">
      <Card className="w-full max-w-2xl shadow-2xl shadow-primary/5">
        <CardHeader className="text-center">
          <div className="flex items-center justify-center gap-2">
            <ZenDoLogo className="h-8 w-8 text-primary" />
            <CardTitle className="font-headline text-3xl font-bold tracking-tight">ZenDo</CardTitle>
          </div>
          <CardDescription>Bring clarity to your tasks, one step at a time.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAddTask} className="flex gap-2">
            <Input
              type="text"
              placeholder="Add a new high-level task..."
              value={newTaskText}
              onChange={(e) => setNewTaskText(e.target.value)}
              disabled={isAdding}
              aria-label="New task input"
            />
            <Button type="submit" disabled={isAdding || !newTaskText.trim()} size="icon" aria-label="Add Task">
              <Plus className="h-5 w-5" />
            </Button>
          </form>

          <Tabs value={filter} onValueChange={(value) => setFilter(value as any)} className="mt-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="active">Active</TabsTrigger>
              <TabsTrigger value="completed">Completed</TabsTrigger>
            </TabsList>
            <TabsContent value={filter} className="mt-4 min-h-[200px] space-y-2">
              {filteredTasks.length > 0 ? (
                <Accordion type="multiple" className="w-full">
                  {filteredTasks.map((task) => (
                    <div key={task.id} className="group flex items-start gap-3 rounded-lg border bg-card p-3 transition-colors hover:bg-secondary/50">
                      <Checkbox
                        id={`task-${task.id}`}
                        checked={task.completed}
                        onCheckedChange={() => handleToggleComplete(task.id)}
                        className="mt-1"
                        aria-labelledby={`label-task-${task.id}`}
                      />
                      <div className="flex-1">
                        <label
                          id={`label-task-${task.id}`}
                          htmlFor={`task-${task.id}`}
                          className={cn(
                            "cursor-pointer text-base font-medium transition-colors",
                            task.completed && "text-muted-foreground line-through"
                          )}
                        >
                          {task.text}
                        </label>
                        {task.subTasks && task.subTasks.length > 0 && (
                          <AccordionItem value={task.id} className="mt-2 border-b-0">
                            <AccordionTrigger className="py-1 text-sm text-muted-foreground hover:no-underline">
                              {task.subTasks.length} sub-tasks
                            </AccordionTrigger>
                            <AccordionContent>
                              <ul className="mt-2 space-y-2 pl-4">
                                {task.subTasks.map((sub, index) => (
                                  <li key={index} className="flex items-start gap-2 text-sm text-foreground">
                                    <CheckCircle className="mt-1 h-4 w-4 flex-shrink-0 text-accent" />
                                    <span>{sub.text}</span>
                                  </li>
                                ))}
                              </ul>
                            </AccordionContent>
                          </AccordionItem>
                        )}
                      </div>
                      <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleBreakdownTask(task.id, task.text)}
                          disabled={task.isBreakingDown || !!task.subTasks}
                          aria-label="Breakdown Task with AI"
                        >
                          {task.isBreakingDown ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Sparkles className="h-4 w-4" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeleteTask(task.id)}
                          className="text-destructive hover:text-destructive"
                          aria-label="Delete Task"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </Accordion>
              ) : (
                <div className="flex h-[150px] flex-col items-center justify-center rounded-md border border-dashed text-center">
                  <p className="text-sm text-muted-foreground">
                    {filter === "completed" ? "No completed tasks yet." : "You're all caught up!"}
                  </p>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
        <CardFooter className="text-sm text-muted-foreground">
          <p>{activeTaskCount} {activeTaskCount === 1 ? 'task' : 'tasks'} remaining</p>
        </CardFooter>
      </Card>
    </main>
  );
}
