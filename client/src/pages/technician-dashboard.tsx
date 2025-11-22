import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { useAuth } from "@/lib/auth-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Briefcase, DollarSign, TrendingUp, Eye, Loader2, Clock } from "lucide-react";

export default function TechnicianDashboard() {
  const { user } = useAuth();

  const { data: availableJobs = [], isLoading: jobsLoading } = useQuery<any[]>({
    queryKey: ['/api/jobs/available'],
  });

  const { data: myBids = [], isLoading: bidsLoading } = useQuery<any[]>({
    queryKey: ['/api/bids/my-bids'],
  });

  const pendingBids = myBids.filter((b) => b.status === "pending");
  const acceptedBids = myBids.filter((b) => b.status === "accepted");
  const totalEarnings = acceptedBids.reduce((sum, bid) => sum + parseFloat(bid.amount || 0), 0);

  if (jobsLoading || bidsLoading) {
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
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Technician Dashboard</h1>
            <p className="text-muted-foreground">Welcome back, {user?.name}!</p>
          </div>
          <div className="flex gap-3">
            <Link href="/subscription">
              <Button variant="outline" data-testid="button-subscription">
                Upgrade Plan
              </Button>
            </Link>
            <Link href={`/technician/${user?.id}`}>
              <Button variant="outline" data-testid="button-view-profile">
                View My Profile
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card className="border-card-border">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Active Bids</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{pendingBids.length}</div>
            </CardContent>
          </Card>

          <Card className="border-card-border">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Accepted Jobs</CardTitle>
              <Briefcase className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{acceptedBids.length}</div>
            </CardContent>
          </Card>

          <Card className="border-card-border">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Earnings</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹{totalEarnings.toFixed(0)}</div>
            </CardContent>
          </Card>

          <Card className="border-card-border">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Success Rate</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {myBids.length > 0 ? Math.round((acceptedBids.length / myBids.length) * 100) : 0}%
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Available Jobs */}
          <Card className="border-card-border lg:col-span-2">
            <CardHeader>
              <CardTitle>Available Jobs</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {availableJobs.length > 0 ? (
                  availableJobs.slice(0, 5).map((job) => (
                    <Link key={job.id} href={`/jobs/${job.id}`}>
                      <Card className="border-border hover-elevate cursor-pointer" data-testid={`job-card-${job.id}`}>
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <h3 className="font-semibold">{job.title}</h3>
                                <Badge variant="default">{job.serviceCategory}</Badge>
                              </div>
                              <p className="text-sm text-muted-foreground line-clamp-2 mb-2">{job.description}</p>
                              <div className="text-xs text-muted-foreground">
                                {job.city} · {new Date(job.createdAt).toLocaleDateString()}
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-sm text-muted-foreground mb-1">Budget</div>
                              <div className="font-bold text-primary">
                                ₹{job.budgetMin} - ₹{job.budgetMax}
                              </div>
                              <Button size="sm" className="mt-2" data-testid={`button-bid-${job.id}`}>
                                <Eye className="h-3 w-3 mr-1" />
                                View & Bid
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  ))
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    <Briefcase className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p>No available jobs at the moment</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* My Bids */}
          <Card className="border-card-border">
            <CardHeader>
              <CardTitle>My Bids</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="pending">
                <TabsList className="grid w-full grid-cols-2 mb-4">
                  <TabsTrigger value="pending" data-testid="tab-pending">Pending</TabsTrigger>
                  <TabsTrigger value="accepted" data-testid="tab-accepted">Accepted</TabsTrigger>
                </TabsList>

                <TabsContent value="pending" className="space-y-3">
                  {pendingBids.length > 0 ? (
                    pendingBids.map((bid) => (
                      <Link key={bid.id} href={`/jobs/${bid.jobId}`}>
                        <div className="p-3 rounded-lg border border-border hover-elevate cursor-pointer" data-testid={`bid-card-${bid.id}`}>
                          <div className="font-medium text-sm mb-1">{bid.job?.title}</div>
                          <div className="text-xs text-muted-foreground mb-2">{bid.job?.city}</div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-bold text-primary">₹{bid.amount}</span>
                            <Badge variant="secondary" className="text-xs">Pending</Badge>
                          </div>
                        </div>
                      </Link>
                    ))
                  ) : (
                    <div className="text-center py-8 text-muted-foreground text-sm">
                      <p>No pending bids</p>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="accepted" className="space-y-3">
                  {acceptedBids.length > 0 ? (
                    acceptedBids.map((bid) => (
                      <Link key={bid.id} href={`/jobs/${bid.jobId}`}>
                        <div className="p-3 rounded-lg border border-primary/50 bg-primary/5 hover-elevate cursor-pointer" data-testid={`bid-card-${bid.id}`}>
                          <div className="font-medium text-sm mb-1">{bid.job?.title}</div>
                          <div className="text-xs text-muted-foreground mb-2">{bid.job?.city}</div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-bold text-primary">₹{bid.amount}</span>
                            <Badge variant="default" className="text-xs">Accepted</Badge>
                          </div>
                        </div>
                      </Link>
                    ))
                  ) : (
                    <div className="text-center py-8 text-muted-foreground text-sm">
                      <p>No accepted bids yet</p>
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
