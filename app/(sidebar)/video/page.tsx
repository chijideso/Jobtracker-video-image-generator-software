"use client";

import { useState, useEffect, useRef } from "react";
import { Film, Loader2, Download, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { toastError, toastSuccess } from "@/app/helpers/toastHelper";
import { useStartVideoMutation } from "@/Redux/api/generateVideo";
import type { VideoModel, VideoSeconds, VideoSize } from "@/Redux/api/generateVideo";

type JobStatus = "queued" | "in_progress" | "completed" | "failed" | null;

export default function VideoPage() {
  const [prompt, setPrompt] = useState("");
  const [model, setModel] = useState<VideoModel>("sora-2");
  const [seconds, setSeconds] = useState<VideoSeconds>("4");
  const [size, setSize] = useState<VideoSize>("1280x720");

  const [jobId, setJobId] = useState<string | null>(null);
  const [jobStatus, setJobStatus] = useState<JobStatus>(null);
  const [progress, setProgress] = useState(0);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [startVideo, { isLoading: isStarting }] = useStartVideoMutation();

  const isPolling = jobStatus === "queued" || jobStatus === "in_progress";
  const isDisabled = isStarting || isPolling;

  // Polling effect
  useEffect(() => {
    if (!jobId || !isPolling) return;

    const poll = async () => {
      try {
        const res = await fetch(`/api/generate/video?jobId=${jobId}`);
        const data = await res.json();

        if (!res.ok) {
          setJobStatus("failed");
          toastError(data.error || "Polling failed");
          return;
        }

        setJobStatus(data.status);
        setProgress(data.progress ?? 0);

        if (data.status === "completed") {
          toastSuccess("Video ready!");
        } else if (data.status === "failed") {
          toastError(data.error || "Video generation failed");
        }
      } catch {
        setJobStatus("failed");
        toastError("Network error while polling");
      }
    };

    intervalRef.current = setInterval(poll, 5000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [jobId, isPolling]);

  // Stop interval when status resolves
  useEffect(() => {
    if (jobStatus === "completed" || jobStatus === "failed") {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }
  }, [jobStatus]);

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toastError("Please enter a prompt");
      return;
    }

    setJobId(null);
    setJobStatus(null);
    setProgress(0);

    try {
      const result = await startVideo({ prompt, model, seconds, size }).unwrap();
      setJobId(result.jobId);
      setJobStatus(result.status);
      setProgress(result.progress ?? 0);
    } catch (err: any) {
      toastError(err?.data?.error || err?.message || "Failed to start video generation");
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Film className="h-7 w-7 text-primary" />
        <h1 className="text-2xl font-bold">AI Video Generator</h1>
      </div>

      <Separator />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Controls */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Sparkles className="h-5 w-5 text-primary" />
              Video Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {/* Prompt */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Prompt</label>
              <Textarea
                placeholder="Describe the video you want to generate..."
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                rows={5}
                disabled={isDisabled}
                className="resize-none"
              />
            </div>

            {/* Model */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Model</label>
              <Select
                value={model}
                onValueChange={(v) => setModel(v as VideoModel)}
                disabled={isDisabled}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select model" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sora-2">sora-2</SelectItem>
                  <SelectItem value="sora-2-pro">
                    <span className="flex items-center gap-2">
                      sora-2-pro
                      <Badge variant="secondary" className="text-xs">Pro</Badge>
                    </span>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Duration */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Duration</label>
              <Select
                value={seconds}
                onValueChange={(v) => setSeconds(v as VideoSeconds)}
                disabled={isDisabled}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select duration" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="4">4s</SelectItem>
                  <SelectItem value="8">8s</SelectItem>
                  <SelectItem value="12">12s</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Size */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Size</label>
              <Select
                value={size}
                onValueChange={(v) => setSize(v as VideoSize)}
                disabled={isDisabled}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select size" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="720x1280">Portrait 720×1280</SelectItem>
                  <SelectItem value="1280x720">Landscape 1280×720</SelectItem>
                  <SelectItem value="1024x1792">Portrait HD 1024×1792</SelectItem>
                  <SelectItem value="1792x1024">Landscape HD 1792×1024</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Generate Button */}
            <Button
              className="w-full"
              onClick={handleGenerate}
              disabled={isDisabled}
            >
              {isStarting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Starting...
                </>
              ) : isPolling ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Film className="mr-2 h-4 w-4" />
                  Generate Video
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Right: Output */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Output</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-center min-h-[400px]">
            {/* Default empty state */}
            {!jobStatus && (
              <div className="flex flex-col items-center gap-3 text-muted-foreground">
                <Film className="h-16 w-16 opacity-30" />
                <p className="text-sm">Your generated video will appear here</p>
              </div>
            )}

            {/* Loading / progress state */}
            {(jobStatus === "queued" || jobStatus === "in_progress") && (
              <div className="w-full space-y-6 flex flex-col items-center">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <div className="w-full space-y-2">
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span className="capitalize">{jobStatus.replace("_", " ")}</span>
                    <span>{progress}%</span>
                  </div>
                  <Progress value={progress} className="h-2" />
                </div>
                <p className="text-sm text-muted-foreground text-center">
                  This may take a few minutes. Polling every 5 seconds...
                </p>
              </div>
            )}

            {/* Completed state */}
            {jobStatus === "completed" && jobId && (
              <div className="w-full space-y-4">
                <video
                  src={`/api/generate/video/download?jobId=${jobId}`}
                  controls
                  className="w-full rounded-lg"
                />
                <a
                  href={`/api/generate/video/download?jobId=${jobId}`}
                  download={`sora-${jobId}.mp4`}
                  className="block"
                >
                  <Button variant="outline" className="w-full">
                    <Download className="mr-2 h-4 w-4" />
                    Download Video
                  </Button>
                </a>
              </div>
            )}

            {/* Failed state — error shown via toast, nothing rendered here */}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
