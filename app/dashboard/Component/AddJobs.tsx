"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, ImageIcon } from "lucide-react"; // Added ImageIcon
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toastSuccess, toastError } from "@/app/helpers/toastHelper";
import { createJob } from "@/app/actions/jobActions";

export default function AddJobModal() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("Applied");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null); // State for the image
  const [preview, setPreview] = useState<string | null>(null);

  // Handle file change
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] || null;
    setFile(selectedFile);

    if (selectedFile) {
      const objectUrl = URL.createObjectURL(selectedFile);
      setPreview(objectUrl);
    } else {
      setPreview(null);
    }
  };
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    // Create FormData to handle both text and files
    const formData = new FormData();
    const currentForm = e.currentTarget;

    formData.append(
      "title",
      (currentForm.elements.namedItem("title") as HTMLInputElement).value,
    );
    formData.append(
      "company",
      (currentForm.elements.namedItem("company") as HTMLInputElement).value,
    );
    formData.append(
      "salary",
      (currentForm.elements.namedItem("salary") as HTMLInputElement).value,
    );
    formData.append("status", status);
    formData.append("description", description);

    if (file) {
      formData.append("logo", file); // Attach the logo file
    }

    // Pass the raw formData to your action
    const result = await createJob(formData);

    if (result.success) {
      toastSuccess("Job added successfully!");
      setOpen(false);
      currentForm.reset();
      setFile(null);
      setDescription("");
    } else {
      toastError(result.error || "Could not save job.");
    }
    setLoading(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-brand hover:bg-brand/90 text-white">
          <Plus className="mr-2 h-4 w-4" /> Add New Job
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Job Application</DialogTitle>
          <DialogDescription>
            Fill in the details of your new job application to track your
            progress.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          {/* Company Logo Upload */}
          <div className="space-y-2">
            <Label htmlFor="logo">Company Logo</Label>
            <div className="flex items-center gap-4">
              {preview ? (
                <div className="relative w-12 h-12 border rounded-md overflow-hidden bg-muted">
                  <img
                    src={preview}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setFile(null);
                      setPreview(null);
                    }}
                    className="absolute top-0 right-0 bg-red-500 text-white text-[10px] px-1"
                  >
                    X
                  </button>
                </div>
              ) : (
                <div className="w-12 h-12 border rounded-md flex items-center justify-center bg-muted text-muted-foreground">
                  <ImageIcon className="h-6 w-6" />
                </div>
              )}
              <Input
                id="logo"
                type="file"
                accept="image/*"
                className="cursor-pointer"
                onChange={handleFileChange}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="title">Job Title</Label>
            <Input
              id="title"
              name="title"
              placeholder="Software Engineer"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="company">Company</Label>
            <Input id="company" name="company" placeholder="Google" required />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Job Description</Label>
            <Textarea
              id="description"
              name="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Paste job requirements..."
              className="resize-none h-24"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select required value={status} onValueChange={setStatus}>
              <SelectTrigger id="status">
                <SelectValue placeholder="Select a status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Applied">Applied</SelectItem>
                <SelectItem value="Interviewing">Interviewing</SelectItem>
                <SelectItem value="Offer">Offer</SelectItem>
                <SelectItem value="Rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="salary">Salary Range</Label>
            <Input id="salary" name="salary" placeholder="$100k - $120k" />
          </div>

          <Button type="submit" className="w-full bg-brand" disabled={loading}>
            {loading ? "Saving..." : "Save Job"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
