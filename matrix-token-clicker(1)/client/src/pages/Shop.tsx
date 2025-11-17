import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, Coins, CreditCard, History, ShoppingBag } from "lucide-react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";

export default function Shop() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  // Get payment history
  const { data: paymentHistory } = trpc.payment.getHistory.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  // Get available packages
  const { data: packages } = trpc.payment.getPackages.useQuery();

  // Create checkout session mutation
  const createCheckoutMutation = trpc.payment.createCheckout.useMutation({
    onSuccess: (data) => {
      if (data.checkoutUrl) {
        toast.info("Redirecting to secure checkout...");
        window.open(data.checkoutUrl, '_blank');
      }
    },
    onError: (error: { message?: string }) => {
      toast.error(error.message || "Failed to create checkout session");
    },
  });

  const handlePurchase = (packageId: string) => {
    createCheckoutMutation.mutate({ packageId });
  };

  if (!isAuthenticated) {
    setLocation("/");
    return null;
  }

  return (
    <div 
      className="min-h-screen relative overflow-hidden"
      style={{
        backgroundImage: 'url(/space-bg-2.jpg)',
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
            <h1 className="text-2xl font-bold text-glow text-foreground">Token Shop</h1>
          </div>
        </header>

        <main className="container py-8">
          <div className="max-w-4xl mx-auto space-y-6">
            {/* Purchase Options */}
            <Card className="bg-card/80 backdrop-blur-md border-primary/30">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-primary">
                  <ShoppingBag className="w-5 h-5" />
                  Purchase Matrix Tokens
                </CardTitle>
                <CardDescription className="text-foreground/80">
                  Boost your progress with instant token packages
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {packages?.map((pkg) => (
                    <div 
                      key={pkg.id}
                      className="p-6 bg-gradient-to-br from-primary/20 to-accent/20 rounded-lg border-2 border-primary neon-border space-y-4"
                    >
                      <div className="text-center">
                        <Coins className="w-12 h-12 text-primary mx-auto mb-3" />
                        <h3 className="text-2xl font-bold text-foreground">{pkg.name}</h3>
                        <p className="text-sm text-muted-foreground mt-1">{pkg.description}</p>
                        <p className="text-3xl font-bold text-primary mt-2">${pkg.priceUSD.toFixed(2)}</p>
                      </div>
                      <Button 
                        onClick={() => handlePurchase(pkg.id)}
                        disabled={createCheckoutMutation.isPending}
                        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                      >
                        <CreditCard className="w-4 h-4 mr-2" />
                        {createCheckoutMutation.isPending ? "Processing..." : "Purchase Now"}
                      </Button>
                    </div>
                  ))}
                </div>

                <div className="mt-6 p-4 bg-muted/50 rounded-lg border border-border">
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <CreditCard className="w-4 h-4" />
                    Secure Payment
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    All payments are processed securely through Stripe. Your credit card information is encrypted and never stored on our servers.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Payment History */}
            <Card className="bg-card/80 backdrop-blur-md border-primary/30">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-primary">
                  <History className="w-5 h-5" />
                  Purchase History
                </CardTitle>
              </CardHeader>
              <CardContent>
                {paymentHistory && paymentHistory.length > 0 ? (
                  <div className="space-y-3">
                    {paymentHistory.map((payment) => (
                      <div
                        key={payment.id}
                        className="flex justify-between items-center p-4 bg-muted/30 rounded-lg border border-border"
                      >
                        <div>
                          <p className="font-semibold text-foreground">
                            {payment.tokensReceived.toLocaleString()} Tokens
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(payment.createdAt).toLocaleDateString()} at{" "}
                            {new Date(payment.createdAt).toLocaleTimeString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-primary">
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
                    <History className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>No purchases yet</p>
                    <p className="text-sm mt-1">Your purchase history will appear here</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
