import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Star, MapPin, Award, MessageCircle, Loader2 } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";

export default function TechniciansPage() {
  const [location] = useLocation();
  const params = new URLSearchParams(location.split('?')[1]);
  const searchLocation = params.get('location') || '';
  const searchService = params.get('service') || '';

  const { data: technicians, isLoading } = useQuery<any[]>({
    queryKey: ['/api/technicians', searchLocation, searchService],
  });

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-card">
      <div className="mx-auto max-w-7xl px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <Link href="/">
            <Button variant="ghost" size="sm" className="mb-4" data-testid="button-back">
              ← Back to Home
            </Button>
          </Link>
          <h1 className="text-3xl font-bold mb-2">Available Technicians</h1>
          <p className="text-muted-foreground">
            {searchLocation && searchService
              ? `Showing ${searchService} technicians near ${searchLocation}`
              : 'Browse all certified technicians'}
          </p>
        </div>

        {/* Technician Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {technicians && technicians.length > 0 ? (
            technicians.map((tech) => (
              <Card key={tech.id} className="border-card-border hover-elevate transition-all" data-testid={`card-technician-${tech.id}`}>
                <CardHeader>
                  <div className="flex items-start gap-4">
                    <Avatar className="h-16 w-16">
                      <AvatarFallback className="bg-gradient-to-br from-primary to-secondary text-primary-foreground font-bold text-lg">
                        {getInitials(tech.user?.name || 'Tech')}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <Link href={`/technician/${tech.id}`}>
                        <h3 className="font-semibold text-lg hover:text-primary cursor-pointer" data-testid={`text-technician-name-${tech.id}`}>
                          {tech.user?.name}
                        </h3>
                      </Link>
                      {tech.verified && (
                        <Badge variant="default" className="gap-1 mt-1">
                          <Award className="h-3 w-3" />
                          Verified
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Rating */}
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 bg-gradient-to-r from-yellow-500 to-orange-500 text-black px-2 py-1 rounded-lg font-bold text-sm">
                      <Star className="h-3 w-3 fill-current" />
                      {tech.rating || '4.8'}
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {tech.totalJobs || 0} jobs completed
                    </span>
                  </div>

                  {/* Skills */}
                  <div className="flex flex-wrap gap-2">
                    {tech.skills?.slice(0, 3).map((skill: string, idx: number) => (
                      <Badge key={idx} variant="secondary" className="text-xs">
                        {skill}
                      </Badge>
                    ))}
                  </div>

                  {/* Service Areas */}
                  {tech.serviceAreas && tech.serviceAreas.length > 0 && (
                    <div className="flex items-start gap-2 text-sm text-muted-foreground">
                      <MapPin className="h-4 w-4 shrink-0 mt-0.5" />
                      <span className="line-clamp-2">{tech.serviceAreas.join(', ')}</span>
                    </div>
                  )}

                  {/* Bio */}
                  {tech.bio && (
                    <p className="text-sm text-muted-foreground line-clamp-2">{tech.bio}</p>
                  )}

                  {/* Actions */}
                  <div className="flex gap-2 pt-2">
                    <Link href={`/technician/${tech.id}`} className="flex-1">
                      <Button variant="outline" className="w-full" size="sm" data-testid={`button-view-profile-${tech.id}`}>
                        View Profile
                      </Button>
                    </Link>
                    {tech.whatsappNumber && (
                      <Button
                        size="sm"
                        className="bg-[#25D366] hover:bg-[#20bd5a] text-black border-0"
                        onClick={() => window.open(`https://wa.me/${tech.whatsappNumber}`, '_blank')}
                        data-testid={`button-whatsapp-${tech.id}`}
                      >
                        <SiWhatsapp className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="col-span-full text-center py-12">
              <MessageCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No technicians found</h3>
              <p className="text-muted-foreground">Try adjusting your search criteria</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
