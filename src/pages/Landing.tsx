import { Button } from "@/components/ui/button";
import { Shield, Lock, Scan } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Animated background grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,hsl(var(--border))_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--border))_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_0%,#000_70%,transparent_110%)] opacity-20" />
      
      {/* Glow effect */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-primary/20 rounded-full blur-[120px] -z-10" />

      <div className="relative z-10 container mx-auto px-4 py-20">
        <div className="flex flex-col items-center text-center space-y-8 max-w-4xl mx-auto">
          {/* Logo/Icon */}
          <div className="relative">
            <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full" />
            <div className="relative bg-card border border-primary/30 p-6 rounded-2xl scan-animation">
              <Shield className="w-16 h-16 text-primary" />
            </div>
          </div>

          {/* Heading */}
          <div className="space-y-4">
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight">
              Facial Recognition
              <span className="block text-primary mt-2">Security System</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Advanced biometric authentication powered by facial recognition technology.
              Secure, fast, and reliable access control.
            </p>
          </div>

          {/* Features */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full mt-12">
            <div className="bg-card border border-border rounded-xl p-6 hover:border-primary/50 transition-all duration-300">
              <Scan className="w-10 h-10 text-primary mb-4" />
              <h3 className="text-lg font-semibold mb-2">Face Detection</h3>
              <p className="text-sm text-muted-foreground">
                Real-time facial recognition with advanced AI algorithms
              </p>
            </div>
            <div className="bg-card border border-border rounded-xl p-6 hover:border-primary/50 transition-all duration-300">
              <Lock className="w-10 h-10 text-primary mb-4" />
              <h3 className="text-lg font-semibold mb-2">Secure Access</h3>
              <p className="text-sm text-muted-foreground">
                Multi-factor authentication with password protection
              </p>
            </div>
            <div className="bg-card border border-border rounded-xl p-6 hover:border-primary/50 transition-all duration-300">
              <Shield className="w-10 h-10 text-primary mb-4" />
              <h3 className="text-lg font-semibold mb-2">Encrypted Data</h3>
              <p className="text-sm text-muted-foreground">
                Your biometric data is encrypted and securely stored
              </p>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 mt-12">
            <Button
              size="lg"
              onClick={() => navigate("/signup")}
              className="text-lg px-8"
            >
              Register New User
            </Button>
            <Button
              size="lg"
              variant="secondary"
              onClick={() => navigate("/login")}
              className="text-lg px-8"
            >
              Access System
            </Button>
          </div>

          {/* Footer note */}
          <p className="text-sm text-muted-foreground mt-8">
            By using this system, you agree to biometric data collection and processing
          </p>
        </div>
      </div>
    </div>
  );
};

export default Landing;
