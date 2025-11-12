// src/components/EwasteImageUploader.tsx
import { useState } from 'react';
import { apiPatch } from '@/lib/api';
import { Progress } from './ui/progress';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { useToast } from '../hooks/use-toast';

// The URL of your Flask server (configurable via Vite env)
const FLASK_API_URL =
  (import.meta as any).env?.VITE_FLASK_API_URL?.toString() || "http://127.0.0.1:5000/predict";

interface EwasteImageUploaderProps {
  pickupId: string; // We need to know which pickup document to update
}

export function EwasteImageUploader({ pickupId }: EwasteImageUploaderProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const { toast } = useToast();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file || !pickupId) {
      toast({ title: "Error", description: "Please select a file first.", variant: "destructive" });
      return;
    }

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('pickupId', pickupId);

    try {
      // Step 1: Immediately set processing status via backend
      await apiPatch(`/pickups/${pickupId}`, { eWasteClassificationStatus: 'processing' });
      
      // Step 2: Send the image to your Flask API for analysis.
      const response = await fetch(FLASK_API_URL, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        // The backend will update Firestore to "error", so we just show a toast.
        throw new Error('Image analysis failed on the server.');
      }
      const data = await response.json().catch(() => ({} as any));
      // Optimistically write result via backend to ensure instant UI update
      await apiPatch(`/pickups/${pickupId}`, {
        eWasteClassification: data?.prediction ?? null,
        eWasteClassificationConfidence: data?.confidence ?? null,
        eWasteClassificationStatus: 'completed',
      });

      // Persist last prediction and notify app so scheduling page can auto-fill
      try {
        const payload = {
          prediction: data?.prediction ?? null,
          confidence: data?.confidence ?? null,
          pickupId,
          at: Date.now(),
        };
        localStorage.setItem('ewaste:lastPrediction', JSON.stringify(payload));
        window.dispatchEvent(new CustomEvent('ewaste:prediction', { detail: payload }));
      } catch {}

      toast({ 
        title: "🎯 Analysis Complete!", 
        description: `Detected: ${data?.prediction || 'Unknown'} (${((data?.confidence || 0) * 100).toFixed(1)}% confidence)` 
      });

    } catch (err: any) {
      toast({ title: "Upload Failed", description: err.message, variant: "destructive" });
      // The backend's error handler updates Firestore, our UI will react to that.
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center space-x-2">
        <Input type="file" onChange={handleFileChange} accept="image/*" disabled={isUploading} />
        <Button onClick={handleUpload} disabled={!file || isUploading} className="min-w-32">
          {isUploading ? (
            <>
              <span className="animate-spin mr-2">⚙️</span>
              Analyzing...
            </>
          ) : (
            'Upload Image'
          )}
        </Button>
      </div>
      {isUploading && (
        <div className="flex items-center gap-2 text-sm text-blue-600">
          <Progress value={undefined} className="flex-1 animate-pulse" />
          <span>Processing image...</span>
        </div>
      )}
    </div>
  );
}