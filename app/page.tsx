"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowRight } from "lucide-react"; // Import the arrow icon
import JobHuntDashboard from "./landingdashboard"
import Header from "./header";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col mt-20 items-center justify-center bg-white px-4 text-center">
      <Header />
      <div className="max-w-3xl space-y-6">
        {/* The Big Heading */}
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-black leading-[1.1]">
          A better way to track your <span className="text-brand">job application.</span> 
        </h1>

        {/* The Subtext */}
        <p className="text-lg md:text-xl text-zinc-500 font-medium">
          Capture, organize, and manage your job search in one place.
        </p>

        {/* The Call to Action Area */}
        <div className="flex flex-col items-center gap-4 pt-4">
          <Link href={"/sign-up"}>
          <Button 
            className="h-12 px-8 rounded-md bg-brand text-white hover:bg-zinc-800 transition-all text-base font-medium flex items-center gap-2"
          >
            Start for free
            <ArrowRight size={18} />
          </Button>
        </Link>
          {/* Footer text below button */}
          <p className="text-sm text-zinc-400">
            Free forever. No credit card required.
          </p>
        </div>
      </div>
      <JobHuntDashboard/>
    </main>
  );
}