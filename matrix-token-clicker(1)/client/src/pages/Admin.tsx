import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, DollarSign, MapPin, Monitor, Shield, Users } from "lucide-react";
import { Link, useLocation } from "wouter";

export default function Admin() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  // Get admin tracking data
  const { data: trackingData, isLoading: trackingLoading } = trpc.admin.getTracking.useQuery(undefined, {
    enabled: isAuthenticated && user?.role === 'admin',
  });

  // Get all payment history
  const { data: allPayments, isLoading: paymentsLoading } = trpc.admin.getAllPayments.useQuery(undefined, {
    enabled: isAuthenticated && user?.role === 'admin',
  });

  if (!isAuthenticated || user?.role !== 'admin') {
    setLocation("/");
    return null;
  }

  return (
    <div 
      className="min-h-screen relative overflow-hidden"
      style={{
        backgroundImage: 'url(/space-bg-3.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
      }}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

      <div className="relative z-10 min-h-screen">
        {/* Header */}
        <header className="border-b border-border/50 bg-card/30 backdrop-blur-md">
          <div className="container py-4 flex items-center gap-4">
            <Link href="/">
              <Button variant="outline" size="sm" className="gap-2">
                <ArrowLeft className="w-4 h-4" />
                Back to Game
              </Button>
            </Link>
            <Shield className="w-6 h-6 text-primary" />
            <h1 className="text-2xl font-bold text-glow text-foreground">Admin Dashboard</h1>
          </div>
        </header>

        <main className="container py-8">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="bg-card/80 backdrop-blur-md border-primary/30">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Tracking Events</p>
                      <p className="text-3xl font-bold text-primary">{trackingData?.length || 0}</p>
                    </div>
                    <Monitor className="w-12 h-12 text-primary opacity-50" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-card/80 backdrop-blur-md border-primary/30">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Payments</p>
                      <p className="text-3xl font-bold text-primary">{allPayments?.length || 0}</p>
                    </div>
                    <DollarSign className="w-12 h-12 text-primary opacity-50" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-card/80 backdrop-blur-md border-primary/30">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Revenue</p>
                      <p className="text-3xl font-bold text-primary">
                        ${((allPayments?.reduce((sum, p) => sum + p.amount, 0) || 0) / 100).toFixed(2)}
                      </p>
                    </div>
                    <DollarSign className="w-12 h-12 text-primary opacity-50" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* User Tracking Data */}
            <Card className="bg-card/80 backdrop-blur-md border-primary/30">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-primary">
                  <MapPin className="w-5 h-5" />
                  User Activity Tracking
                </CardTitle>
                <CardDescription className="text-foreground/80">
                  GPS coordinates and IP addresses for security monitoring
                </CardDescription>
              </CardHeader>
              <CardContent>
                {trackingLoading ? (
                  <div className="text-center py-8 text-muted-foreground">Loading tracking data...</div>
                ) : trackingData && trackingData.length > 0 ? (
                  <div className="space-y-3 max-h-[500px] overflow-y-auto">
                    {trackingData.map((track) => (
                      <div
                        key={track.id}
                        className="p-4 bg-muted/30 rounded-lg border border-border space-y-2"
                      >
                        <div className="flex justify-between items-start">
                          <div className="space-y-1">
                            <p className="font-semibold text-foreground">
                              {track.action || 'Unknown Action'}
                            </p>
                            <div className="text-sm text-muted-foreground space-y-1">
                              {track.userId && (
                                <p className="flex items-center gap-2">
                                  <Users className="w-3 h-3" />
                                  User ID: {track.userId}
                                </p>
                              )}
                              {track.sessionId && (
                                <p className="flex items-center gap-2">
                                  <Monitor className="w-3 h-3" />
                                  Session: {track.sessionId.substring(0, 20)}...
                                </p>
                              )}
                              {track.ipAddress && (
                                <p className="flex items-center gap-2">
                                  <Monitor className="w-3 h-3" />
                                  IP: {track.ipAddress}
                                </p>
                              )}
                              {track.gpsLatitude && track.gpsLongitude && (
                                <p className="flex items-center gap-2">
                                  <MapPin className="w-3 h-3" />
                                  GPS: {track.gpsLatitude}, {track.gpsLongitude}
                                </p>
                              )}
                              {track.userAgent && (
                                <p className="text-xs truncate max-w-md">
                                  UA: {track.userAgent}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="text-right text-xs text-muted-foreground">
                            {new Date(track.createdAt).toLocaleDateString()}<br />
                            {new Date(track.createdAt).toLocaleTimeString()}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <MapPin className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>No tracking data available</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Payment History */}
            <Card className="bg-card/80 backdrop-blur-md border-primary/30">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-primary">
                  <DollarSign className="w-5 h-5" />
                  All Payment Transactions
                </CardTitle>
                <CardDescription className="text-foreground/80">
                  Complete payment history across all users
                </CardDescription>
              </CardHeader>
              <CardContent>
                {paymentsLoading ? (
                  <div className="text-center py-8 text-muted-foreground">Loading payment data...</div>
                ) : allPayments && allPayments.length > 0 ? (
                  <div className="space-y-3 max-h-[500px] overflow-y-auto">
                    {allPayments.map((payment) => (
                      <div
                        key={payment.id}
                        className="flex justify-between items-center p-4 bg-muted/30 rounded-lg border border-border"
                      >
                        <div>
                          <p className="font-semibold text-foreground">
                            User ID: {payment.userId}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {payment.tokensReceived.toLocaleString()} Tokens
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(payment.createdAt).toLocaleDateString()} at{" "}
                            {new Date(payment.createdAt).toLocaleTimeString()}
                          </p>
                          {payment.stripePaymentId && (
                            <p className="text-xs text-muted-foreground mt-1">
                              Payment ID: {payment.stripePaymentId}
                            </p>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-primary text-lg">
                            ${(payment.amount / 100).toFixed(2)}
                          </p>
                          <p className={`text-xs ${
                            payment.status === 'completed' ? 'text-green-500' : 
                            payment.status === 'pending' ? 'text-yellow-500' : 
                            'text-red-500'
                          }`}>
                            {payment.status}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <DollarSign className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>No payment data available</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Security Notice */}
            <Card className="bg-destructive/10 backdrop-blur-md border-destructive/30">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-destructive">
                  <Shield className="w-5 h-5" />
                  Security Notice
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-foreground/80">
                  This dashboard contains sensitive user information including GPS coordinates and IP addresses. 
                  Access is restricted to admin accounts only. All data is encrypted and stored securely. 
                  Unauthorized access attempts are logged and monitored.
                </p>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
