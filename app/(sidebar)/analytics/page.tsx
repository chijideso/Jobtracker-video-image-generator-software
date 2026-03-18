"use client";

import { useState, useEffect, useRef } from "react";
import {
  useGenerateImageMutation,
  type ImageModel, type ImageSize,
  type ImageQuality, type ImageStyle,
} from "@/Redux/api/generateImage";
import { useStartVideoMutation } from "@/Redux/api/generateVideo";
import type { VideoModel, VideoSeconds, VideoSize } from "@/Redux/api/generateVideo";
import { Button }   from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge }    from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { toastError, toastSuccess } from "@/app/helpers/toastHelper";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  ImageIcon, Download, Loader2, Sparkles,
  RefreshCw, Wand2, Film,
} from "lucide-react";

// ── Types ─────────────────────────────────────────────────────────────────────
interface HistoryItem {
  id:             string;
  prompt:         string;
  revised_prompt?: string;
  url:            string;
  model:          string;
  size:           string;
  quality:        string;
  createdAt:      Date;
}

type JobStatus = "queued" | "in_progress" | "completed" | "failed" | null;

// ── Options ───────────────────────────────────────────────────────────────────
const SIZE_OPTIONS: { label: string; value: ImageSize; aspect: string }[] = [
  { label: "Square (1024×1024)",    value: "1024x1024", aspect: "1/1"  },
  { label: "Landscape (1792×1024)", value: "1792x1024", aspect: "16/9" },
  { label: "Portrait (1024×1792)",  value: "1024x1792", aspect: "9/16" },
];

const EXAMPLE_PROMPTS = [
  "A futuristic African city at sunset with flying cars, cinematic lighting, ultra realistic",
  "A cozy coffee shop in Lagos, warm bokeh photography, golden hour",
  "Abstract watercolor painting of ocean waves in blue and gold, fine art",
  "A majestic lion portrait in the savanna, golden hour, National Geographic style",
  "A modern minimalist office interior with plants, architectural photography",
  "A vibrant Nigerian market scene, street photography, rich colors",
];

// ── Component ─────────────────────────────────────────────────────────────────
export default function Analytics() {
  // ── Top-level mode ──────────────────────────────────────────────────────────
  const [mode, setMode] = useState<"image" | "video">("image");

  // ── Image state ─────────────────────────────────────────────────────────────
  const [generateImage, { isLoading: imgLoading, error: imgError }] = useGenerateImageMutation();

  const [prompt,  setPrompt]  = useState("");
  const [model,   setModel]   = useState<ImageModel>("openai");
  const [size,    setSize]    = useState<ImageSize>("1024x1024");
  const [quality, setQuality] = useState<ImageQuality>("standard");
  const [style,   setStyle]   = useState<ImageStyle>("vivid");

  const [result,          setResult]          = useState<{ url: string; revised_prompt?: string } | null>(null);
  const [history,         setHistory]         = useState<HistoryItem[]>([]);
  const [activeTab,       setActiveTab]       = useState("generate");
  const [selectedHistory, setSelectedHistory] = useState<HistoryItem | null>(null);

  const currentSize = SIZE_OPTIONS.find((s) => s.value === size) || SIZE_OPTIONS[0];

  // ── Video state ──────────────────────────────────────────────────────────────
  const [startVideo, { isLoading: isStarting }] = useStartVideoMutation();

  const [videoPrompt, setVideoPrompt] = useState("");
  const [videoModel,  setVideoModel]  = useState<VideoModel>("sora-2");
  const [seconds,     setSeconds]     = useState<VideoSeconds>("4");
  const [videoSize,   setVideoSize]   = useState<VideoSize>("1280x720");

  const [jobId,     setJobId]     = useState<string | null>(null);
  const [jobStatus, setJobStatus] = useState<JobStatus>(null);
  const [progress,  setProgress]  = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const isPolling  = jobStatus === "queued" || jobStatus === "in_progress";
  const vidDisabled = isStarting || isPolling;

  // ── Image toasts ────────────────────────────────────────────────────────────
  useEffect(() => {
    if (imgError) {
      toastError(
        "data" in imgError
          ? (imgError.data as any)?.error ?? "Generation failed. Check your API key and try again."
          : "Generation failed. Check your API key and try again."
      );
    }
  }, [imgError]);

  useEffect(() => {
    if (result?.revised_prompt && result.revised_prompt !== prompt) {
      toastSuccess(`DALL·E enhanced your prompt: ${result.revised_prompt}`);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result]);

  // ── Video polling ───────────────────────────────────────────────────────────
  useEffect(() => {
    if (!jobId || !isPolling) return;

    const poll = async () => {
      try {
        const res  = await fetch(`/api/generate/video?jobId=${jobId}`);
        const data = await res.json();
        if (!res.ok) { setJobStatus("failed"); toastError(data.error || "Polling failed"); return; }
        setJobStatus(data.status);
        setProgress(data.progress ?? 0);
        if (data.status === "completed") toastSuccess("Video ready!");
        else if (data.status === "failed") toastError(data.error || "Video generation failed");
      } catch {
        setJobStatus("failed");
        toastError("Network error while polling");
      }
    };

    intervalRef.current = setInterval(poll, 5000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [jobId, isPolling]);

  useEffect(() => {
    if (jobStatus === "completed" || jobStatus === "failed") {
      if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null; }
    }
  }, [jobStatus]);

  // ── Handlers ────────────────────────────────────────────────────────────────
  const handleGenerateImage = async (overridePrompt?: string) => {
    const activePrompt = overridePrompt || prompt;
    if (!activePrompt.trim()) return;
    setResult(null);
    try {
      const res = await generateImage({ prompt: activePrompt, model, size, quality, style }).unwrap();
      setResult({ url: res.url, revised_prompt: res.revised_prompt });
      setHistory((prev) => [{
        id: crypto.randomUUID(), prompt: activePrompt,
        revised_prompt: res.revised_prompt, url: res.url,
        model: res.model, size, quality, createdAt: new Date(),
      }, ...prev]);
    } catch { /* handled by toast */ }
  };

  const handleDownload = async (url: string, filename = `dalle-${Date.now()}.png`) => {
    try {
      const response = await fetch(url);
      const blob     = await response.blob();
      const objUrl   = URL.createObjectURL(blob);
      const a        = document.createElement("a");
      a.href = objUrl; a.download = filename; a.click();
      URL.revokeObjectURL(objUrl);
    } catch { window.open(url, "_blank"); }
  };

  const handleGenerateVideo = async () => {
    if (!videoPrompt.trim()) { toastError("Please enter a prompt"); return; }
    setJobId(null); setJobStatus(null); setProgress(0);
    try {
      const res = await startVideo({ prompt: videoPrompt, model: videoModel, seconds, size: videoSize }).unwrap();
      setJobId(res.jobId); setJobStatus(res.status); setProgress(res.progress ?? 0);
    } catch (err: any) {
      toastError(err?.data?.error || err?.message || "Failed to start video generation");
    }
  };

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <div className="max-w-5xl mx-auto space-y-6 p-6">

      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <Sparkles size={28} className="text-primary" />
          AI Studio
        </h1>
        <p className="text-muted-foreground mt-1">
          Generate images with DALL·E 3 or videos with Sora
        </p>
      </div>

      {/* Mode toggle */}
      <div className="inline-flex rounded-lg border p-1 gap-1 bg-muted">
        <button
          onClick={() => setMode("image")}
          className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors
            ${mode === "image" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}
        >
          <ImageIcon size={15} /> Image
        </button>
        <button
          onClick={() => setMode("video")}
          className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors
            ${mode === "video" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}
        >
          <Film size={15} /> Video
        </button>
      </div>

      {/* ══ IMAGE MODE ══════════════════════════════════════════════════════════ */}
      {mode === "image" && (
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="generate">
              <Wand2 size={15} className="mr-1.5" /> Generate
            </TabsTrigger>
            <TabsTrigger value="history">
              <ImageIcon size={15} className="mr-1.5" />
              History
              {history.length > 0 && (
                <Badge variant="secondary" className="ml-1.5 h-5 px-1.5 text-xs">
                  {history.length}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          {/* Generate tab */}
          <TabsContent value="generate" className="mt-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

              {/* Left — controls */}
              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Describe your image</CardTitle>
                    <CardDescription>
                      Be specific for better results — include style, lighting, mood
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Textarea
                      placeholder="e.g. A futuristic city at sunset, cinematic lighting, ultra realistic, 8K..."
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      rows={4}
                      className="resize-none"
                    />

                    <div>
                      <p className="text-xs text-muted-foreground mb-2">Try an example:</p>
                      <div className="flex flex-wrap gap-1.5">
                        {EXAMPLE_PROMPTS.map((p) => (
                          <button
                            key={p}
                            onClick={() => setPrompt(p)}
                            className="text-xs px-2.5 py-1 rounded-full border border-dashed
                                       text-muted-foreground hover:text-foreground
                                       hover:border-primary transition-colors text-left"
                          >
                            {p.length > 35 ? p.slice(0, 35) + "…" : p}
                          </button>
                        ))}
                      </div>
                    </div>

                    <Separator />

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label className="text-sm font-medium">Model</label>
                        <Select value={model} onValueChange={(v: ImageModel) => setModel(v)}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="openai">
                              <div className="flex items-center gap-2">
                                DALL·E 3
                                <Badge variant="outline" className="text-xs text-orange-600 border-orange-300">$0.04/img</Badge>
                              </div>
                            </SelectItem>
                            <SelectItem value="pollinations">
                              <div className="flex items-center gap-2">
                                Pollinations
                                <Badge variant="outline" className="text-xs text-green-600 border-green-300">Free</Badge>
                              </div>
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-sm font-medium">Size</label>
                        <Select value={size} onValueChange={(v: ImageSize) => setSize(v)}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            {SIZE_OPTIONS.map((s) => (
                              <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {model === "openai" && (
                        <>
                          <div className="space-y-1.5">
                            <label className="text-sm font-medium">Quality</label>
                            <Select value={quality} onValueChange={(v: ImageQuality) => setQuality(v)}>
                              <SelectTrigger><SelectValue /></SelectTrigger>
                              <SelectContent>
                                <SelectItem value="standard">Standard <span className="text-muted-foreground text-xs ml-1">$0.04</span></SelectItem>
                                <SelectItem value="hd">HD <span className="text-muted-foreground text-xs ml-1">$0.08</span></SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-sm font-medium">Style</label>
                            <Select value={style} onValueChange={(v: ImageStyle) => setStyle(v)}>
                              <SelectTrigger><SelectValue /></SelectTrigger>
                              <SelectContent>
                                <SelectItem value="vivid">Vivid — bold, dramatic</SelectItem>
                                <SelectItem value="natural">Natural — realistic</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </>
                      )}
                    </div>

                    <Button
                      onClick={() => handleGenerateImage()}
                      disabled={!prompt.trim() || imgLoading}
                      className="w-full bg-brand text-white hover:bg-branfd/90"
                      size="lg"
                      
                    >
                      {imgLoading ? (
                        <><Loader2 size={16} className="mr-2 animate-spin" />Generating…</>
                      ) : (
                        <><Sparkles size={16} className="mr-2" />Generate Image</>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              </div>

              {/* Right — result */}
              <div className="space-y-4">
                {imgLoading ? (
                  <Card>
                    <CardContent className="p-4 space-y-3">
                      <Skeleton className="w-full rounded-lg" style={{ aspectRatio: currentSize.aspect }} />
                      <div className="flex items-center gap-2">
                        <Loader2 size={14} className="animate-spin text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">DALL·E 3 is painting your image…</span>
                      </div>
                    </CardContent>
                  </Card>
                ) : result ? (
                  <Card>
                    <CardContent className="p-4 space-y-3">
                      <img
                        src={result.url}
                        alt={prompt}
                        className="w-full rounded-lg object-cover"
                        style={{ aspectRatio: currentSize.aspect }}
                      />
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="flex-1" onClick={() => handleGenerateImage()}>
                          <RefreshCw size={13} className="mr-1" /> Regenerate
                        </Button>
                        <Button size="sm" className="flex-1" onClick={() => handleDownload(result.url)}>
                          <Download size={13} className="mr-1" /> Download
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="flex items-center justify-center h-64 rounded-xl border-2 border-dashed text-muted-foreground">
                    <div className="text-center space-y-2">
                      <ImageIcon size={40} className="mx-auto opacity-20" />
                      <p className="text-sm">Your generated image will appear here</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </TabsContent>

          {/* History tab */}
          <TabsContent value="history" className="mt-4">
            {history.length === 0 ? (
              <div className="text-center py-20 text-muted-foreground">
                <ImageIcon size={48} className="mx-auto mb-3 opacity-20" />
                <p className="font-medium">No images generated yet</p>
                <p className="text-sm">Your generated images will appear here</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {history.map((item) => (
                  <Card
                    key={item.id}
                    className="overflow-hidden group cursor-pointer"
                    onClick={() => setSelectedHistory(item)}
                  >
                    <div className="relative">
                      <img src={item.url} alt={item.prompt} className="w-full aspect-square object-cover" />
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        <Button size="sm" variant="secondary"
                          onClick={(e) => { e.stopPropagation(); handleDownload(item.url); }}>
                          <Download size={13} className="mr-1" /> Save
                        </Button>
                      </div>
                    </div>
                    <CardContent className="p-2.5">
                      <p className="text-xs text-muted-foreground line-clamp-2 mb-1.5">{item.prompt}</p>
                      <div className="flex items-center justify-between">
                        <Badge variant="outline" className="text-xs">{item.model}</Badge>
                        <span className="text-xs text-muted-foreground">{item.createdAt.toLocaleTimeString()}</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      )}

      {/* ══ VIDEO MODE ══════════════════════════════════════════════════════════ */}
      {mode === "video" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Left — controls */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Film size={16} className="text-primary" /> Video Settings
              </CardTitle>
              <CardDescription>Powered by OpenAI Sora — generation takes a few minutes</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Prompt</label>
                <Textarea
                  placeholder="Describe the video you want to generate..."
                  value={videoPrompt}
                  onChange={(e) => setVideoPrompt(e.target.value)}
                  rows={5}
                  disabled={vidDisabled}
                  className="resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Model</label>
                  <Select value={videoModel} onValueChange={(v) => setVideoModel(v as VideoModel)} disabled={vidDisabled}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sora-2">Sora 2</SelectItem>
                      <SelectItem value="sora-2-pro">
                        <span className="flex items-center gap-2">
                          Sora 2 Pro <Badge variant="secondary" className="text-xs">Pro</Badge>
                        </span>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Duration</label>
                  <Select value={seconds} onValueChange={(v) => setSeconds(v as VideoSeconds)} disabled={vidDisabled}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="4">4 seconds</SelectItem>
                      <SelectItem value="8">8 seconds</SelectItem>
                      <SelectItem value="12">12 seconds</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5 col-span-2">
                  <label className="text-sm font-medium">Size</label>
                  <Select value={videoSize} onValueChange={(v) => setVideoSize(v as VideoSize)} disabled={vidDisabled}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1280x720">Landscape 1280×720</SelectItem>
                      <SelectItem value="720x1280">Portrait 720×1280</SelectItem>
                      <SelectItem value="1792x1024">Landscape HD 1792×1024</SelectItem>
                      <SelectItem value="1024x1792">Portrait HD 1024×1792</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button className="w-full bg-brand text-white hover:bg-brand/90" size="lg" onClick={handleGenerateVideo} disabled={vidDisabled}>
                {isStarting ? (
                  <><Loader2 size={16} className="mr-2 animate-spin" />Starting…</>
                ) : isPolling ? (
                  <><Loader2 size={16} className="mr-2 animate-spin" />Generating…</>
                ) : (
                  <><Film size={16} className="mr-2" />Generate Video</>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Right — output */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Output</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-center min-h-[400px]">
              {!jobStatus && (
                <div className="flex flex-col items-center gap-3 text-muted-foreground">
                  <Film size={48} className="opacity-20" />
                  <p className="text-sm">Your generated video will appear here</p>
                </div>
              )}

              {(jobStatus === "queued" || jobStatus === "in_progress") && (
                <div className="w-full space-y-6 flex flex-col items-center">
                  <Loader2 size={48} className="animate-spin text-primary" />
                  <div className="w-full space-y-2">
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span className="capitalize">{jobStatus.replace("_", " ")}</span>
                      <span>{progress}%</span>
                    </div>
                    <Progress value={progress} className="h-2" />
                  </div>
                  <p className="text-xs text-muted-foreground text-center">
                    This may take a few minutes. Polling every 5 s…
                  </p>
                </div>
              )}

              {jobStatus === "completed" && jobId && (
                <div className="w-full space-y-4">
                  <video
                    src={`/api/generate/video/download?jobId=${jobId}`}
                    controls
                    className="w-full rounded-lg"
                  />
                  <a href={`/api/generate/video/download?jobId=${jobId}`} download={`sora-${jobId}.mp4`}>
                    <Button variant="outline" className="w-full">
                      <Download size={14} className="mr-2" /> Download Video
                    </Button>
                  </a>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Image detail modal */}
      {selectedHistory && (
        <div
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedHistory(null)}
        >
          <div
            className="bg-background rounded-2xl max-w-2xl w-full p-4 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={selectedHistory.url}
              alt={selectedHistory.prompt}
              className="w-full rounded-xl object-contain max-h-[70vh]"
            />
            <p className="text-sm text-muted-foreground">{selectedHistory.prompt}</p>
            <div className="flex gap-2">
              <Button className="flex-1" onClick={() => handleDownload(selectedHistory.url)}>
                <Download size={14} className="mr-2" /> Download
              </Button>
              <Button variant="outline" onClick={() => {
                setPrompt(selectedHistory.prompt);
                setActiveTab("generate");
                setSelectedHistory(null);
              }}>
                Use this prompt
              </Button>
              <Button variant="ghost" onClick={() => setSelectedHistory(null)}>Close</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
