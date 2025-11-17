import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, Database, DollarSign, Download, Package, Shield, Upload, Users } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";

export default function Manage() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState("packages");

  // Package management state
  const [newPackageName, setNewPackageName] = useState("");
  const [newPackageTokens, setNewPackageTokens] = useState("");
  const [newPackagePrice, setNewPackagePrice] = useState("");
  const [newPackageDescription, setNewPackageDescription] = useState("");

  // Get existing packages
  const { data: packages, refetch: refetchPackages } = trpc.payment.getPackages.useQuery();

  // Admin mutations
  const createPackageMutation = trpc.admin.createPackage.useMutation({
    onSuccess: () => {
      toast.success("Package created successfully");
      refetchPackages();
      // Reset form
      setNewPackageName("");
      setNewPackageTokens("");
      setNewPackagePrice("");
      setNewPackageDescription("");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const deletePackageMutation = trpc.admin.deletePackage.useMutation({
    onSuccess: () => {
      toast.success("Package deleted successfully");
      refetchPackages();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const exportDataMutation = trpc.admin.exportData.useMutation({
    onSuccess: (data) => {
      // Download as JSON file
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `game-data-export-${new Date().toISOString()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success("Data exported successfully");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  if (!isAuthenticated || user?.role !== 'admin') {
    setLocation("/");
    return null;
  }

  const handleCreatePackage = () => {
    const tokens = parseInt(newPackageTokens);
    const price = parseFloat(newPackagePrice);

    if (!newPackageName || !tokens || !price) {
      toast.error("Please fill in all fields");
      return;
    }

    createPackageMutation.mutate({
      name: newPackageName,
      tokens,
      priceUSD: price,
      description: newPackageDescription,
    });
  };

  const handleDeletePackage = (packageId: string) => {
    if (confirm("Are you sure you want to delete this package?")) {
      deletePackageMutation.mutate({ packageId });
    }
  };

  const handleExportData = () => {
    exportDataMutation.mutate();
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
            <Link href="/admin">
              <Button variant="outline" size="sm" className="gap-2">
                <ArrowLeft className="w-4 h-4" />
                Back to Admin
              </Button>
            </Link>
            <Shield className="w-6 h-6 text-primary" />
            <h1 className="text-2xl font-bold text-glow text-foreground">Management Panel</h1>
          </div>
        </header>

        <main className="container py-8">
          <div className="max-w-6xl mx-auto">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
              <TabsList className="grid w-full grid-cols-3 bg-card/80 backdrop-blur-md">
                <TabsTrigger value="packages" className="gap-2">
                  <Package className="w-4 h-4" />
                  Packages
                </TabsTrigger>
                <TabsTrigger value="data" className="gap-2">
                  <Database className="w-4 h-4" />
                  Data
                </TabsTrigger>
                <TabsTrigger value="security" className="gap-2">
                  <Shield className="w-4 h-4" />
                  Security
                </TabsTrigger>
              </TabsList>

              {/* Packages Tab */}
              <TabsContent value="packages" className="space-y-6">
                <Card className="bg-card/80 backdrop-blur-md border-primary/30">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-primary">
                      <DollarSign className="w-5 h-5" />
                      Create New Token Package
                    </CardTitle>
                    <CardDescription className="text-foreground/80">
                      Add new token packages for users to purchase
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="packageName">Package Name</Label>
                        <Input
                          id="packageName"
                          placeholder="e.g., Starter Pack"
                          value={newPackageName}
                          onChange={(e) => setNewPackageName(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="packageTokens">Number of Tokens</Label>
                        <Input
                          id="packageTokens"
                          type="number"
                          placeholder="e.g., 1000"
                          value={newPackageTokens}
                          onChange={(e) => setNewPackageTokens(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="packagePrice">Price (USD)</Label>
                        <Input
                          id="packagePrice"
                          type="number"
                          step="0.01"
                          placeholder="e.g., 1.99"
                          value={newPackagePrice}
                          onChange={(e) => setNewPackagePrice(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="packageDescription">Description</Label>
                        <Input
                          id="packageDescription"
                          placeholder="e.g., Perfect for beginners"
                          value={newPackageDescription}
                          onChange={(e) => setNewPackageDescription(e.target.value)}
                        />
                      </div>
                    </div>
                    <Button
                      onClick={handleCreatePackage}
                      disabled={createPackageMutation.isPending}
                      className="w-full bg-primary hover:bg-primary/90"
                    >
                      {createPackageMutation.isPending ? "Creating..." : "Create Package"}
                    </Button>
                  </CardContent>
                </Card>

                <Card className="bg-card/80 backdrop-blur-md border-primary/30">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-primary">
                      <Package className="w-5 h-5" />
                      Existing Packages
                    </CardTitle>
                    <CardDescription className="text-foreground/80">
                      Manage your current token packages
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {packages?.map((pkg) => (
                        <div
                          key={pkg.id}
                          className="flex justify-between items-center p-4 bg-muted/30 rounded-lg border border-border"
                        >
                          <div>
                            <h3 className="font-semibold text-foreground">{pkg.name}</h3>
                            <p className="text-sm text-muted-foreground">{pkg.description}</p>
                            <p className="text-sm mt-1">
                              <span className="font-bold text-primary">{pkg.tokens.toLocaleString()}</span> tokens
                              {" • "}
                              <span className="font-bold text-secondary">${pkg.priceUSD.toFixed(2)}</span>
                            </p>
                          </div>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDeletePackage(pkg.id)}
                            disabled={deletePackageMutation.isPending}
                          >
                            Delete
                          </Button>
                        </div>
                      ))}
                      {(!packages || packages.length === 0) && (
                        <div className="text-center py-8 text-muted-foreground">
                          <Package className="w-12 h-12 mx-auto mb-3 opacity-50" />
                          <p>No packages created yet</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Data Tab */}
              <TabsContent value="data" className="space-y-6">
                <Card className="bg-card/80 backdrop-blur-md border-primary/30">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-primary">
                      <Download className="w-5 h-5" />
                      Export Data
                    </CardTitle>
                    <CardDescription className="text-foreground/80">
                      Download all game data including users, progress, and payments
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground">
                      Export all data as a JSON file for backup or analysis purposes. This includes:
                    </p>
                    <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                      <li>User profiles and progress</li>
                      <li>Payment history</li>
                      <li>Admin tracking data</li>
                      <li>Token packages configuration</li>
                    </ul>
                    <Button
                      onClick={handleExportData}
                      disabled={exportDataMutation.isPending}
                      className="w-full bg-primary hover:bg-primary/90"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      {exportDataMutation.isPending ? "Exporting..." : "Export All Data"}
                    </Button>
                  </CardContent>
                </Card>

                <Card className="bg-card/80 backdrop-blur-md border-primary/30">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-primary">
                      <Database className="w-5 h-5" />
                      Database Statistics
                    </CardTitle>
                    <CardDescription className="text-foreground/80">
                      Overview of your database
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="p-4 bg-muted/30 rounded-lg border border-border text-center">
                        <Users className="w-8 h-8 text-primary mx-auto mb-2" />
                        <p className="text-2xl font-bold text-foreground">Coming Soon</p>
                        <p className="text-sm text-muted-foreground">Total Users</p>
                      </div>
                      <div className="p-4 bg-muted/30 rounded-lg border border-border text-center">
                        <DollarSign className="w-8 h-8 text-primary mx-auto mb-2" />
                        <p className="text-2xl font-bold text-foreground">Coming Soon</p>
                        <p className="text-sm text-muted-foreground">Total Revenue</p>
                      </div>
                      <div className="p-4 bg-muted/30 rounded-lg border border-border text-center">
                        <Package className="w-8 h-8 text-primary mx-auto mb-2" />
                        <p className="text-2xl font-bold text-foreground">{packages?.length || 0}</p>
                        <p className="text-sm text-muted-foreground">Active Packages</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Security Tab */}
              <TabsContent value="security" className="space-y-6">
                <Card className="bg-card/80 backdrop-blur-md border-primary/30">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-primary">
                      <Shield className="w-5 h-5" />
                      Security Settings
                    </CardTitle>
                    <CardDescription className="text-foreground/80">
                      Manage security and access controls
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="p-4 bg-muted/30 rounded-lg border border-border">
                      <h3 className="font-semibold mb-2 text-foreground">Data Encryption</h3>
                      <p className="text-sm text-muted-foreground">
                        ✅ All sensitive data is encrypted in the database
                      </p>
                    </div>
                    <div className="p-4 bg-muted/30 rounded-lg border border-border">
                      <h3 className="font-semibold mb-2 text-foreground">API Rate Limiting</h3>
                      <p className="text-sm text-muted-foreground">
                        ✅ Rate limiting is active via tRPC middleware
                      </p>
                    </div>
                    <div className="p-4 bg-muted/30 rounded-lg border border-border">
                      <h3 className="font-semibold mb-2 text-foreground">Admin Tracking</h3>
                      <p className="text-sm text-muted-foreground">
                        ✅ GPS and IP tracking enabled for security monitoring
                      </p>
                    </div>
                    <div className="p-4 bg-muted/30 rounded-lg border border-border">
                      <h3 className="font-semibold mb-2 text-foreground">Payment Security</h3>
                      <p className="text-sm text-muted-foreground">
                        ✅ Stripe handles all payment processing (PCI DSS compliant)
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-destructive/10 backdrop-blur-md border-destructive/30">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-destructive">
                      <Shield className="w-5 h-5" />
                      Security Notice
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-foreground/80">
                      This management panel is only accessible to admin users. All actions are logged
                      and monitored. Unauthorized access attempts will be recorded and may result in
                      account suspension.
                    </p>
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
