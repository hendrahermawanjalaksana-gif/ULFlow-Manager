import { useTasks } from "@/hooks/use-tasks";
import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { Card } from "@/components/ui/card";

const localizer = momentLocalizer(moment);

export default function CalendarPage() {
  const { data: tasks, isLoading } = useTasks();

  const events = tasks?.map(t => ({
    id: t.id,
    title: t.title,
    start: t.startDate ? new Date(t.startDate) : new Date(t.createdAt!),
    end: t.dueDate ? new Date(t.dueDate) : new Date(t.createdAt!),
    resource: t,
  })) || [];

  return (
    <div className="p-8 h-full flex flex-col">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-foreground">Calendar</h1>
        <p className="text-muted-foreground mt-1">Timeline view of all project tasks</p>
      </div>

      <Card className="flex-1 p-6 border-border shadow-sm">
        {isLoading ? (
          <div className="h-full w-full bg-muted animate-pulse rounded-lg" />
        ) : (
          <Calendar
            localizer={localizer}
            events={events}
            startAccessor="start"
            endAccessor="end"
            style={{ height: '100%' }}
            views={['month', 'week', 'day', 'agenda']}
            defaultView="month"
            tooltipAccessor="title"
          />
        )}
      </Card>
    </div>
  );
}
