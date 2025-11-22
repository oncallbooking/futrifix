import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/lib/auth-context";
import { ThemeProvider } from "@/lib/theme-provider";
import NotFound from "@/pages/not-found";
import AuthPage from "@/pages/auth";
import HomePage from "@/pages/home";
import TechniciansPage from "@/pages/technicians";
import JobNewPage from "@/pages/job-new";
import JobDetailPage from "@/pages/job-detail";
import SubscriptionPage from "@/pages/subscription";
import CustomerDashboard from "@/pages/customer-dashboard";
import TechnicianDashboard from "@/pages/technician-dashboard";
import AdminDashboard from "@/pages/admin-dashboard";
import TechnicianProfilePage from "@/pages/technician-profile";
import { Loader2 } from "lucide-react";

function ProtectedRoute({ component: Component, allowedRoles }: { component: any; allowedRoles?: string[] }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return <Redirect to="/auth" />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Redirect to="/" />;
  }

  return <Component />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/auth" component={AuthPage} />
      <Route path="/technicians" component={TechniciansPage} />
      <Route path="/technician/:id" component={TechnicianProfilePage} />
      <Route path="/subscription" component={SubscriptionPage} />
      <Route path="/jobs/new" component={JobNewPage} />
      <Route path="/jobs/:id" component={JobDetailPage} />
      <Route path="/customer/dashboard">
        {() => <ProtectedRoute component={CustomerDashboard} allowedRoles={["customer"]} />}
      </Route>
      <Route path="/technician/dashboard">
        {() => <ProtectedRoute component={TechnicianDashboard} allowedRoles={["technician"]} />}
      </Route>
      <Route path="/admin">
        {() => <ProtectedRoute component={AdminDashboard} allowedRoles={["admin"]} />}
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <ThemeProvider>
          <AuthProvider>
            <Toaster />
            <Router />
          </AuthProvider>
        </ThemeProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
