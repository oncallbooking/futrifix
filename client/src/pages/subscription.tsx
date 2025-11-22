import { useAuth } from "@/lib/auth-context";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Zap } from "lucide-react";

export default function SubscriptionPage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  const customerPlans = [
    {
      name: "Basic",
      price: "Free",
      features: [
        "Standard technician response time",
        "Platform service fee applied",
        "Basic support",
        "Access to all technicians",
      ],
      excluded: ["Priority technicians", "Zero platform fee", "Express jobs", "Discounts"],
    },
    {
      name: "Plus",
      price: "₹149",
      period: "/mo",
      popular: true,
      features: [
        "Priority technicians",
        "Zero platform fee on 2 jobs",
        "2 express jobs/month",
        "5% discount on parts",
        "Email support",
      ],
      excluded: ["24/7 emergency support", "Unlimited priority", "Annual health report"],
    },
    {
      name: "Elite",
      price: "₹299",
      period: "/mo",
      features: [
        "Unlimited priority technicians",
        "No platform fee",
        "24/7 emergency support",
        "Annual appliance health report",
        "Free technician visit (1/month)",
        "10% discount on parts",
        "Dedicated account manager",
      ],
      excluded: [],
    },
  ];

  const technicianPlans = [
    {
      name: "Starter",
      price: "Free",
      features: [
        "5 job bids/day",
        "Higher commission (20%)",
        "Limited service areas",
        "Basic profile listing",
      ],
      excluded: ["Priority listing", "Skill badges", "Analytics"],
    },
    {
      name: "Pro",
      price: "₹399",
      period: "/mo",
      popular: true,
      features: [
        "25 job bids/day",
        "Lower commission (12%)",
        "Priority in nearby customers",
        "Skill badges",
        "Basic analytics",
        "WhatsApp integration",
      ],
      excluded: ["Unlimited bids", "Ads & promotion", "AI pricing"],
    },
    {
      name: "Elite",
      price: "₹799",
      period: "/mo",
      features: [
        "Unlimited job bids",
        "Lowest commission (8%)",
        "Ads + promotion inside app",
        "Branch-level exclusivity",
        "AI-powered pricing suggestions",
        "Advanced analytics",
        "Priority support",
      ],
      excluded: [],
    },
  ];

  const plans = user?.role === "technician" ? technicianPlans : customerPlans;
  const pageTitle = user?.role === "technician" 
    ? "Technician Subscription Plans" 
    : "Customer Subscription Plans";

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-card py-12">
      <div className="mx-auto max-w-7xl px-4">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">{pageTitle}</h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            {user?.role === "technician" 
              ? "Choose a plan to grow your business and get more leads"
              : "Get priority access to verified technicians with exclusive benefits"}
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {plans.map((plan, idx) => (
            <Card
              key={idx}
              className={`border-card-border relative ${
                plan.popular
                  ? "border-2 border-primary shadow-xl shadow-primary/20"
                  : ""
              }`}
              data-testid={`card-plan-${plan.name.toLowerCase()}`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge className="bg-gradient-to-r from-primary to-secondary text-primary-foreground px-4 py-1">
                    <Zap className="h-3 w-3 mr-1" />
                    Most Popular
                  </Badge>
                </div>
              )}
              <CardHeader className="text-center pb-8">
                <CardTitle className="text-2xl mb-2">{plan.name}</CardTitle>
                <div className="flex items-baseline justify-center gap-1">
                  <span className="text-4xl font-bold">{plan.price}</span>
                  {plan.period && <span className="text-muted-foreground">{plan.period}</span>}
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-3">
                  {plan.features.map((feature, featureIdx) => (
                    <div key={featureIdx} className="flex items-start gap-2">
                      <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                      <span className="text-sm">{feature}</span>
                    </div>
                  ))}
                  {plan.excluded.map((feature, featureIdx) => (
                    <div key={featureIdx} className="flex items-start gap-2 opacity-40">
                      <span className="h-5 w-5 shrink-0 mt-0.5 text-center">×</span>
                      <span className="text-sm line-through">{feature}</span>
                    </div>
                  ))}
                </div>
                <Button
                  className="w-full"
                  variant={plan.popular ? "default" : "outline"}
                  size="lg"
                  data-testid={`button-subscribe-${plan.name.toLowerCase()}`}
                >
                  {plan.price === "Free" ? "Current Plan" : "Subscribe Now"}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-12 text-center">
          <p className="text-sm text-muted-foreground">
            All plans include secure payments, customer reviews, and job history
          </p>
        </div>
      </div>
    </div>
  );
}
