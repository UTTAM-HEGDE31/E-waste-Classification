import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertTriangle, CheckCircle, Clock, Filter } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { collection, query, where, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { db } from '@/firebase';
import { useToast } from '@/hooks/use-toast';

interface FlaggedItem {
  id: string;
  userId: string;
  action: string;
  eWasteClassification: string;
  eWasteClassificationConfidence: number;
  requested_at: string;
  status: string;
  reviewStatus?: 'pending' | 'approved' | 'rejected';
  reviewedBy?: string;
  reviewedAt?: string;
  manualClassification?: string;
}

const SupervisorDashboard = () => {
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const [flaggedItems, setFlaggedItems] = useState<FlaggedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'reviewed'>('pending');

  // Real-time listener for flagged items (confidence < 80%)
  React.useEffect(() => {
    if (!db) return;

    const q = query(
      collection(db, 'pickups'),
      where('eWasteClassificationStatus', '==', 'completed')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items: FlaggedItem[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        const confidence = data.eWasteClassificationConfidence || 0;
        
        // Only include items with confidence < 80%
        if (confidence < 0.80) {
          items.push({
            id: doc.id,
            ...data,
            reviewStatus: data.reviewStatus || 'pending'
          } as FlaggedItem);
        }
      });
      
      // Sort by timestamp, newest first
      items.sort((a, b) => new Date(b.requested_at).getTime() - new Date(a.requested_at).getTime());
      setFlaggedItems(items);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleReview = async (itemId: string, action: 'approve' | 'reject', manualClassification?: string) => {
    if (!db) return;

    try {
      const itemRef = doc(db, 'pickups', itemId);
      await updateDoc(itemRef, {
        reviewStatus: action === 'approve' ? 'approved' : 'rejected',
        reviewedBy: user?.uid,
        reviewedAt: new Date().toISOString(),
        ...(manualClassification && { manualClassification })
      });

      toast({
        title: action === 'approve' ? '✅ Item Approved' : '❌ Item Rejected',
        description: `Classification has been ${action === 'approve' ? 'approved' : 'rejected'} by supervisor.`
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update review status',
        variant: 'destructive'
      });
    }
  };

  const filteredItems = flaggedItems.filter(item => {
    if (filter === 'pending') return item.reviewStatus === 'pending';
    if (filter === 'reviewed') return item.reviewStatus !== 'pending';
    return true;
  });

  const stats = {
    total: flaggedItems.length,
    pending: flaggedItems.filter(i => i.reviewStatus === 'pending').length,
    approved: flaggedItems.filter(i => i.reviewStatus === 'approved').length,
    rejected: flaggedItems.filter(i => i.reviewStatus === 'rejected').length
  };

  if (profile?.role !== 'admin' && profile?.role !== 'supervisor') {
    return (
      <div className="min-h-screen bg-gradient-surface py-8">
        <div className="container mx-auto px-4">
          <Card>
            <CardHeader>
              <CardTitle>Access Denied</CardTitle>
              <CardDescription>You don't have permission to access the supervisor dashboard.</CardDescription>
            </CardHeader>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-surface py-8">
      <div className="container mx-auto px-4 lg:px-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">
            Supervisor & Analytics Dashboard
          </h1>
          <p className="text-muted-foreground">Review flagged items requiring manual classification</p>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card className="border-none shadow-card">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Total Flagged</p>
                  <p className="text-2xl font-bold text-foreground">{stats.total}</p>
                </div>
                <div className="p-2 bg-orange-100 rounded-lg">
                  <AlertTriangle className="w-5 h-5 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-card">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Pending Review</p>
                  <p className="text-2xl font-bold text-orange-600">{stats.pending}</p>
                </div>
                <div className="p-2 bg-orange-100 rounded-lg">
                  <Clock className="w-5 h-5 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-card">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Approved</p>
                  <p className="text-2xl font-bold text-green-600">{stats.approved}</p>
                </div>
                <div className="p-2 bg-green-100 rounded-lg">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-card">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Rejected</p>
                  <p className="text-2xl font-bold text-red-600">{stats.rejected}</p>
                </div>
                <div className="p-2 bg-red-100 rounded-lg">
                  <AlertTriangle className="w-5 h-5 text-red-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filter */}
        <div className="flex items-center gap-4 mb-6">
          <Filter className="w-5 h-5 text-muted-foreground" />
          <Select value={filter} onValueChange={(v: any) => setFilter(v)}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Items ({stats.total})</SelectItem>
              <SelectItem value="pending">Pending ({stats.pending})</SelectItem>
              <SelectItem value="reviewed">Reviewed ({stats.approved + stats.rejected})</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Flagged Items List */}
        <Card className="border-none shadow-elevated">
          <CardHeader>
            <CardTitle>Flagged Items Queue</CardTitle>
            <CardDescription>Items with confidence below 80% threshold requiring manual review</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-32 w-full" />
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="text-center py-12">
                <CheckCircle className="mx-auto h-12 w-12 text-green-500 mb-4" />
                <h3 className="text-lg font-semibold mb-2">All Clear!</h3>
                <p className="text-muted-foreground">No items requiring review at this time.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredItems.map((item) => (
                  <FlaggedItemCard key={item.id} item={item} onReview={handleReview} />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

const FlaggedItemCard = ({ 
  item, 
  onReview 
}: { 
  item: FlaggedItem; 
  onReview: (id: string, action: 'approve' | 'reject', classification?: string) => void;
}) => {
  const [manualClassification, setManualClassification] = useState(item.eWasteClassification);
  const isPending = item.reviewStatus === 'pending';

  return (
    <div className={`p-4 rounded-lg border-2 ${
      item.reviewStatus === 'approved' ? 'border-green-200 bg-green-50' :
      item.reviewStatus === 'rejected' ? 'border-red-200 bg-red-50' :
      'border-orange-200 bg-orange-50'
    }`}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <Badge variant={isPending ? 'destructive' : 'secondary'} className="capitalize">
              {item.reviewStatus || 'pending'}
            </Badge>
            <span className="text-sm text-muted-foreground">
              {new Date(item.requested_at).toLocaleString()}
            </span>
          </div>
          <p className="font-medium text-foreground mb-1">
            Pickup ID: {item.id.substring(0, 8)}...
          </p>
          <p className="text-sm text-muted-foreground">User: {item.userId}</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4 mb-4">
        <div className="space-y-2">
          <p className="text-sm font-semibold">AI Classification:</p>
          <Badge variant="outline" className="capitalize text-base">
            {item.eWasteClassification}
          </Badge>
          <p className="text-xs text-muted-foreground">
            Confidence: {(item.eWasteClassificationConfidence * 100).toFixed(1)}%
            <span className="text-orange-600 ml-1">(Below 80% threshold)</span>
          </p>
        </div>

        {isPending && (
          <div className="space-y-2">
            <p className="text-sm font-semibold">Manual Classification:</p>
            <Select value={manualClassification} onValueChange={setManualClassification}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="laptop">Laptop</SelectItem>
                <SelectItem value="phone">Phone</SelectItem>
                <SelectItem value="battery">Battery</SelectItem>
                <SelectItem value="tablet">Tablet</SelectItem>
                <SelectItem value="keyboard">Keyboard</SelectItem>
                <SelectItem value="mouse">Mouse</SelectItem>
                <SelectItem value="monitor">Monitor</SelectItem>
                <SelectItem value="charger">Charger</SelectItem>
                <SelectItem value="headphones">Headphones</SelectItem>
                <SelectItem value="speaker">Speaker</SelectItem>
                <SelectItem value="camera">Camera</SelectItem>
                <SelectItem value="other-electronics">Other Electronics</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}

        {!isPending && item.manualClassification && (
          <div className="space-y-2">
            <p className="text-sm font-semibold">Manual Classification:</p>
            <Badge variant="default" className="capitalize text-base">
              {item.manualClassification}
            </Badge>
            <p className="text-xs text-muted-foreground">
              Reviewed by supervisor
            </p>
          </div>
        )}
      </div>

      {isPending && (
        <div className="flex gap-2">
          <Button 
            onClick={() => onReview(item.id, 'approve', manualClassification)}
            className="flex-1 bg-green-600 hover:bg-green-700"
          >
            <CheckCircle className="w-4 h-4 mr-2" />
            Approve Classification
          </Button>
          <Button 
            onClick={() => onReview(item.id, 'reject')}
            variant="destructive"
            className="flex-1"
          >
            <AlertTriangle className="w-4 h-4 mr-2" />
            Reject & Flag for Reprocessing
          </Button>
        </div>
      )}
    </div>
  );
};

export default SupervisorDashboard;
