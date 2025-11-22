import { useQuery } from "@tanstack/react-query";
import { useRoute, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Star, Award, MapPin, Briefcase, MessageSquare, Loader2 } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";

export default function TechnicianProfilePage() {
  const [, params] = useRoute("/technician/:id");
  const [, setLocation] = useLocation();
  const techId = params?.id;

  const { data: profile, isLoading } = useQuery<any>({
    queryKey: ['/api/technicians', techId],
    enabled: !!techId,
  });

  const { data: reviews = [] } = useQuery<any[]>({
    queryKey: ['/api/technicians', techId, 'reviews'],
    enabled: !!techId,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card>
          <CardHeader>
            <CardTitle>Technician Not Found</CardTitle>
          </CardHeader>
          <CardContent>
            <Button onClick={() => setLocation("/technicians")} data-testid="button-back">Back to Technicians</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-card py-8">
      <div className="mx-auto max-w-5xl px-4">
        <Button variant="ghost" size="sm" onClick={() => setLocation("/technicians")} className="mb-6" data-testid="button-back">
          ← Back to Technicians
        </Button>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Profile Card */}
          <Card className="border-card-border lg:col-span-1">
            <CardContent className="p-6">
              <div className="text-center mb-6">
                <Avatar className="h-24 w-24 mx-auto mb-4">
                  <AvatarFallback className="bg-gradient-to-br from-primary to-secondary text-primary-foreground font-bold text-2xl">
                    {getInitials(profile.user?.name || 'Tech')}
                  </AvatarFallback>
                </Avatar>
                <h1 className="text-2xl font-bold mb-1" data-testid="text-technician-name">{profile.user?.name}</h1>
                {profile.verified && (
                  <Badge variant="default" className="gap-1">
                    <Award className="h-3 w-3" />
                    Verified Technician
                  </Badge>
                )}
              </div>

              <div className="space-y-4">
                {/* Rating */}
                <div className="flex items-center justify-center gap-2">
                  <div className="flex items-center gap-1 bg-gradient-to-r from-yellow-500 to-orange-500 text-black px-3 py-1.5 rounded-lg font-bold">
                    <Star className="h-4 w-4 fill-current" />
                    {profile.rating || '4.8'}
                  </div>
                  <span className="text-sm text-muted-foreground">
                    ({reviews.length} reviews)
                  </span>
                </div>

                <Separator />

                {/* Stats */}
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold">{profile.totalJobs || 0}</div>
                    <div className="text-xs text-muted-foreground">Jobs Completed</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold">{profile.experience || '5+'}</div>
                    <div className="text-xs text-muted-foreground">Years Experience</div>
                  </div>
                </div>

                <Separator />

                {/* Contact */}
                {profile.whatsappNumber && (
                  <Button
                    className="w-full bg-[#25D366] hover:bg-[#20bd5a] text-black border-0"
                    onClick={() => window.open(`https://wa.me/${profile.whatsappNumber}`, '_blank')}
                    data-testid="button-whatsapp"
                  >
                    <SiWhatsapp className="h-4 w-4 mr-2" />
                    Contact on WhatsApp
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* About */}
            {profile.bio && (
              <Card className="border-card-border">
                <CardHeader>
                  <CardTitle>About</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{profile.bio}</p>
                </CardContent>
              </Card>
            )}

            {/* Skills & Certifications */}
            <Card className="border-card-border">
              <CardHeader>
                <CardTitle>Skills & Expertise</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {profile.skills && profile.skills.length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold mb-2">Skills</h3>
                    <div className="flex flex-wrap gap-2">
                      {profile.skills.map((skill: string, idx: number) => (
                        <Badge key={idx} variant="secondary">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {profile.certifications && profile.certifications.length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold mb-2">Certifications</h3>
                    <div className="space-y-2">
                      {profile.certifications.map((cert: string, idx: number) => (
                        <div key={idx} className="flex items-center gap-2 text-sm">
                          <Award className="h-4 w-4 text-primary" />
                          <span>{cert}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {profile.serviceAreas && profile.serviceAreas.length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold mb-2">Service Areas</h3>
                    <div className="flex items-start gap-2 text-sm text-muted-foreground">
                      <MapPin className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>{profile.serviceAreas.join(', ')}</span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Reviews */}
            <Card className="border-card-border">
              <CardHeader>
                <CardTitle>Customer Reviews ({reviews.length})</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {reviews.length > 0 ? (
                  reviews.map((review: any) => (
                    <div key={review.id} className="pb-4 border-b border-border last:border-0 last:pb-0" data-testid={`review-${review.id}`}>
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <div className="font-semibold">{review.customer?.name}</div>
                          <div className="flex items-center gap-1 mt-1">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={`h-3 w-3 ${
                                  i < review.rating
                                    ? "fill-yellow-500 text-yellow-500"
                                    : "text-muted-foreground/30"
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      {review.comment && (
                        <p className="text-sm text-muted-foreground">{review.comment}</p>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <MessageSquare className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p>No reviews yet</p>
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
