"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { Eye, EyeOff, Github } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import {toastSuccess, toastError} from "@/app/helpers/toastHelper";


export default function SignUpForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [Name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const[error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setIsLoading(true);
  setError("");

  const { data, error } = await authClient.signUp.email({
    email,
    password,
    name: Name,
   
  });
    if (data) {
    toastSuccess("Account created successfully! Please check your email to verify your account.");
  }

  if (error) {
    toastError(error.message || "Failed to create account");
  }
  setIsLoading(false);
};
  return (
    <div className="flex min-h-screen items-center justify-center bg-background mt-10">
 
      <div className="w-full max-w-md space-y-8 rounded-2xl  bg-card p-8 shadow-xl transition-all hover:shadow-2xl">
        {/* Header */}
        <div className="space-y-2 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Create an account</h1>
          <p className="text-sm text-muted-foreground">
            Enter your details below to get started
          </p>
        </div>

        {/* Social Sign Up */}
        <Button variant="outline" className="w-full py-6 transition-all active:scale-95">
          <Github className="mr-2 h-5 w-5" />
          Continue with GitHub
        </Button>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-card px-2 text-muted-foreground">Or continue with</span>
          </div>
        </div>

        {/* Form */}
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-4">
            <div className="space-y-2">
              <Label htmlFor="first-name" >Full name</Label>
              <Input id="first-name"  placeholder="John" required value={Name} onChange={(e) => setName(e.target.value)} />
            </div>
            {/* <div className="space-y-2">
              <Label htmlFor="last-name">Last name</Label>
              <Input id="last-name" placeholder="Doe" required />
            </div> */}
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email address</Label>
            <Input id="email" type="email" placeholder="m@example.com" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                  placeholder="********"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Submit Button using your BRAND color */}
          <Button 
            type="submit" 
            disabled={isLoading}
            className="w-full bg-brand py-6 text-lg font-semibold text-white transition-all hover:bg-brand-dark active:scale-[0.98]"

          >
            {isLoading ? "Creating account..." : "Create account"}
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <a href="/sign-in" className="font-medium text-brand hover:underline">
            Log in
          </a>
        </p>
      </div>
    </div>
  );
}