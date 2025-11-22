import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/lib/auth-context";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Upload } from "lucide-react";

const jobSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters"),
  description: z.string().min(20, "Description must be at least 20 characters"),
  serviceCategory: z.enum(["EV", "Solar", "AC", "Refrigerator", "Washing Machine"]),
  city: z.string().min(2, "City is required"),
  pinCode: z.string().regex(/^\d{6}$/, "PIN code must be 6 digits"),
  budgetMin: z.string().refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) > 0, "Minimum budget must be greater than 0"),
  budgetMax: z.string().refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) > 0, "Maximum budget must be greater than 0"),
});

type JobFormData = z.infer<typeof jobSchema>;

export default function NewJobPage() {
  const [, setLocation] = useLocation();
  const { user, token } = useAuth();
  const { toast } = useToast();
  const [photoFiles, setPhotoFiles] = useState<FileList | null>(null);

  const form = useForm<JobFormData>({
    resolver: zodResolver(jobSchema),
    defaultValues: {
      title: "",
      description: "",
      serviceCategory: undefined,
      city: "",
      pinCode: "",
      budgetMin: "",
      budgetMax: "",
    },
  });

  const createJobMutation = useMutation({
    mutationFn: async (data: JobFormData) => {
      if (!user || !token) {
        throw new Error("You must be logged in to post a job");
      }

      // TODO: Handle photo uploads properly with FormData
      const jobData = {
        ...data,
        customerId: user.id,
        photos: [], // Placeholder for now
      };

      return await apiRequest("POST", "/api/jobs", jobData);
    },
    onSuccess: (data) => {
      toast({
        title: "Job posted successfully!",
        description: "Technicians can now bid on your job.",
      });
      setLocation(`/jobs/${data.id}`);
    },
    onError: (error: any) => {
      toast({
        title: "Failed to post job",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: JobFormData) => {
    createJobMutation.mutate(data);
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Login Required</CardTitle>
            <CardDescription>You need to be logged in to post a job.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => setLocation("/auth")} className="w-full" data-testid="button-login-prompt">
              Go to Login
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-card py-8">
      <div className="mx-auto max-w-3xl px-4">
        <Card className="border-card-border">
          <CardHeader>
            <CardTitle className="text-2xl">Post a New Job</CardTitle>
            <CardDescription>
              Describe your issue and get bids from certified technicians nearby
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="serviceCategory"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Service Category</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-service-category">
                            <SelectValue placeholder="Select service type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="EV">EV</SelectItem>
                          <SelectItem value="Solar">Solar</SelectItem>
                          <SelectItem value="AC">AC</SelectItem>
                          <SelectItem value="Refrigerator">Refrigerator</SelectItem>
                          <SelectItem value="Washing Machine">Washing Machine</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Job Title</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., AC not cooling properly" {...field} data-testid="input-job-title" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Describe the issue in detail..."
                          className="min-h-[120px]"
                          {...field}
                          data-testid="textarea-job-description"
                        />
                      </FormControl>
                      <FormDescription>Provide as much detail as possible</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="city"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>City</FormLabel>
                        <FormControl>
                          <Input placeholder="Bengaluru" {...field} data-testid="input-city" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="pinCode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>PIN Code</FormLabel>
                        <FormControl>
                          <Input placeholder="560001" {...field} data-testid="input-pincode" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="budgetMin"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Minimum Budget (₹)</FormLabel>
                        <FormControl>
                          <Input type="number" placeholder="500" {...field} data-testid="input-budget-min" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="budgetMax"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Maximum Budget (₹)</FormLabel>
                        <FormControl>
                          <Input type="number" placeholder="2000" {...field} data-testid="input-budget-max" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div>
                  <FormLabel>Photos (Optional)</FormLabel>
                  <div className="mt-2 flex items-center gap-4">
                    <Input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) => setPhotoFiles(e.target.files)}
                      className="hidden"
                      id="photo-upload"
                    />
                    <label htmlFor="photo-upload">
                      <Button type="button" variant="outline" asChild>
                        <span className="cursor-pointer">
                          <Upload className="h-4 w-4 mr-2" />
                          Upload Photos
                        </span>
                      </Button>
                    </label>
                    {photoFiles && photoFiles.length > 0 && (
                      <span className="text-sm text-muted-foreground">
                        {photoFiles.length} file(s) selected
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex gap-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setLocation("/")}
                    className="flex-1"
                    data-testid="button-cancel"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={createJobMutation.isPending}
                    className="flex-1"
                    data-testid="button-submit-job"
                  >
                    {createJobMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Post Job
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
