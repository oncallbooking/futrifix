import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute, useLocation } from "wouter";
import { useAuth } from "@/lib/auth-context";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { Separator } from "@/components/ui/separator";
import { Loader2, MapPin, Calendar, DollarSign, User, MessageSquare, CheckCircle } from "lucide-react";

export default function JobDetailPage() {
  const [, params] = useRoute("/jobs/:id");
  const [, setLocation] = useLocation();
  const { user, token } = useAuth();
  const { toast } = useToast();
  const jobId = params?.id;

  const [bidAmount, setBidAmount] = useState("");
  const [bidMessage, setBidMessage] = useState("");

  const { data: job, isLoading } = useQuery<any>({
    queryKey: ['/api/jobs', jobId],
    enabled: !!jobId,
  });

  const { data: bids = [] } = useQuery<any[]>({
    queryKey: ['/api/jobs', jobId, 'bids'],
    enabled: !!jobId,
  });

  const submitBidMutation = useMutation({
    mutationFn: async () => {
      if (!user || !token || user.role !== "technician") {
        throw new Error("Only technicians can bid");
      }

      return await apiRequest("POST", `/api/jobs/${jobId}/bids`, {
        amount: bidAmount,
        message: bidMessage,
        technicianId: user.id,
      });
    },
    onSuccess: () => {
      toast({ title: "Bid submitted successfully!" });
      queryClient.invalidateQueries({ queryKey: ['/api/jobs', jobId, 'bids'] });
      setBidAmount("");
      setBidMessage("");
    },
    onError: (error: any) => {
      toast({
        title: "Failed to submit bid",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const acceptBidMutation = useMutation({
    mutationFn: async (bidId: string) => {
      return await apiRequest("POST", `/api/jobs/${jobId}/accept-bid`, { bidId });
    },
    onSuccess: () => {
      toast({ title: "Bid accepted successfully!" });
      queryClient.invalidateQueries({ queryKey: ['/api/jobs', jobId] });
      queryClient.invalidateQueries({ queryKey: ['/api/jobs', jobId, 'bids'] });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to accept bid",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card>
          <CardHeader>
            <CardTitle>Job Not Found</CardTitle>
          </CardHeader>
          <CardContent>
            <Button onClick={() => setLocation("/")} data-testid="button-home">Go Home</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isCustomer = user?.id === job.customerId;
  const isTechnician = user?.role === "technician";
  const hasAlreadyBid = bids.some((bid: any) => bid.technicianId === user?.id);

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-card py-8">
      <div className="mx-auto max-w-5xl px-4">
        <Button variant="ghost" size="sm" onClick={() => setLocation("/")} className="mb-6" data-testid="button-back">
          ← Back
        </Button>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Job Details */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="border-card-border">
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <CardTitle className="text-2xl mb-2" data-testid="text-job-title">{job.title}</CardTitle>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="default">{job.serviceCategory}</Badge>
                      <Badge variant={job.status === "open" ? "default" : "secondary"}>
                        {job.status}
                      </Badge>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-muted-foreground mb-1">Budget Range</div>
                    <div className="text-xl font-bold text-primary">
                      ₹{job.budgetMin} - ₹{job.budgetMax}
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">Description</h3>
                  <p className="text-muted-foreground">{job.description}</p>
                </div>

                <div className="flex flex-wrap gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span>{job.city}, {job.pinCode}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span>{new Date(job.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>

                {job.photos && job.photos.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-2">Photos</h3>
                    <div className="grid grid-cols-3 gap-2">
                      {job.photos.map((photo: string, idx: number) => (
                        <div key={idx} className="aspect-square rounded-lg bg-muted" />
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Bids Section */}
            <Card className="border-card-border">
              <CardHeader>
                <CardTitle>Bids ({bids.length})</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {bids.length > 0 ? (
                  bids.map((bid: any) => (
                    <div
                      key={bid.id}
                      className={`p-4 rounded-lg border ${
                        bid.status === "accepted"
                          ? "border-primary bg-primary/5"
                          : "border-border"
                      }`}
                      data-testid={`bid-${bid.id}`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3 flex-1">
                          <Avatar>
                            <AvatarFallback className="bg-gradient-to-br from-primary to-secondary text-primary-foreground">
                              {bid.technician?.name?.charAt(0) || 'T'}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <div className="font-semibold">{bid.technician?.name}</div>
                            {bid.message && (
                              <p className="text-sm text-muted-foreground mt-1">{bid.message}</p>
                            )}
                            <div className="text-xs text-muted-foreground mt-2">
                              {new Date(bid.createdAt).toLocaleString()}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xl font-bold">₹{bid.amount}</div>
                          {bid.status === "accepted" ? (
                            <Badge variant="default" className="mt-2">
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Accepted
                            </Badge>
                          ) : isCustomer && job.status === "open" ? (
                            <Button
                              size="sm"
                              className="mt-2"
                              onClick={() => acceptBidMutation.mutate(bid.id)}
                              disabled={acceptBidMutation.isPending}
                              data-testid={`button-accept-bid-${bid.id}`}
                            >
                              Accept
                            </Button>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <MessageSquare className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p>No bids yet</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar - Bid Form */}
          <div className="lg:col-span-1">
            <Card className="border-card-border sticky top-4">
              <CardHeader>
                <CardTitle className="text-lg">
                  {isTechnician ? "Place Your Bid" : "Posted By"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isTechnician && !hasAlreadyBid && job.status === "open" ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      submitBidMutation.mutate();
                    }}
                    className="space-y-4"
                  >
                    <div>
                      <label className="text-sm font-medium">Your Bid Amount (₹)</label>
                      <Input
                        type="number"
                        placeholder="Enter amount"
                        value={bidAmount}
                        onChange={(e) => setBidAmount(e.target.value)}
                        required
                        className="mt-1"
                        data-testid="input-bid-amount"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Message (Optional)</label>
                      <Textarea
                        placeholder="Why you're the best fit..."
                        value={bidMessage}
                        onChange={(e) => setBidMessage(e.target.value)}
                        className="mt-1 min-h-[100px]"
                        data-testid="textarea-bid-message"
                      />
                    </div>
                    <Button
                      type="submit"
                      className="w-full"
                      disabled={submitBidMutation.isPending}
                      data-testid="button-submit-bid"
                    >
                      {submitBidMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Submit Bid
                    </Button>
                  </form>
                ) : isTechnician && hasAlreadyBid ? (
                  <div className="text-center py-4 text-muted-foreground">
                    <CheckCircle className="h-12 w-12 mx-auto mb-2 text-primary" />
                    <p>You've already placed a bid</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarFallback className="bg-gradient-to-br from-primary to-secondary text-primary-foreground">
                          {job.customer?.name?.charAt(0) || 'C'}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-semibold">{job.customer?.name}</div>
                        <div className="text-sm text-muted-foreground">{job.customer?.email}</div>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
