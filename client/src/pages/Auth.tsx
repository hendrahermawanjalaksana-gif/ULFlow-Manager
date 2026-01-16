import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

export default function AuthPage() {
  const benefits = [
    "Manage projects with Kanban & Gantt charts",
    "Real-time team collaboration and chat",
    "Detailed reporting and analytics",
    "Enterprise-grade security"
  ];

  return (
    <div className="min-h-screen w-full flex bg-background">
      {/* Left Panel - Hero */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#0F172A] relative overflow-hidden flex-col justify-between p-12 text-white">
        {/* Abstract Background Shapes */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/20 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-indigo-500/20 rounded-full blur-[100px] translate-y-1/2 -translate-x-1/2 pointer-events-none" />

        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-8">
            <div className="h-8 w-8 rounded bg-blue-500 flex items-center justify-center font-bold">UL</div>
            <span className="text-xl font-bold tracking-tight">UL Flow</span>
          </div>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-5xl font-display font-bold leading-tight mb-6">
              Orchestrate your team's workflow with precision.
            </h1>
            <p className="text-lg text-blue-100 max-w-lg leading-relaxed">
              The all-in-one workspace for modern teams. Plan, track, and ship projects faster than ever before.
            </p>
          </motion.div>
        </div>

        <div className="relative z-10 space-y-4">
          {benefits.map((benefit, i) => (
            <motion.div 
              key={i} 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + (i * 0.1) }}
              className="flex items-center gap-3 text-blue-50"
            >
              <CheckCircle2 className="w-5 h-5 text-blue-400" />
              <span>{benefit}</span>
            </motion.div>
          ))}
        </div>

        <div className="text-sm text-blue-200/50">
          © 2024 UL Flow Inc. All rights reserved.
        </div>
      </div>

      {/* Right Panel - Auth */}
      <div className="flex-1 flex flex-col items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold text-slate-900">Welcome Back</h2>
            <p className="text-slate-500">Sign in to access your workspace</p>
          </div>

          <Card className="border-slate-200 shadow-xl shadow-slate-200/50">
            <CardContent className="pt-6 pb-6 flex flex-col gap-4">
              <Button 
                size="lg" 
                className="w-full bg-slate-900 hover:bg-slate-800 text-white shadow-lg shadow-slate-900/20 transition-all hover:scale-[1.02]"
                onClick={() => window.location.href = '/api/login'}
              >
                Sign in with Replit
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
              
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-slate-200" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white px-2 text-slate-400">Secure Access</span>
                </div>
              </div>

              <p className="text-center text-xs text-slate-400">
                By signing in, you agree to our Terms of Service and Privacy Policy.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
