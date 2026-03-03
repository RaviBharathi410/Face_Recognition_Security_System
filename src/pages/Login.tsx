import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LogIn, ArrowLeft, Scan } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import FaceCapture from "@/components/FaceCapture";
import { compareFaces } from "@/utils/faceDetection";

const Login = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [faceVerified, setFaceVerified] = useState(false);
  const [capturedDescriptor, setCapturedDescriptor] = useState<number[] | null>(null);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleFaceCapture = async (descriptor: number[]) => {
    setCapturedDescriptor(descriptor);
    setShowCamera(false);
    
    // We'll verify the face after login
    toast({
      title: "Face Scanned",
      description: "Now enter your credentials.",
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!capturedDescriptor) {
      toast({
        title: "Face Scan Required",
        description: "Please scan your face first.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      // First, authenticate with email and password
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: formData.email,
        password: formData.password,
      });

      if (authError) throw authError;

      if (authData.user) {
        // Fetch stored face descriptor
        const { data: faceData, error: faceError } = await supabase
          .from('face_data')
          .select('face_descriptor')
          .eq('user_id', authData.user.id)
          .single();

        if (faceError) throw new Error("Face data not found for this user");

        // Compare face descriptors
        const storedDescriptor = new Float32Array(faceData.face_descriptor as number[]);
        const capturedDescriptorArray = new Float32Array(capturedDescriptor);
        const distance = compareFaces(storedDescriptor, capturedDescriptorArray);

        // Threshold for face match (lower is better, typically < 0.6 is a match)
        const MATCH_THRESHOLD = 0.6;

        if (distance < MATCH_THRESHOLD) {
          setFaceVerified(true);
          toast({
            title: "Access Granted",
            description: "Authentication successful!",
          });

          setTimeout(() => {
            navigate("/dashboard");
          }, 1500);
        } else {
          // Face doesn't match
          await supabase.auth.signOut();
          toast({
            title: "Face Verification Failed",
            description: "Face does not match registered user.",
            variant: "destructive",
          });
        }
      }
    } catch (error: any) {
      console.error('Login error:', error);
      toast({
        title: "Authentication Failed",
        description: error.message || "Invalid credentials or face data.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Button
          variant="ghost"
          onClick={() => navigate("/")}
          className="mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>

        <Card className="border-primary/20 shadow-2xl shadow-primary/10">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="bg-primary/10 p-4 rounded-full scan-animation">
                <LogIn className="w-8 h-8 text-primary" />
              </div>
            </div>
            <CardTitle className="text-3xl">System Access</CardTitle>
            <CardDescription>
              Authenticate with face recognition and password
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Face Scan Button */}
              <div className="mb-6">
                <Button
                  type="button"
                  variant={capturedDescriptor ? "default" : "scan"}
                  className="w-full"
                  size="lg"
                  onClick={() => setShowCamera(true)}
                >
                  <Scan className="w-5 h-5 mr-2" />
                  {capturedDescriptor ? "Face Scanned ✓" : "Scan Face"}
                </Button>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                  placeholder="john@example.com"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required
                  placeholder="••••••••"
                />
              </div>

              <Button
                type="submit"
                className="w-full"
                size="lg"
                disabled={loading || !capturedDescriptor}
              >
                {loading ? "Authenticating..." : "Access System"}
              </Button>

              <div className="text-center text-sm text-muted-foreground">
                New user?{" "}
                <button
                  type="button"
                  onClick={() => navigate("/signup")}
                  className="text-primary hover:underline"
                >
                  Register here
                </button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      {showCamera && (
        <FaceCapture
          onCapture={handleFaceCapture}
          onClose={() => setShowCamera(false)}
        />
      )}
    </div>
  );
};

export default Login;
