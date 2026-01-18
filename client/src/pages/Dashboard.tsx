import { CheckCircle2, Clock, PlayCircle, AlertCircle, TrendingUp, Activity, User } from "lucide-react";
import { useProjects } from "@/hooks/use-projects";
import { useTasks } from "@/hooks/use-tasks";
import { useAuth } from "@/hooks/use-auth";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area,
  Legend
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function Dashboard() {
  const { data: projects, isLoading: loadingProjects } = useProjects();
  const { data: tasks, isLoading: loadingTasks } = useTasks();
  const { user } = useAuth();

  if (loadingProjects || loadingTasks) {
    return (
      <div className="p-8 space-y-6 animate-pulse">
        <div className="h-8 bg-muted rounded w-1/4"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1,2,3,4].map(i => <div key={i} className="h-32 bg-muted rounded-xl"></div>)}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-96 bg-muted rounded-xl"></div>
          <div className="h-96 bg-muted rounded-xl"></div>
        </div>
      </div>
    );
  }

  const assignedTasks = tasks?.filter(t => t.assigneeId === user?.id) || [];

  // Calculate Stats
  const taskStats = tasks?.reduce((acc: any, task) => {
    acc[task.status] = (acc[task.status] || 0) + 1;
    return acc;
  }, {}) || {};

  const totalTasks = tasks?.length || 0;
  const completedTasks = taskStats['done'] || 0;
  const completionRate = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;
  
  const pieData = [
    { name: 'To Do', value: taskStats['todo'] || 0 },
    { name: 'In Progress', value: taskStats['in_progress'] || 0 },
    { name: 'Review', value: taskStats['review'] || 0 },
    { name: 'Done', value: taskStats['done'] || 0 },
  ].filter(d => d.value > 0);

  const projectStatusData = [
    { name: 'Active', count: projects?.filter(p => p.status === 'active').length || 0 },
    { name: 'Completed', count: projects?.filter(p => p.status === 'completed').length || 0 },
    { name: 'Archived', count: projects?.filter(p => p.status === 'archived').length || 0 },
  ];

  // Mock Trend Data
  const trendData = [
    { name: 'Mon', tasks: 4, completed: 2 },
    { name: 'Tue', tasks: 7, completed: 3 },
    { name: 'Wed', tasks: 5, completed: 4 },
    { name: 'Thu', tasks: 8, completed: 6 },
    { name: 'Fri', tasks: 6, completed: 5 },
    { name: 'Sat', tasks: 3, completed: 2 },
    { name: 'Sun', tasks: 2, completed: 2 },
  ];

  const priorityData = [
    { priority: 'High', value: tasks?.filter(t => t.priority === 'high').length || 0 },
    { priority: 'Medium', value: tasks?.filter(t => t.priority === 'medium').length || 0 },
    { priority: 'Low', value: tasks?.filter(t => t.priority === 'low').length || 0 },
  ];

  return (
    <div id="dashboard-report" className="p-8 space-y-8 max-w-[1600px] mx-auto">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Comprehensive project and task analytics</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm text-muted-foreground">Current Date</p>
            <p className="font-semibold text-foreground">{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard 
          title="Total Projects" 
          value={projects?.length || 0} 
          icon={PlayCircle} 
          className="text-blue-600 bg-blue-50" 
        />
        <StatsCard 
          title="Total Tasks" 
          value={totalTasks} 
          icon={CheckCircle2} 
          className="text-indigo-600 bg-indigo-50" 
        />
        <StatsCard 
          title="Completion Rate" 
          value={`${completionRate}%`} 
          icon={Activity} 
          className="text-emerald-600 bg-emerald-50" 
        />
        <StatsCard 
          title="Pending Review" 
          value={taskStats['review'] || 0} 
          icon={AlertCircle} 
          className="text-amber-600 bg-amber-50" 
        />
      </div>

      {/* Assigned Tasks Section */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ duration: 0.4 }}
      >
        <Card className="border-border shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <div>
              <CardTitle>My Tasks</CardTitle>
              <CardDescription>Tasks currently assigned to you</CardDescription>
            </div>
            <User className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {assignedTasks.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4">No tasks assigned to you yet.</p>
            ) : (
              <div className="space-y-4">
                {assignedTasks.map((task) => (
                  <div key={task.id} className="flex items-center justify-between p-3 rounded-lg border border-border/50 hover:bg-muted/30 transition-colors">
                    <div className="flex flex-col gap-1">
                      <span className="text-sm font-medium">{task.title}</span>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-[10px] uppercase">
                          {task.status.replace('_', ' ')}
                        </Badge>
                        <span className="text-[10px] text-muted-foreground">
                          Priority: {task.priority}
                        </span>
                      </div>
                    </div>
                    {task.dueDate && (
                      <span className="text-xs text-muted-foreground">
                        Due: {new Date(task.dueDate).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 0.4 }}
        >
          <Card className="border-border shadow-sm">
            <CardHeader>
              <CardTitle>Task Completion Trend</CardTitle>
              <CardDescription>Daily task activity this week</CardDescription>
            </CardHeader>
            <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData}>
                  <defs>
                    <linearGradient id="colorTasks" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Area type="monotone" dataKey="tasks" stroke="#3b82f6" fillOpacity={1} fill="url(#colorTasks)" strokeWidth={2} />
                  <Area type="monotone" dataKey="completed" stroke="#10b981" fillOpacity={0} strokeWidth={2} />
                  <Legend />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <Card className="border-border shadow-sm">
            <CardHeader>
              <CardTitle>Priority Distribution</CardTitle>
              <CardDescription>Tasks organized by priority level</CardDescription>
            </CardHeader>
            <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={priorityData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E5E7EB" />
                  <XAxis type="number" axisLine={false} tickLine={false} />
                  <YAxis dataKey="priority" type="category" axisLine={false} tickLine={false} />
                  <Tooltip 
                    cursor={{ fill: 'rgba(0,0,0,0.05)' }}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="value" fill="#8b5cf6" radius={[0, 4, 4, 0]} barSize={30} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <Card className="border-border shadow-sm">
            <CardHeader>
              <CardTitle>Task Status Breakdown</CardTitle>
              <CardDescription>Proportional overview of workflow</CardDescription>
            </CardHeader>
            <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 0.4, delay: 0.3 }}
        >
          <Card className="border-border shadow-sm">
            <CardHeader>
              <CardTitle>Project Portfolio</CardTitle>
              <CardDescription>Active vs Completed projects</CardDescription>
            </CardHeader>
            <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={projectStatusData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Line type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={3} dot={{ r: 6, fill: '#3b82f6' }} activeDot={{ r: 8 }} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}

function StatsCard({ title, value, icon: Icon, className }: any) {
  return (
    <Card className="border-border shadow-sm hover:shadow-md transition-shadow">
      <CardContent className="p-6 flex items-center gap-4">
        <div className={`p-3 rounded-xl ${className}`}>
          <Icon className="w-6 h-6" />
        </div>
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <h3 className="text-2xl font-bold text-foreground">{value}</h3>
        </div>
      </CardContent>
    </Card>
  );
}
