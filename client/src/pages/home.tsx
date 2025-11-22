import { useState } from "react";
import { Link } from "wouter";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Search, Zap, Sun, Wind, Refrigerator, WashingMachine, MapPin, Star, Users } from "lucide-react";

export default function HomePage() {
  const { user, logout } = useAuth();
  const [searchLocation, setSearchLocation] = useState("");
  const [searchService, setSearchService] = useState("");

  const handleSearch = () => {
    if (searchLocation && searchService) {
      window.location.href = `/technicians?location=${searchLocation}&service=${searchService}`;
    }
  };

  const services = [
    { icon: Zap, name: "EV Scooter Repair", desc: "Fast pickup & repair" },
    { icon: Sun, name: "Solar Panel Service", desc: "Cleaning & inverter checks" },
    { icon: Wind, name: "AC Service", desc: "Gas top-up & cleaning" },
    { icon: Refrigerator, name: "Refrigerator Repair", desc: "Compressor & gas works" },
    { icon: WashingMachine, name: "Washing Machine", desc: "All brands serviced" },
  ];

  const branches = [
    { name: "Bengaluru", count: 41 },
    { name: "Mumbai", count: 39 },
    { name: "Hyderabad", count: 32 },
    { name: "Delhi", count: 46 },
    { name: "Pune", count: 28 },
    { name: "Chennai", count: 35 },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-card">
      {/* Header */}
      <header className="sticky top-2 z-50 mx-auto max-w-7xl px-4">
        <div className="rounded-xl border border-white/5 bg-card/80 backdrop-blur-md px-6 py-3 shadow-lg">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center font-black text-sm text-primary-foreground shadow-lg">
                FF
              </div>
              <div>
                <h1 className="text-base font-bold">FutriFix</h1>
                <p className="text-xs text-muted-foreground">EV · Solar · Appliances</p>
              </div>
            </div>

            <nav className="hidden md:flex items-center gap-6">
              <Link href="/" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Home
              </Link>
              <Link href="/technicians" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Find Technicians
              </Link>
              <Link href="/subscription" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Subscription
              </Link>
            </nav>

            <div className="flex items-center gap-2">
              {user ? (
                <>
                  <Link href={user.role === "technician" ? "/technician/dashboard" : user.role === "admin" ? "/admin" : "/customer/dashboard"}>
                    <Button variant="ghost" size="sm" data-testid="button-dashboard">Dashboard</Button>
                  </Link>
                  <Button variant="outline" size="sm" onClick={logout} data-testid="button-logout">
                    Logout
                  </Button>
                </>
              ) : (
                <>
                  <Link href="/auth">
                    <Button variant="ghost" size="sm" data-testid="button-login">Login</Button>
                  </Link>
                  <Link href="/jobs/new">
                    <Button size="sm" data-testid="button-post-job">Post Job</Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 py-12 md:py-20">
        <div className="rounded-2xl border border-white/5 bg-gradient-to-br from-card/50 to-transparent backdrop-blur-sm p-8 md:p-12">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Certified technicians across India — book in minutes.
              </h2>
              <p className="text-muted-foreground text-base mb-6">
                EV, Solar, AC, Refrigerator, Washing machines — local pros with verified profiles and transparent pricing.
              </p>

              {/* Search Card */}
              <Card className="border-white/5 bg-white/5 backdrop-blur-sm">
                <CardContent className="p-4">
                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="flex-1">
                      <Input
                        placeholder="Enter PIN code or city"
                        value={searchLocation}
                        onChange={(e) => setSearchLocation(e.target.value)}
                        className="bg-transparent border-white/10"
                        data-testid="input-search-location"
                      />
                    </div>
                    <div className="flex-1">
                      <Select value={searchService} onValueChange={setSearchService}>
                        <SelectTrigger className="bg-transparent border-white/10" data-testid="select-service">
                          <SelectValue placeholder="Select Service" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="EV">EV</SelectItem>
                          <SelectItem value="Solar">Solar</SelectItem>
                          <SelectItem value="AC">AC</SelectItem>
                          <SelectItem value="Refrigerator">Refrigerator</SelectItem>
                          <SelectItem value="Washing Machine">Washing Machine</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button onClick={handleSearch} className="sm:w-auto" data-testid="button-search">
                      <Search className="h-4 w-4 mr-2" />
                      Find
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground mt-3">
                    Enter location + service to find technicians near you.
                  </p>
                </CardContent>
              </Card>

              {/* Quick Stats */}
              <div className="grid grid-cols-3 gap-4 mt-6">
                <Card className="border-white/5 bg-white/5 backdrop-blur-sm text-center">
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold">120+</div>
                    <div className="text-xs text-muted-foreground">Towns</div>
                  </CardContent>
                </Card>
                <Card className="border-white/5 bg-white/5 backdrop-blur-sm text-center">
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold">8k+</div>
                    <div className="text-xs text-muted-foreground">Jobs Done</div>
                  </CardContent>
                </Card>
                <Card className="border-white/5 bg-white/5 backdrop-blur-sm text-center">
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold flex items-center justify-center gap-1">
                      <Star className="h-4 w-4 fill-primary text-primary" />
                      4.9
                    </div>
                    <div className="text-xs text-muted-foreground">Avg Rating</div>
                  </CardContent>
                </Card>
              </div>
            </div>

            <div className="hidden md:block">
              <div className="aspect-video rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 border border-white/10 flex items-center justify-center">
                <div className="text-center">
                  <Zap className="h-16 w-16 mx-auto text-primary mb-2" />
                  <p className="text-sm text-muted-foreground">Trusted Service Excellence</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="mx-auto max-w-7xl px-4 py-12">
        <h3 className="text-2xl font-bold mb-6">Popular Services</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {services.map((service, idx) => (
            <Card key={idx} className="border-white/5 bg-card/50 hover-elevate active-elevate-2 cursor-pointer transition-all">
              <CardContent className="p-6">
                <service.icon className="h-10 w-10 text-primary mb-3" />
                <h4 className="font-semibold mb-1">{service.name}</h4>
                <p className="text-xs text-muted-foreground">{service.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Branch Network */}
      <section className="mx-auto max-w-7xl px-4 py-12 pb-20">
        <h3 className="text-2xl font-bold mb-6">Branch Network</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {branches.map((branch, idx) => (
            <Card key={idx} className="border-white/5 bg-card/50">
              <CardContent className="p-4">
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-sm">{branch.name}</h4>
                    <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                      <Users className="h-3 w-3" />
                      {branch.count} Technicians
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
