import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Users, Briefcase, DollarSign, TrendingUp, CheckCircle, Loader2 } from "lucide-react";

export default function AdminDashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery<any>({
    queryKey: ['/api/admin/stats'],
  });

  const { data: recentJobs = [], isLoading: jobsLoading } = useQuery<any[]>({
    queryKey: ['/api/admin/recent-jobs'],
  });

  const { data: pendingTechnicians = [], isLoading: techLoading } = useQuery<any[]>({
    queryKey: ['/api/admin/pending-technicians'],
  });

  if (statsLoading || jobsLoading || techLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-card py-8">
      <div className="mx-auto max-w-7xl px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
          <p className="text-muted-foreground">Platform overview and management</p>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card className="border-card-border">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalUsers || 0}</div>
              <p className="text-xs text-muted-foreground">
                {stats?.technicians || 0} technicians · {stats?.customers || 0} customers
              </p>
            </CardContent>
          </Card>

          <Card className="border-card-border">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Jobs</CardTitle>
              <Briefcase className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalJobs || 0}</div>
              <p className="text-xs text-muted-foreground">
                {stats?.openJobs || 0} open · {stats?.completedJobs || 0} completed
              </p>
            </CardContent>
          </Card>

          <Card className="border-card-border">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Platform Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹{stats?.revenue || 0}</div>
              <p className="text-xs text-muted-foreground">This month</p>
            </CardContent>
          </Card>

          <Card className="border-card-border">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Active Subscriptions</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.activeSubscriptions || 0}</div>
              <p className="text-xs text-muted-foreground">
                ₹{stats?.subscriptionRevenue || 0}/mo recurring
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Recent Jobs */}
          <Card className="border-card-border lg:col-span-2">
            <CardHeader>
              <CardTitle>Recent Jobs</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentJobs.length > 0 ? (
                  recentJobs.map((job) => (
                    <div key={job.id} className="p-4 rounded-lg border border-border" data-testid={`job-${job.id}`}>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="font-semibold">{job.title}</h3>
                            <Badge variant="default">{job.serviceCategory}</Badge>
                            <Badge variant={job.status === "open" ? "default" : "secondary"}>
                              {job.status}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">
                            By {job.customer?.name} · {job.city}
                          </p>
                          <div className="text-xs text-muted-foreground">
                            {new Date(job.createdAt).toLocaleString()}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-primary">
                            ₹{job.budgetMin} - ₹{job.budgetMax}
                          </div>
                          <div className="text-xs text-muted-foreground mt-1">
                            {job._count?.bids || 0} bids
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    <Briefcase className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p>No recent jobs</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Pending Verifications */}
          <Card className="border-card-border">
            <CardHeader>
              <CardTitle>Pending Verifications</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {pendingTechnicians.length > 0 ? (
                  pendingTechnicians.map((tech) => (
                    <div key={tech.id} className="p-3 rounded-lg border border-border" data-testid={`pending-tech-${tech.id}`}>
                      <div className="font-medium text-sm mb-2">{tech.user?.name}</div>
                      <div className="text-xs text-muted-foreground mb-3">
                        {tech.skills?.join(", ")}
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="default" className="flex-1" data-testid={`button-approve-${tech.id}`}>
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Approve
                        </Button>
                        <Button size="sm" variant="outline" className="flex-1" data-testid={`button-reject-${tech.id}`}>
                          Reject
                        </Button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-muted-foreground text-sm">
                    <CheckCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>No pending verifications</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
