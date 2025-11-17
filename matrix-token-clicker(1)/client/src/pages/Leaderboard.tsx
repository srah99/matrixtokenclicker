import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, Award, Crown, Medal, Trophy, User } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import { toast } from "sonner";

export default function Leaderboard() {
  const { user, isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState<'matrix' | 'luckycat'>('matrix');
  const [playerName, setPlayerName] = useState(user?.firstName || user?.name || '');
  const [sessionId] = useState(() => `guest_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);

  // Get leaderboard data
  const { data: leaderboardData, refetch: refetchLeaderboard } = trpc.admin.getLeaderboard.useQuery({
    theme: activeTab,
    limit: 100,
  });

  // Get player's progress
  const { data: progress } = trpc.game.getProgress.useQuery(
    { sessionId: isAuthenticated ? undefined : sessionId },
    { refetchInterval: false }
  );

  // Get player rank
  const { data: playerRank } = trpc.admin.getPlayerRank.useQuery({
    sessionId: isAuthenticated ? undefined : sessionId,
    theme: activeTab,
  });

  // Submit to leaderboard mutation
  const submitMutation = trpc.admin.submitToLeaderboard.useMutation({
    onSuccess: (data) => {
      toast.success(`Submitted! Your rank: #${data.rank}`);
      refetchLeaderboard();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleSubmit = () => {
    if (!playerName.trim()) {
      toast.error("Please enter your name");
      return;
    }

    submitMutation.mutate({
      sessionId: isAuthenticated ? undefined : sessionId,
      playerName: playerName.trim(),
      theme: activeTab,
    });
  };

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Crown className="w-5 h-5 text-yellow-500" />;
    if (rank === 2) return <Medal className="w-5 h-5 text-gray-400" />;
    if (rank === 3) return <Medal className="w-5 h-5 text-amber-700" />;
    return <span className="w-5 h-5 text-center text-sm font-bold text-muted-foreground">{rank}</span>;
  };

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
            <Trophy className="w-6 h-6 text-primary" />
            <h1 className="text-2xl font-bold text-glow text-foreground">Leaderboard</h1>
          </div>
        </header>

        <main className="container py-8">
          <div className="max-w-4xl mx-auto space-y-6">
            {/* Submit Score Card */}
            <Card className="bg-card/80 backdrop-blur-md border-primary/30">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-primary">
                  <Award className="w-5 h-5" />
                  Submit Your Score
                </CardTitle>
                <CardDescription className="text-foreground/80">
                  Enter your name to appear on the leaderboard
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="playerName">Your Name</Label>
                    <Input
                      id="playerName"
                      placeholder="Enter your name"
                      value={playerName}
                      onChange={(e) => setPlayerName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Current Level</Label>
                    <div className="text-2xl font-bold text-primary">{progress?.level || 1}</div>
                  </div>
                  <div className="space-y-2">
                    <Label>Total {activeTab === 'matrix' ? 'Tokens' : 'Likes'}</Label>
                    <div className="text-2xl font-bold text-secondary">
                      {activeTab === 'matrix' ? (progress?.tokens || 0).toLocaleString() : (progress?.likes || 0).toLocaleString()}
                    </div>
                  </div>
                </div>
                <Button
                  onClick={handleSubmit}
                  disabled={submitMutation.isPending || !playerName.trim()}
                  className="w-full bg-primary hover:bg-primary/90"
                >
                  {submitMutation.isPending ? "Submitting..." : "Submit to Leaderboard"}
                </Button>
                {playerRank && playerRank > 0 && (
                  <div className="text-center text-sm text-muted-foreground">
                    Your current rank: <span className="font-bold text-primary">#{playerRank}</span>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Leaderboard Tabs */}
            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'matrix' | 'luckycat')} className="space-y-6">
              <TabsList className="grid w-full grid-cols-2 bg-card/80 backdrop-blur-md">
                <TabsTrigger value="matrix">Matrix Theme</TabsTrigger>
                <TabsTrigger value="luckycat">Lucky Cat Theme</TabsTrigger>
              </TabsList>

              <TabsContent value="matrix">
                <Card className="bg-card/80 backdrop-blur-md border-primary/30">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-primary">
                      <Trophy className="w-5 h-5" />
                      Top Players - Matrix Token Clicker
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {leaderboardData && leaderboardData.length > 0 ? (
                        leaderboardData.map((player, index) => (
                          <div
                            key={player.id}
                            className={`flex items-center justify-between p-4 rounded-lg border ${
                              index < 3
                                ? 'bg-primary/10 border-primary'
                                : 'bg-muted/30 border-border'
                            }`}
                          >
                            <div className="flex items-center gap-4">
                              <div className="flex items-center justify-center w-10">
                                {getRankIcon(index + 1)}
                              </div>
                              <div>
                                <h3 className="font-semibold text-foreground">{player.playerName}</h3>
                                <p className="text-sm text-muted-foreground">
                                  Level {player.level} • {player.multiplier}x multiplier
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-lg font-bold text-primary">{player.tokens.toLocaleString()}</p>
                              <p className="text-xs text-muted-foreground">tokens</p>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-12 text-muted-foreground">
                          <Trophy className="w-16 h-16 mx-auto mb-4 opacity-50" />
                          <p>No players on the leaderboard yet</p>
                          <p className="text-sm mt-2">Be the first to submit your score!</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="luckycat">
                <Card className="bg-card/80 backdrop-blur-md border-primary/30">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-primary">
                      <Trophy className="w-5 h-5" />
                      Top Players - Space Lucky Cat
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {leaderboardData && leaderboardData.length > 0 ? (
                        leaderboardData.map((player, index) => (
                          <div
                            key={player.id}
                            className={`flex items-center justify-between p-4 rounded-lg border ${
                              index < 3
                                ? 'bg-primary/10 border-primary'
                                : 'bg-muted/30 border-border'
                            }`}
                          >
                            <div className="flex items-center gap-4">
                              <div className="flex items-center justify-center w-10">
                                {getRankIcon(index + 1)}
                              </div>
                              <div>
                                <h3 className="font-semibold text-foreground">{player.playerName}</h3>
                                <p className="text-sm text-muted-foreground">
                                  Level {player.level} • {player.multiplier}x multiplier
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-lg font-bold text-primary">{player.likes.toLocaleString()}</p>
                              <p className="text-xs text-muted-foreground">likes</p>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-12 text-muted-foreground">
                          <Trophy className="w-16 h-16 mx-auto mb-4 opacity-50" />
                          <p>No players on the leaderboard yet</p>
                          <p className="text-sm mt-2">Be the first to submit your score!</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  );
}
