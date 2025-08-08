import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import AdminDashboard from "@/pages/AdminDashboard";
import UserDashboard from "@/pages/UserDashboard";
import StoreOwnerDashboard from "@/pages/StoreOwnerDashboard";
import StoreManagement from "@/pages/StoreManagement";
import UserManagement from "@/pages/UserManagement";
import Profile from "@/pages/Profile";
import Layout from "@/components/Layout";
import NotFound from "@/pages/not-found";

function Router() {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Switch>
        <Route path="/register" component={Register} />
        <Route path="/" component={Login} />
        <Route component={Login} />
      </Switch>
    );
  }

  return (
    <Layout>
      <Switch>
        {user?.role === "admin" && (
          <>
            <Route path="/" component={AdminDashboard} />
            <Route path="/dashboard" component={AdminDashboard} />
            <Route path="/stores" component={StoreManagement} />
            <Route path="/users" component={UserManagement} />
          </>
        )}
        {user?.role === "user" && (
          <>
            <Route path="/" component={UserDashboard} />
            <Route path="/stores" component={UserDashboard} />
          </>
        )}
        {user?.role === "store_owner" && (
          <>
            <Route path="/" component={StoreOwnerDashboard} />
            <Route path="/dashboard" component={StoreOwnerDashboard} />
          </>
        )}
        <Route path="/profile" component={Profile} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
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
