import React from 'react';

// --- UI IMPORTS ---
// Components from your project and shadcn/ui
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton'; // Important for loading states
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

// Icons
import {
  BarChart3,
  TrendingUp,
  Award,
  Leaf,
  Recycle,
  Calendar,
  Users,
  Gift,
  Download
} from 'lucide-react';

// Charting library
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

// --- DATA & LOGIC IMPORTS ---
// Custom hooks to fetch real-time data from Firebase
import { useAuth } from '@/hooks/useAuth';
import { useUserPickups } from '@/hooks/useUserPickups'; // Fetches the list of all pickups for a user
import { usePickupDocument } from '@/hooks/usePickupDocument'; // Listens to a single pickup for real-time updates

// The image uploader component
import { EwasteImageUploader } from '@/components/EwasteImageUploader';
import { apiPost } from '@/lib/api';


// ====================================================================================
// A Self-Contained, Real-time Component for Rendering a SINGLE Pickup Activity
// ====================================================================================
const PickupCard = ({ pickupId }: { pickupId: any }) => {
  // This hook creates a REAL-TIME listener for ONLY this specific pickup document.
  // It will automatically re-render THIS card whenever the Flask backend updates the document.
  const { pickup, loading } = usePickupDocument(pickupId);

  // Show a loading skeleton while fetching the individual pickup's data
  if (loading) {
    return <Skeleton className="h-28 w-full rounded-lg" />;
  }

  // Handle case where a pickup might be deleted or ID is invalid
  if (!pickup) {
    return (
      <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
        <p className="text-sm text-muted-foreground">Pickup details could not be loaded.</p>
      </div>
    );
  }

  // This function decides what to show: the uploader or the analysis status
  const renderAnalysisSection = () => {
    switch (pickup.eWasteClassificationStatus) {
      case 'completed':
        const confidence = pickup.eWasteClassificationConfidence || 0;
        const isVerified = confidence >= 0.80; // 80% threshold for verification
        const needsReview = confidence < 0.80;
        
        return (
          <div className="mt-2 space-y-2">
            {isVerified ? (
              <div className="flex items-center gap-2 p-2 bg-green-50 border border-green-200 rounded-lg">
                <span className="font-semibold text-green-700">✅ Verified:</span>
                <Badge variant="default" className="capitalize text-lg px-3 py-1 bg-green-600">
                  {pickup.eWasteClassification}
                </Badge>
              </div>
            ) : (
              <div className="flex items-center gap-2 p-2 bg-orange-50 border border-orange-200 rounded-lg">
                <span className="font-semibold text-orange-700">⚠️ Flagged:</span>
                <Badge variant="secondary" className="capitalize text-lg px-3 py-1 bg-orange-500 text-white">
                  Requires Manual Review
                </Badge>
              </div>
            )}
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Detected:</span>
              <Badge variant="outline" className="capitalize">
                {pickup.eWasteClassification}
              </Badge>
            </div>
            {pickup.eWasteClassificationConfidence && (
              <div className="text-xs text-muted-foreground">
                Confidence: {(confidence * 100).toFixed(1)}%
                {needsReview && <span className="text-orange-600 ml-2">(Below 80% threshold)</span>}
              </div>
            )}
          </div>
        );
      case 'processing':
        return <p className="mt-2 text-sm text-blue-500 animate-pulse">⚙️ Analyzing image, please wait...</p>;
      case 'error':
        return (
          <div className="mt-2 space-y-2">
            <p className="text-sm text-red-500">❌ Analysis failed. Please try a different image.</p>
            <EwasteImageUploader pickupId={String(pickup.id)} />
          </div>
        );
      default:
        // If there's no status, this is the default state: show the uploader.
        return (
          <div className="mt-3">
            <p className="text-sm text-muted-foreground mb-2">Upload an image for analysis:</p>
            <EwasteImageUploader pickupId={String(pickup.id)} />
          </div>
        );
    }
  };

  return (
    <div className="flex items-start justify-between p-3 rounded-lg bg-muted/30">
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <p className="font-medium text-foreground">
            {pickup.action || `Pickup Request`}
          </p>
          {pickup.eWasteClassificationStatus === 'completed' && (
            <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">
              🎯 Analyzed
            </Badge>
          )}
        </div>
        <p className="text-sm text-muted-foreground">
          {pickup.requested_at ? new Date(pickup.requested_at).toLocaleDateString() : `ID: ${String(pickup.id).substring(0, 6)}...`}
        </p>
        {renderAnalysisSection()}
      </div>
      <div className="text-right flex-shrink-0">
         <Badge variant={pickup.status === 'completed' ? 'default' : 'secondary'} className="capitalize">
            {pickup.status || 'pending'}
          </Badge>
         <p className="text-sm text-success font-semibold mt-1"></p>
      </div>
    </div>
  );
};


// ====================================================================================
// The Main Dashboard Component
// ====================================================================================
const Dashboard = () => {
  // --- DYNAMIC DATA FETCHING ---
  const { user, profile } = useAuth(); // Get current user info
  const { pickups, loading: pickupsLoading } = useUserPickups(user?.uid); // Get list of pickup IDs for this user
  const [selectedPickupId, setSelectedPickupId] = React.useState<any>(undefined);
  const [uploadOpen, setUploadOpen] = React.useState(false);
  const [creatingPickup, setCreatingPickup] = React.useState(false);

  // Auto-select latest pickup when list loads
  React.useEffect(() => {
    if (!pickupsLoading && pickups.length > 0 && !selectedPickupId) {
      setSelectedPickupId(pickups[0].id);
    }
  }, [pickupsLoading, pickups, selectedPickupId]);

  const handleCreatePickup = async () => {
    try {
      setCreatingPickup(true);
      const created = await apiPost<any>('/pickups', { userId: user?.uid ?? 'local-user', action: 'New Pickup' });
      setSelectedPickupId(created.id);
    } finally {
      setCreatingPickup(false);
    }
  };

  // --- MOCK DATA (for sections not yet connected to the backend) ---
  const monthlyData = [
    { name: 'Jan', devices: 12, co2Saved: 8.4 }, { name: 'Feb', devices: 8, co2Saved: 5.6 }, { name: 'Mar', devices: 15, co2Saved: 10.5 }, { name: 'Apr', devices: 22, co2Saved: 15.4 }, { name: 'May', devices: 18, co2Saved: 12.6 }, { name: 'Jun', devices: 25, co2Saved: 17.5 },
  ];
  const deviceTypeData = [
    { name: 'Smartphones', value: 45, color: '#22c55e' }, { name: 'Laptops', value: 25, color: '#3b82f6' }, { name: 'Batteries', value: 20, color: '#f59e0b' }, { name: 'Others', value: 10, color: '#8b5cf6' },
  ];
  const stats = [
    { icon: Recycle, title: "Devices Recycled", value: "127", change: "+12 this month" }, { icon: Leaf, title: "CO₂ Saved", value: "89.3 kg", change: "+15.2 kg this month" }, { icon: Award, title: "Reward Points", value: "2,540", change: "+320 points earned" }, { icon: Users, title: "Community Rank", value: "#127", change: "Top 5% recyclers" },
  ];
  const achievements = [
    { title: "First Timer", description: "Recycled your first device", earned: true, points: 50 }, { title: "Green Warrior", description: "Recycled 10+ devices", earned: true, points: 200 }, { title: "Eco Champion", description: "Saved 50kg+ CO₂", earned: true, points: 500 }, { title: "Community Leader", description: "Refer 5 friends", earned: false, points: 300 }, { title: "Sustainability Expert", description: "Recycle 100+ devices", earned: false, points: 1000 },
  ];
  const rewards = [
    { title: "$10 Amazon Gift Card", cost: 1000, available: true }, { title: "$25 Best Buy Coupon", cost: 2500, available: true }, { title: "Eco-Friendly Water Bottle", cost: 500, available: true }, { title: "$50 Green Energy Credit", cost: 5000, available: false },
  ];

  // --- RENDER FUNCTION for the dynamic "Recent Activity" section ---
  const renderRecentActivity = () => {
    // 1. Show a loading state while fetching the initial list of pickups
    if (pickupsLoading) {
      return (
        <div className="space-y-4">
          <Skeleton className="h-24 w-full rounded-lg" />
          <Skeleton className="h-24 w-full rounded-lg" />
        </div>
      );
    }
    // 2. Show an empty state if the user has no pickups yet
    if (pickups.length === 0) {
      return (
        <div className="text-center py-8 bg-muted/30 rounded-lg">
          <Recycle className="mx-auto h-12 w-12 text-muted-foreground" />
          <h3 className="mt-2 text-sm font-semibold text-foreground">No recent activity</h3>
          <p className="mt-1 text-sm text-muted-foreground">Schedule a new pickup to get started!</p>
          <Button size="sm" className="mt-4">Schedule Pickup</Button>
        </div>
      );
    }
    // 3. If data exists, map over the pickups and render a real-time card for each
    return (
      <div className="space-y-4">
        {pickups.map((pickup) => (
          <PickupCard key={pickup.id} pickupId={pickup.id} />
        ))}
      </div>
    );
  };


  return (
    <div className="min-h-screen bg-gradient-surface py-8">
      <div className="container mx-auto px-4 lg:px-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-foreground mb-2">
              Welcome, {profile?.full_name || 'Recycler'}!
            </h1>
            <p className="text-muted-foreground">Track your environmental contributions and rewards</p>
          </div>
          <div className="flex items-center gap-3">
            <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
              <DialogTrigger asChild>
                <Button variant="eco" className="flex items-center">
                  Upload Image for Detection
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Detect e‑waste from image</DialogTitle>
                  <DialogDescription>
                    Choose a pickup to attach the detection result to, then upload an image. The dashboard updates in real time after processing.
                  </DialogDescription>
                </DialogHeader>
                {pickupsLoading ? (
                  <Skeleton className="h-10 w-full" />
                ) : pickups.length === 0 ? (
                  <div className="space-y-4">
                    <div className="text-sm text-muted-foreground">No pickups found. Create one to attach your analysis.</div>
                    <Button onClick={handleCreatePickup} disabled={creatingPickup} variant="eco">
                      {creatingPickup ? 'Creating…' : 'Create New Pickup'}
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Select pickup</label>
                      <Select value={selectedPickupId} onValueChange={setSelectedPickupId}>
                        <SelectTrigger>
                          <SelectValue placeholder="Choose a pickup" />
                        </SelectTrigger>
                        <SelectContent>
                          {pickups.map((p) => (
                            <SelectItem key={p.id} value={String(p.id)}>
                              {String(p.id).substring(0, 8)}{p.action ? ` — ${p.action}` : ''}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Button onClick={handleCreatePickup} disabled={creatingPickup} variant="secondary">
                        {creatingPickup ? 'Creating…' : 'Create New Pickup'}
                      </Button>
                    </div>
                    {selectedPickupId && (
                      <div>
                        <label className="text-sm font-medium mb-2 block">Upload image</label>
                        <EwasteImageUploader pickupId={selectedPickupId} />
                      </div>
                    )}
                  </div>
                )}
              </DialogContent>
            </Dialog>
            <Button variant="eco-outline" className="flex items-center">
              <Download className="w-4 h-4 mr-2" />
              Export Report
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <Card key={index} className="border-none shadow-card">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">{stat.title}</p>
                    <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                    <p className="text-sm text-success flex items-center mt-2">
                      <TrendingUp className="w-3 h-3 mr-1" />
                      {stat.change}
                    </p>
                  </div>
                  <div className="p-2 bg-gradient-eco rounded-lg">
                    <stat.icon className="w-5 h-5 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-8 mb-8">
          {/* Monthly Progress */}
          <Card className="lg:col-span-2 border-none shadow-elevated">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <BarChart3 className="w-5 h-5 text-primary" />
                <span>Monthly Recycling Progress</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="devices" fill="hsl(var(--primary))" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Device Types */}
          <Card className="border-none shadow-card">
            <CardHeader>
              <CardTitle>Device Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={deviceTypeData} cx="50%" cy="50%" innerRadius={40} outerRadius={80} dataKey="value">
                    {deviceTypeData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-4 space-y-2">
                {deviceTypeData.map((item, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                      <span className="text-sm text-muted-foreground">{item.name}</span>
                    </div>
                    <span className="text-sm font-semibold">{item.value}%</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          {/* Achievements */}
          <Card className="border-none shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Award className="w-5 h-5 text-primary" /><span>Achievements</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {achievements.map((achievement, index) => (
                <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-full ${achievement.earned ? 'bg-success' : 'bg-muted'}`}>
                      <Award className={`w-4 h-4 ${achievement.earned ? 'text-white' : 'text-muted-foreground'}`} />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">{achievement.title}</p>
                      <p className="text-sm text-muted-foreground">{achievement.description}</p>
                    </div>
                  </div>
                  <Badge variant={achievement.earned ? "default" : "secondary"}>{achievement.points} pts</Badge>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* RECENT ACTIVITY (NOW DYNAMIC) */}
          <Card className="border-none shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Calendar className="w-5 h-5 text-primary" />
                <span>Recent Activity</span>
              </CardTitle>
              <CardDescription>Your latest recycling pickups and analyses</CardDescription>
            </CardHeader>
            <CardContent>
              {renderRecentActivity()}
            </CardContent>
          </Card>
        </div>

        {/* Rewards Section */}
        <Card className="border-none shadow-elevated">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Gift className="w-5 h-5 text-primary" />
              <span>Available Rewards</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {rewards.map((reward, index) => (
                <div key={index} className="border border-border rounded-lg p-4 space-y-3">
                  <h4 className="font-semibold text-foreground">{reward.title}</h4>
                  <p className="text-lg font-bold text-primary">{reward.cost} points</p>
                  <Button variant={reward.available ? "eco" : "outline"} size="sm" className="w-full" disabled={!reward.available}>
                    {reward.available ? "Redeem" : "Insufficient Points"}
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  );
};

export default Dashboard;