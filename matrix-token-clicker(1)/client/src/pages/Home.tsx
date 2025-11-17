import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_LOGO, APP_TITLE, getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { Coins, LogOut, Shield, ShoppingCart, Sparkles, TrendingUp, Trophy, User } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";
import { soundManager } from "@/lib/sounds";
import { ShareButton } from "@/components/ShareButton";

export default function Home() {
  const { user, loading, isAuthenticated, logout } = useAuth();
  const [, setLocation] = useLocation();
  const [sessionId] = useState(() => `guest_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
  const [clickEffect, setClickEffect] = useState(false);
  const [currentBg, setCurrentBg] = useState(1);

  // Get game progress
  const { data: progress, refetch: refetchProgress } = trpc.game.getProgress.useQuery(
    { sessionId: isAuthenticated ? undefined : sessionId },
    { refetchInterval: false }
  );

  // Click mutation
  const clickMutation = trpc.game.click.useMutation({
    onSuccess: (data) => {
      refetchProgress();
      toast.success(`+${data.tokensEarned} Matrix Tokens!`, { duration: 1000 });
    },
  });

  // Purchase upgrade mutation
  const upgradeMutation = trpc.game.purchaseUpgrade.useMutation({
    onSuccess: (data) => {
      refetchProgress();
      soundManager.playLevelUp();
      toast.success(`Upgraded to Level ${data.level}! Multiplier: ${data.multiplier}x`);
    },
    onError: (error) => {
      soundManager.playError();
      toast.error(error.message);
    },
  });

  // Get upgrade cost
  const { data: upgradeCostData } = trpc.game.getUpgradeCost.useQuery(
    { level: progress?.level || 1 },
    { enabled: !!progress }
  );

  // Track location for admin
  const trackLocationMutation = trpc.admin.trackLocation.useMutation();

  useEffect(() => {
    // Request geolocation permission and track
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          trackLocationMutation.mutate({
            sessionId: isAuthenticated ? undefined : sessionId,
            latitude: position.coords.latitude.toString(),
            longitude: position.coords.longitude.toString(),
          });
        },
        () => {
          // User denied location, track without GPS
          trackLocationMutation.mutate({
            sessionId: isAuthenticated ? undefined : sessionId,
          });
        }
      );
    }
  }, [isAuthenticated]);

  // Change background based on level
  useEffect(() => {
    if (progress?.level) {
      const bgIndex = Math.min(Math.ceil(progress.level / 3.33), 3);
      setCurrentBg(bgIndex);
    }
  }, [progress?.level]);

  const handleClick = () => {
    if (!clickMutation.isPending) {
      setClickEffect(true);
      soundManager.playClick();
      clickMutation.mutate({
        sessionId: isAuthenticated ? undefined : sessionId,
        clicks: 1,
      });
      setTimeout(() => setClickEffect(false), 300);
    }
  };

  const handleUpgrade = () => {
    if (!upgradeMutation.isPending) {
      upgradeMutation.mutate({
        sessionId: isAuthenticated ? undefined : sessionId,
      });
    }
  };

  const handleLogout = async () => {
    await logout();
    toast.success("Logged out successfully");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Sparkles className="animate-spin h-12 w-12 text-primary mx-auto mb-4" />
          <p className="text-foreground">Loading Matrix...</p>
        </div>
      </div>
    );
  }

  const backgroundImage = `/space-bg-${currentBg}.jpg`;

  return (
    <div 
      className="min-h-screen relative overflow-hidden"
      style={{
        backgroundImage: `url(${backgroundImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
      }}
    >
      {/* Overlay for better text visibility */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

      {/* Content */}
      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Header */}
        <header className="border-b border-border/50 bg-card/30 backdrop-blur-md">
          <div className="container py-4 flex justify-between items-center">
            <div className="flex items-center gap-3">
              <img src="/matrix-cat-neon.jpg" alt="Matrix Cat" className="w-12 h-12 rounded-full neon-border" />
              <h1 className="text-2xl font-bold text-glow text-foreground">Matrix Token Clicker</h1>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/leaderboard">
                <Button variant="outline" size="sm" className="gap-2">
                  <Trophy className="w-4 h-4" />
                  Leaderboard
                </Button>
              </Link>
              <Link href="/lucky-cat">
                <Button variant="outline" size="sm">
                  Lucky Cat Theme
                </Button>
              </Link>
              {isAuthenticated ? (
                <>
                  <Link href="/profile">
                    <Button variant="outline" size="sm" className="gap-2">
                      <User className="w-4 h-4" />
                      {user?.firstName || user?.name || "Profile"}
                    </Button>
                  </Link>
                  <Link href="/shop">
                    <Button variant="outline" size="sm" className="gap-2">
                      <ShoppingCart className="w-4 h-4" />
                      Shop
                    </Button>
                  </Link>
                  {user?.role === 'admin' && (
                    <>
                      <Link href="/admin">
                        <Button variant="outline" size="sm" className="gap-2">
                          <Shield className="w-4 h-4" />
                          Admin
                        </Button>
                      </Link>
                      <Link href="/manage">
                        <Button variant="outline" size="sm" className="gap-2">
                          <Shield className="w-4 h-4" />
                          Manage
                        </Button>
                      </Link>
                    </>
                  )}
                  <Button variant="outline" size="sm" onClick={handleLogout} className="gap-2">
                    <LogOut className="w-4 h-4" />
                    Logout
                  </Button>
                </>
              ) : (
                <>
                  <div className="text-sm text-muted-foreground bg-destructive/20 px-3 py-1 rounded-md border border-destructive/50">
                    ⚠️ Guest Mode - Progress will be lost
                  </div>
                  <Button asChild size="sm" className="bg-primary hover:bg-primary/90">
                    <a href={getLoginUrl()}>Login to Save Progress</a>
                  </Button>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Main Game Area */}
        <main className="flex-1 container py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
            {/* Stats Panel */}
            <Card className="lg:col-span-1 bg-card/80 backdrop-blur-md border-primary/30">
              <CardHeader>
                <CardTitle className="text-primary flex items-center gap-2">
                  <Coins className="w-5 h-5" />
                  Your Stats
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Matrix Tokens:</span>
                    <span className="text-2xl font-bold text-primary text-glow">{progress?.tokens || 0}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Level:</span>
                    <span className="text-xl font-bold text-secondary">{progress?.level || 1}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Multiplier:</span>
                    <span className="text-xl font-bold text-accent">{progress?.multiplier || 1}x</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Total Clicks:</span>
                    <span className="text-lg font-semibold">{progress?.totalClicks || 0}</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-border">
                  <div className="text-sm text-muted-foreground mb-2">Level Progress</div>
                  <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-300 pulse-glow"
                      style={{ width: `${((progress?.level || 1) / 10) * 100}%` }}
                    />
                  </div>
                  <div className="text-xs text-muted-foreground mt-1 text-center">
                    {progress?.level || 1} / 10 Levels
                  </div>
                </div>

                <div className="pt-4 border-t border-border">
                  <ShareButton
                    data={{
                      tokens: progress?.tokens || 0,
                      likes: progress?.likes || 0,
                      level: progress?.level || 1,
                      multiplier: progress?.multiplier || 1,
                      totalClicks: progress?.totalClicks || 0,
                      theme: 'matrix',
                    }}
                    variant="outline"
                    size="sm"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Click Area */}
            <Card className="lg:col-span-1 bg-card/80 backdrop-blur-md border-primary/30">
              <CardContent className="flex flex-col items-center justify-center min-h-[500px] p-8">
                <div className="text-center mb-8">
                  <h2 className="text-3xl font-bold text-glow mb-2">Click to Earn</h2>
                  <p className="text-muted-foreground">Each click = {progress?.multiplier || 1} Matrix Token{(progress?.multiplier || 1) > 1 ? 's' : ''}</p>
                </div>

                <button
                  onClick={handleClick}
                  disabled={clickMutation.isPending}
                  className={`relative group ${clickEffect ? 'click-effect' : ''}`}
                >
                  <div className="w-64 h-64 rounded-full overflow-hidden neon-border pulse-glow transition-transform hover:scale-105 active:scale-95">
                    <img 
                      src="/matrix-cat-cyber.jpg" 
                      alt="Click Me!" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Sparkles className="w-16 h-16 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </button>

                <div className="mt-8 text-center">
                  <p className="text-sm text-muted-foreground">
                    Click the Matrix Cat to earn tokens!
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Upgrade Panel */}
            <Card className="lg:col-span-1 bg-card/80 backdrop-blur-md border-primary/30">
              <CardHeader>
                <CardTitle className="text-primary flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  Upgrades
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="text-sm text-muted-foreground">
                    Unlock higher multipliers to earn more tokens per click!
                  </div>

                  {upgradeCostData?.maxLevel ? (
                    <div className="p-4 bg-primary/20 rounded-lg border border-primary text-center">
                      <Sparkles className="w-8 h-8 text-primary mx-auto mb-2" />
                      <p className="font-bold text-primary">Maximum Level Reached!</p>
                      <p className="text-sm text-muted-foreground mt-1">You've unlocked 10x multiplier</p>
                    </div>
                  ) : (
                    <div className="p-4 bg-muted/50 rounded-lg border border-border space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="font-semibold">Next Level:</span>
                        <span className="text-lg font-bold text-primary">{(progress?.level || 1) + 1}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="font-semibold">New Multiplier:</span>
                        <span className="text-lg font-bold text-accent">{(progress?.multiplier || 1) + 1}x</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="font-semibold">Cost:</span>
                        <span className="text-lg font-bold text-secondary">{upgradeCostData?.cost || 0} tokens</span>
                      </div>

                      <Button
                        onClick={handleUpgrade}
                        disabled={upgradeMutation.isPending || (progress?.tokens || 0) < (upgradeCostData?.cost || 0)}
                        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                      >
                        {upgradeMutation.isPending ? "Upgrading..." : "Purchase Upgrade"}
                      </Button>

                      {(progress?.tokens || 0) < (upgradeCostData?.cost || 0) && (
                        <p className="text-xs text-destructive text-center">
                          Need {(upgradeCostData?.cost || 0) - (progress?.tokens || 0)} more tokens
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-border">
                  <h3 className="font-semibold mb-3 text-sm text-muted-foreground">Multiplier Levels</h3>
                  <div className="space-y-2 max-h-[200px] overflow-y-auto">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((level) => (
                      <div
                        key={level}
                        className={`flex justify-between items-center p-2 rounded ${
                          (progress?.level || 1) >= level
                            ? 'bg-primary/20 border border-primary'
                            : 'bg-muted/30'
                        }`}
                      >
                        <span className="text-sm">Level {level}</span>
                        <span className="text-sm font-bold">{level}x</span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>

        {/* Footer */}
        <footer className="border-t border-border/50 bg-card/30 backdrop-blur-md py-4">
          <div className="container text-center text-sm text-muted-foreground">
            <p>Matrix Token Clicker © 2025 | Collect tokens, upgrade your multiplier, reach the maximum!</p>
          </div>
        </footer>
      </div>
    </div>
  );
}
