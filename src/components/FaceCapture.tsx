import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Camera, X, CheckCircle2 } from "lucide-react";
import { loadModels, detectFace } from "@/utils/faceDetection";
import { useToast } from "@/hooks/use-toast";

interface FaceCaptureProps {
  onCapture: (descriptor: number[]) => void;
  onClose: () => void;
}

const FaceCapture = ({ onCapture, onClose }: FaceCaptureProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [faceDetected, setFaceDetected] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    initCamera();
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const initCamera = async () => {
    try {
      await loadModels();
      
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480 }
      });
      
      setStream(mediaStream);
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.play();
        startFaceDetection();
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      toast({
        title: "Camera Error",
        description: "Could not access camera. Please check permissions.",
        variant: "destructive",
      });
    }
  };

  const startFaceDetection = () => {
    const interval = setInterval(async () => {
      if (videoRef.current && videoRef.current.readyState === 4) {
        const detection = await detectFace(videoRef.current);
        setFaceDetected(!!detection);
        
        // Draw detection on canvas
        if (canvasRef.current && detection) {
          const canvas = canvasRef.current;
          const displaySize = { width: 640, height: 480 };
          canvas.width = displaySize.width;
          canvas.height = displaySize.height;
          
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            const box = detection.detection.box;
            ctx.strokeStyle = '#00d4ff';
            ctx.lineWidth = 3;
            ctx.strokeRect(box.x, box.y, box.width, box.height);
          }
        }
      }
    }, 100);

    return () => clearInterval(interval);
  };

  const captureFace = async () => {
    if (!videoRef.current || !faceDetected) {
      toast({
        title: "No Face Detected",
        description: "Please position your face in the frame.",
        variant: "destructive",
      });
      return;
    }

    setCapturing(true);
    
    try {
      const detection = await detectFace(videoRef.current);
      
      if (detection && detection.descriptor) {
        const descriptor = Array.from(detection.descriptor);
        onCapture(descriptor);
        
        toast({
          title: "Face Captured Successfully",
          description: "Your facial data has been recorded.",
        });
        
        // Clean up
        if (stream) {
          stream.getTracks().forEach(track => track.stop());
        }
      } else {
        toast({
          title: "Capture Failed",
          description: "Could not extract face data. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Error capturing face:', error);
      toast({
        title: "Capture Error",
        description: "An error occurred while capturing face data.",
        variant: "destructive",
      });
    } finally {
      setCapturing(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-background/95 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-2xl p-6 max-w-2xl w-full shadow-2xl">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Camera className="w-6 h-6 text-primary" />
            Face Registration
          </h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        <div className="relative bg-black rounded-xl overflow-hidden mb-6">
          <video
            ref={videoRef}
            className="w-full h-auto"
            autoPlay
            muted
            playsInline
          />
          <canvas
            ref={canvasRef}
            className="absolute top-0 left-0 w-full h-full"
          />
          
          {/* Face detection indicator */}
          <div className={`absolute top-4 right-4 flex items-center gap-2 px-3 py-2 rounded-lg ${
            faceDetected ? 'bg-green-500/20 border border-green-500/50' : 'bg-destructive/20 border border-destructive/50'
          }`}>
            {faceDetected ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <span className="text-sm text-green-500 font-medium">Face Detected</span>
              </>
            ) : (
              <>
                <div className="w-4 h-4 rounded-full bg-destructive animate-pulse" />
                <span className="text-sm text-destructive font-medium">No Face Detected</span>
              </>
            )}
          </div>

          {/* Scanning effect */}
          {faceDetected && (
            <div className="absolute inset-0 border-2 border-primary/50 scan-animation pointer-events-none" />
          )}
        </div>

        <div className="space-y-4">
          <div className="text-sm text-muted-foreground space-y-2">
            <p>• Position your face in the center of the frame</p>
            <p>• Ensure good lighting conditions</p>
            <p>• Look directly at the camera</p>
          </div>

          <Button
            onClick={captureFace}
            disabled={!faceDetected || capturing}
            className="w-full"
            size="lg"
          >
            {capturing ? "Processing..." : "Capture Face Data"}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default FaceCapture;
