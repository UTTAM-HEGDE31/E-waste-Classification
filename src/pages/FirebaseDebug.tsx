import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { db, auth } from '@/firebase';
import { collection, getDocs, doc, getDoc } from 'firebase/firestore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const FirebaseDebug = () => {
  const { user, profile } = useAuth();
  const [firebaseStatus, setFirebaseStatus] = useState<string>('Checking...');
  const [profileData, setProfileData] = useState<any>(null);
  const [allProfiles, setAllProfiles] = useState<any[]>([]);
  const [pickups, setPickups] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkFirebase();
  }, [user]);

  const checkFirebase = async () => {
    setLoading(true);
    try {
      // Check Firebase availability
      if (!auth || !db) {
        setFirebaseStatus('❌ Firebase not initialized');
        setLoading(false);
        return;
      }

      setFirebaseStatus('✅ Firebase initialized');

      // Check current user profile
      if (user) {
        try {
          const profileRef = doc(db, 'profiles', user.uid);
          const profileSnap = await getDoc(profileRef);
          
          if (profileSnap.exists()) {
            setProfileData({
              id: profileSnap.id,
              ...profileSnap.data()
            });
          } else {
            setProfileData({ error: 'Profile document does not exist' });
          }
        } catch (error: any) {
          setProfileData({ error: error.message });
        }

        // Try to get all profiles (admin only)
        try {
          const profilesRef = collection(db, 'profiles');
          const profilesSnap = await getDocs(profilesRef);
          const profilesList: any[] = [];
          profilesSnap.forEach((doc) => {
            profilesList.push({ id: doc.id, ...doc.data() });
          });
          setAllProfiles(profilesList);
        } catch (error: any) {
          console.error('Error fetching profiles:', error);
        }

        // Try to get pickups from backend
        try {
          const response = await fetch('http://127.0.0.1:5000/pickups');
          const data = await response.json();
          setPickups(data);
        } catch (error: any) {
          console.error('Error fetching pickups:', error);
        }
      }
    } catch (error: any) {
      setFirebaseStatus(`❌ Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-surface py-8">
      <div className="container mx-auto px-4 lg:px-6 max-w-6xl">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">Firebase Debug Page</h1>
          <p className="text-muted-foreground">Check if data is stored in Firebase</p>
        </div>

        <div className="grid gap-6">
          {/* Firebase Status */}
          <Card>
            <CardHeader>
              <CardTitle>Firebase Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <p><strong>Status:</strong> {firebaseStatus}</p>
                <p><strong>Auth:</strong> {auth ? '✅ Available' : '❌ Not Available'}</p>
                <p><strong>Firestore:</strong> {db ? '✅ Available' : '❌ Not Available'}</p>
                <p><strong>Current User:</strong> {user ? `✅ ${user.email}` : '❌ Not logged in'}</p>
                <p><strong>User ID:</strong> {user?.uid || 'N/A'}</p>
              </div>
            </CardContent>
          </Card>

          {/* Current User Profile */}
          <Card>
            <CardHeader>
              <CardTitle>Your Profile (from useAuth hook)</CardTitle>
            </CardHeader>
            <CardContent>
              {profile ? (
                <div className="space-y-2">
                  <p><strong>Full Name:</strong> {profile.full_name || 'Not set'}</p>
                  <p><strong>Email:</strong> {profile.email || 'Not set'}</p>
                  <p><strong>Phone:</strong> {profile.phone || 'Not set'}</p>
                  <p><strong>Role:</strong> <Badge>{profile.role}</Badge></p>
                  <p><strong>Address:</strong> {profile.address || 'Not set'}</p>
                </div>
              ) : (
                <p className="text-muted-foreground">No profile data loaded</p>
              )}
            </CardContent>
          </Card>

          {/* Profile from Firestore */}
          <Card>
            <CardHeader>
              <CardTitle>Profile from Firestore (Direct Query)</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <p>Loading...</p>
              ) : profileData ? (
                profileData.error ? (
                  <div className="text-red-500">
                    <p><strong>Error:</strong> {profileData.error}</p>
                    <p className="text-sm mt-2">This usually means:</p>
                    <ul className="list-disc list-inside text-sm mt-1">
                      <li>Profile document doesn't exist in Firestore</li>
                      <li>Firestore security rules are blocking access</li>
                      <li>Firebase permissions issue</li>
                    </ul>
                  </div>
                ) : (
                  <pre className="bg-muted p-4 rounded overflow-auto text-sm">
                    {JSON.stringify(profileData, null, 2)}
                  </pre>
                )
              ) : (
                <p className="text-muted-foreground">No profile data</p>
              )}
            </CardContent>
          </Card>

          {/* All Profiles */}
          <Card>
            <CardHeader>
              <CardTitle>All Profiles in Firestore</CardTitle>
              <CardDescription>Total: {allProfiles.length}</CardDescription>
            </CardHeader>
            <CardContent>
              {allProfiles.length > 0 ? (
                <div className="space-y-4">
                  {allProfiles.map((p, idx) => (
                    <div key={idx} className="border rounded p-4">
                      <p><strong>ID:</strong> {p.id}</p>
                      <p><strong>Name:</strong> {p.full_name || 'N/A'}</p>
                      <p><strong>Email:</strong> {p.email || 'N/A'}</p>
                      <p><strong>Role:</strong> {p.role || 'N/A'}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground">No profiles found in Firestore</p>
              )}
            </CardContent>
          </Card>

          {/* Pickups from Backend */}
          <Card>
            <CardHeader>
              <CardTitle>Pickups from Backend API</CardTitle>
              <CardDescription>Total: {pickups.length}</CardDescription>
            </CardHeader>
            <CardContent>
              {pickups.length > 0 ? (
                <div className="space-y-2">
                  {pickups.slice(0, 5).map((p: any, idx: number) => (
                    <div key={idx} className="border rounded p-3 text-sm">
                      <p><strong>ID:</strong> {p.id}</p>
                      <p><strong>Action:</strong> {p.action}</p>
                      <p><strong>Classification:</strong> {p.eWasteClassification || 'N/A'}</p>
                      <p><strong>Status:</strong> {p.status}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground">No pickups found</p>
              )}
            </CardContent>
          </Card>

          {/* Refresh Button */}
          <Card>
            <CardContent className="pt-6">
              <Button onClick={checkFirebase} disabled={loading}>
                {loading ? 'Refreshing...' : 'Refresh Data'}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default FirebaseDebug;

