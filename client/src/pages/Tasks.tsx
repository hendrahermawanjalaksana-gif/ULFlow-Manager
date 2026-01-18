import { CommentSection } from "@/components/task/comment-section";
import { useState } from "react";
import { useTasks, useCreateTask, useUpdateTask, useDeleteTask } from "@/hooks/use-tasks";
import { useProjects } from "@/hooks/use-projects";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { TaskForm } from "@/components/TaskForm";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, List as ListIcon, Kanban as KanbanIcon, Calendar as CalendarIcon, GanttChart as GanttIcon, MoreVertical } from "lucide-react";
import { cn } from "@/lib/utils";
import { Task } from "@shared/schema";
import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { Gantt, Task as GanttTask } from 'gantt-task-react';
import "gantt-task-react/dist/index.css";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const localizer = momentLocalizer(moment);

export default function Tasks() {
  const { data: tasks, isLoading } = useTasks();
  const { data: projects } = useProjects();
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const onDragEnd = (result: any) => {
    if (!result.destination) return;
    const { draggableId, destination } = result;
    const newStatus = destination.droppableId;
    updateTask.mutate({ id: parseInt(draggableId), status: newStatus });
  };

  const columns = [
    { id: "todo", title: "To Do", color: "bg-slate-100 border-slate-200" },
    { id: "in_progress", title: "In Progress", color: "bg-blue-50 border-blue-200" },
    { id: "review", title: "Review", color: "bg-amber-50 border-amber-200" },
    { id: "done", title: "Done", color: "bg-emerald-50 border-emerald-200" },
  ];

  // Calendar Events
  const events = tasks?.map(t => ({
    id: t.id,
    title: t.title,
    start: t.startDate ? new Date(t.startDate) : new Date(t.createdAt!),
    end: t.dueDate ? new Date(t.dueDate) : new Date(t.createdAt!),
    resource: t
  })) || [];

  // Gantt Tasks
  const ganttTasks: GanttTask[] = tasks?.map(t => ({
    start: t.startDate ? new Date(t.startDate) : new Date(t.createdAt!),
    end: t.dueDate ? new Date(t.dueDate) : new Date(new Date().setDate(new Date().getDate() + 1)),
    name: t.title,
    id: t.id.toString(),
    type: 'task',
    progress: t.progress || 0,
    isDisabled: false,
    styles: { progressColor: '#3b82f6', progressSelectedColor: '#2563eb' },
  })) || [];

  return (
    <div className="p-8 space-y-8 h-full flex flex-col">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Tasks</h1>
          <p className="text-muted-foreground mt-1">Manage tasks across all projects</p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)} className="shadow-lg shadow-primary/25">
          <Plus className="w-4 h-4 mr-2" />
          Add Task
        </Button>
      </div>

      <Tabs defaultValue="kanban" className="flex-1 flex flex-col">
        <div className="flex justify-between items-center mb-6">
          <TabsList className="bg-white border border-border">
            <TabsTrigger value="kanban" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary">
              <KanbanIcon className="w-4 h-4 mr-2" /> Kanban
            </TabsTrigger>
            <TabsTrigger value="list" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary">
              <ListIcon className="w-4 h-4 mr-2" /> List
            </TabsTrigger>
            <TabsTrigger value="calendar" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary">
              <CalendarIcon className="w-4 h-4 mr-2" /> Calendar
            </TabsTrigger>
            <TabsTrigger value="gantt" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary">
              <GanttIcon className="w-4 h-4 mr-2" /> Gantt
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="kanban" className="flex-1 h-full">
          {isLoading ? (
            <div className="grid grid-cols-4 gap-6 animate-pulse">
              {[1,2,3,4].map(i => <div key={i} className="h-96 bg-muted rounded-xl"></div>)}
            </div>
          ) : (
            <DragDropContext onDragEnd={onDragEnd}>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 h-full items-start">
                {columns.map(col => (
                  <Droppable key={col.id} droppableId={col.id}>
                    {(provided) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={cn("p-4 rounded-xl border h-full min-h-[500px] flex flex-col bg-opacity-50", col.color)}
                      >
                        <h3 className="font-semibold text-foreground mb-4 flex items-center justify-between">
                          {col.title}
                          <span className="text-xs bg-white px-2 py-1 rounded-full border border-black/5 text-muted-foreground">
                            {tasks?.filter(t => t.status === col.id).length || 0}
                          </span>
                        </h3>
                        <div className="space-y-3">
                          {tasks?.filter(t => t.status === col.id).map((task, index) => (
                            <Draggable key={task.id} draggableId={task.id.toString()} index={index}>
                              {(provided, snapshot) => (
                                <div
                                  ref={provided.innerRef}
                                  {...provided.draggableProps}
                                  {...provided.dragHandleProps}
                                  onClick={() => setEditingTask(task)}
                                  className={cn(
                                    "bg-white p-4 rounded-lg border border-border shadow-sm hover:shadow-md transition-shadow group relative cursor-pointer",
                                    snapshot.isDragging && "shadow-lg rotate-2"
                                  )}
                                >
                                  <div className="flex justify-between items-start mb-2">
                                    <span className={cn(
                                      "text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded",
                                      task.priority === 'high' ? "bg-red-100 text-red-700" :
                                      task.priority === 'medium' ? "bg-yellow-100 text-yellow-700" :
                                      "bg-green-100 text-green-700"
                                    )}>
                                      {task.priority}
                                    </span>
                                    <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute top-2 right-2">
                                      <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                          <Button variant="ghost" size="icon" className="h-6 w-6">
                                            <MoreVertical className="h-3 w-3" />
                                          </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                          <DropdownMenuItem onClick={() => setEditingTask(task)}>Edit</DropdownMenuItem>
                                          <DropdownMenuItem className="text-destructive" onClick={() => deleteTask.mutate(task.id)}>Delete</DropdownMenuItem>
                                        </DropdownMenuContent>
                                      </DropdownMenu>
                                    </div>
                                  </div>
                                  <h4 className="font-medium text-foreground text-sm line-clamp-2">{task.title}</h4>
                                  <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                                    <span>{projects?.find(p => p.id === task.projectId)?.name}</span>
                                  </div>
                                </div>
                              )}
                            </Draggable>
                          ))}
                        </div>
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                ))}
              </div>
            </DragDropContext>
          )}
        </TabsContent>

        <TabsContent value="list" className="mt-0">
          <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted text-muted-foreground font-medium border-b border-border">
                <tr>
                  <th className="px-6 py-3">Title</th>
                  <th className="px-6 py-3">Project</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Priority</th>
                  <th className="px-6 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {tasks?.map(task => (
                  <tr key={task.id} className="hover:bg-muted/50 transition-colors">
                    <td className="px-6 py-3 font-medium text-foreground">{task.title}</td>
                    <td className="px-6 py-3 text-muted-foreground">{projects?.find(p => p.id === task.projectId)?.name}</td>
                    <td className="px-6 py-3">
                      <span className="capitalize px-2 py-1 rounded-full bg-muted text-xs border border-border">{task.status.replace('_', ' ')}</span>
                    </td>
                    <td className="px-6 py-3 capitalize">{task.priority}</td>
                    <td className="px-6 py-3">
                      <Button variant="ghost" size="sm" onClick={() => setEditingTask(task)}>Edit</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="calendar" className="mt-0 h-[600px] bg-white rounded-xl border border-border p-4 shadow-sm">
          <Calendar
            localizer={localizer}
            events={events}
            startAccessor="start"
            endAccessor="end"
            style={{ height: '100%' }}
            onSelectEvent={(e: any) => setEditingTask(e.resource)}
          />
        </TabsContent>

        <TabsContent value="gantt" className="mt-0 h-[600px] bg-white rounded-xl border border-border p-4 shadow-sm overflow-auto">
          {ganttTasks.length > 0 ? (
            <Gantt 
              tasks={ganttTasks} 
              viewMode="Day" 
              columnWidth={60} 
              listCellWidth="155px"
              barBackgroundColor="#3b82f6"
              barProgressColor="#2563eb"
            />
          ) : (
            <div className="h-full flex items-center justify-center text-muted-foreground">
              No tasks with dates scheduled.
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Task Dialog */}
      <Dialog open={isCreateOpen || !!editingTask} onOpenChange={(open) => {
        if (!open) {
          setIsCreateOpen(false);
          setEditingTask(null);
        }
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingTask ? "Edit Task" : "Create New Task"}</DialogTitle>
          </DialogHeader>
          <TaskForm 
            defaultValues={editingTask || undefined}
            isLoading={createTask.isPending || updateTask.isPending}
            onSubmit={(data) => {
              if (editingTask) {
                updateTask.mutate({ id: editingTask.id, ...data }, {
                  onSuccess: () => setEditingTask(null)
                });
              } else {
                createTask.mutate(data, {
                  onSuccess: () => setIsCreateOpen(false)
                });
              }
            }}
          />
          {editingTask && <CommentSection taskId={editingTask.id} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}
