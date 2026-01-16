import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";
import { AppSidebar } from "@/components/Sidebar";
import { Loader2 } from "lucide-react";

// Pages
import AuthPage from "@/pages/Auth";
import Dashboard from "@/pages/Dashboard";
import Projects from "@/pages/Projects";
import Tasks from "@/pages/Tasks";
import CalendarPage from "@/pages/CalendarPage";
import UsersPage from "@/pages/Users";
import NotFound from "@/pages/not-found";

function PrivateRoute({ component: Component }: { component: React.ComponentType }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    window.location.href = "/auth";
    return null;
  }

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <AppSidebar />
      <main className="flex-1 overflow-y-auto bg-slate-50/50">
        <Component />
      </main>
    </div>
  );
}

function Router() {
  const { isAuthenticated, isLoading } = useAuth();
  const [location] = useLocation();

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Redirect to auth if not logged in and not on auth page
  if (!isAuthenticated && location !== "/auth") {
    return <AuthPage />;
  }

  // Redirect to dashboard if logged in and on auth page
  if (isAuthenticated && location === "/auth") {
    window.location.href = "/";
    return null;
  }

  return (
    <Switch>
      <Route path="/auth" component={AuthPage} />
      
      <Route path="/">
        <PrivateRoute component={Dashboard} />
      </Route>
      <Route path="/projects">
        <PrivateRoute component={Projects} />
      </Route>
      <Route path="/tasks">
        <PrivateRoute component={Tasks} />
      </Route>
      <Route path="/calendar">
        <PrivateRoute component={CalendarPage} />
      </Route>
      <Route path="/team">
        <PrivateRoute component={UsersPage} />
      </Route>
      <Route path="/reports">
        <PrivateRoute component={Dashboard} /> {/* Reusing Dashboard for MVP reports */}
      </Route>
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
