"use client";

import { useRef, useState, useTransition } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Camera, Loader2 } from "lucide-react";
import { updateProfile } from "@/app/actions/profileActions";
import { toast } from "sonner";

const QUALIFICATIONS = [
  "High School / SSCE",
  "OND / NCE",
  "HND",
  "B.Sc / B.A / B.Eng",
  "PGD",
  "M.Sc / MBA / M.A",
  "Ph.D",
  "Professional Certification",
  "Other",
];

interface ProfileFormProps {
  name: string;
  email: string;
  phone?: string;
  city?: string;
  state?: string;
  nextOfKin?: string;
  qualification?: string;
  avatarUrl?: string;
}

export default function ProfileForm(props: ProfileFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isPending, startTransition] = useTransition();
  const [qualification, setQualification] = useState(props.qualification ?? "");
  const [preview, setPreview] = useState<string>(props.avatarUrl ?? "");

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(formRef.current!);
    formData.set("qualification", qualification);

    startTransition(async () => {
      try {
        await updateProfile(formData);
        toast.success("Profile updated successfully.");
      } catch {
        toast.error("Failed to update profile. Please try again.");
      }
    });
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-10">

      {/* Avatar */}
      <div className="flex items-center gap-5">
        <div className="relative shrink-0">
          <Avatar className="h-20 w-20 ring-2 ring-border ring-offset-2">
            <AvatarImage src={preview} alt={props.name} className="object-cover" />
            <AvatarFallback className="bg-brand text-white text-2xl font-semibold">
              {props.name?.charAt(0).toUpperCase() || "U"}
            </AvatarFallback>
          </Avatar>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="absolute -bottom-1 -right-1 rounded-full bg-brand p-1.5 text-white shadow-md hover:bg-brand/90 transition-colors"
          >
            <Camera size={12} />
          </button>
          <input
            ref={fileInputRef}
            name="avatar"
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>
        <div className="space-y-0.5">
          <p className="font-semibold text-sm">{props.name || "Your Name"}</p>
          <p className="text-xs text-muted-foreground">{props.email}</p>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-1 text-xs text-brand hover:underline underline-offset-2"
          >
            Change photo
          </button>
        </div>
      </div>

      {/* Fields grid */}
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="name">Full Name</Label>
          <Input
            id="name"
            name="name"
            defaultValue={props.name}
            placeholder="John Doe"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="email_display">Email Address</Label>
          <Input
            id="email_display"
            value={props.email}
            readOnly
            disabled
            className="opacity-50 cursor-not-allowed"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone">Phone Number</Label>
          <Input
            id="phone"
            name="phone"
            type="tel"
            defaultValue={props.phone ?? ""}
            placeholder="+234 800 000 0000"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="city">City</Label>
          <Input
            id="city"
            name="city"
            defaultValue={props.city ?? ""}
            placeholder="Lagos"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="state">State</Label>
          <Input
            id="state"
            name="state"
            defaultValue={props.state ?? ""}
            placeholder="Lagos State"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="nextOfKin">Next of Kin</Label>
          <Input
            id="nextOfKin"
            name="nextOfKin"
            defaultValue={props.nextOfKin ?? ""}
            placeholder="Full name"
          />
        </div>

        <div className="space-y-2 sm:col-span-2">
          <Label>Highest Qualification</Label>
          <Select value={qualification} onValueChange={setQualification}>
            <SelectTrigger>
              <SelectValue placeholder="Select your qualification" />
            </SelectTrigger>
            <SelectContent>
              {QUALIFICATIONS.map((q) => (
                <SelectItem key={q} value={q}>
                  {q}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex justify-end">
        <Button
          type="submit"
          disabled={isPending}
          className="min-w-32 bg-brand text-white hover:bg-brand/90"
        >
          {isPending ? (
            <span className="flex items-center gap-2">
              <Loader2 size={14} className="animate-spin" /> Saving…
            </span>
          ) : (
            "Save Changes"
          )}
        </Button>
      </div>
    </form>
  );
}
