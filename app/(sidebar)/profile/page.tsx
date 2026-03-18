"use client";

import { useState, useEffect } from "react";
import { useGetProfileQuery, useUpdateProfileMutation } from "@/Redux/api/profileapi";
import { Button }   from "@/components/ui/button";
import { Input }    from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label }    from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge }  from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { MapPin, Mail, Pencil, X, Loader2, User } from "lucide-react";
import { toast } from "sonner";

export default function Profile() {
  // ── RTK Query hooks ──────────────────────────────────────────────────────
  const { data: profile, isLoading, isError, error } = useGetProfileQuery();
  const [updateProfile, { isLoading: isUpdating }] = useUpdateProfileMutation();

  // ── Local form state ─────────────────────────────────────────────────────
  const [editing,  setEditing]  = useState(false);
  const [name,     setName]     = useState("");
  const [bio,      setBio]      = useState("");
  const [location, setLocation] = useState("");

  // Sync form when profile loads
  useEffect(() => {
    if (profile) {
      setName(profile.name     || "");
      setBio(profile.bio       || "");
      setLocation(profile.location || "");
    }
  }, [profile]);

  const handleSave = async () => {
    try {
      await updateProfile({ name, bio, location }).unwrap();
      toast.success("Profile updated successfully.");
    } catch {
      toast.error("Failed to update profile. Please try again.");
    }
    setEditing(false);
  };

  const handleCancel = () => {
    // Reset to original values
    setName(profile?.name     || "");
    setBio(profile?.bio       || "");
    setLocation(profile?.location || "");
    setEditing(false);
  };

  const initials = profile?.name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase() || "U";

  // ── Loading skeleton ─────────────────────────────────────────────────────
  if (isLoading) return (
    <div className="max-w-2xl mx-auto space-y-6 p-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <Skeleton className="h-20 w-20 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-4 w-60" />
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </CardContent>
      </Card>
    </div>
  );

  // ── Error state ──────────────────────────────────────────────────────────
  if (isError) {
    toast.error((error as any)?.data?.error || "Failed to load profile.");
    return null;
  }

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <div className="max-w-2xl mx-auto space-y-6 p-6">

      {/* Profile card */}
      <Card>
        <CardHeader className="flex flex-row items-start justify-between">
          <div className="flex items-center gap-4">
            <Avatar className="h-20 w-20">
              <AvatarImage src={profile?.image || ""} alt={profile?.name} />
              <AvatarFallback className="text-xl font-bold bg-primary text-white">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-xl">{profile?.name}</CardTitle>
              <CardDescription className="flex items-center gap-1 mt-1">
                <Mail size={13} />
                {profile?.email}
              </CardDescription>
              {profile?.location && (
                <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                  <MapPin size={12} />
                  {profile.location}
                </p>
              )}
              {profile?.createdAt && (
                <Badge variant="outline" className="mt-2 text-xs">
                  Joined {new Date(profile.createdAt).toLocaleDateString("en-GB", {
                    month: "long", year: "numeric",
                  })}
                </Badge>
              )}
            </div>
          </div>

          {/* Edit toggle */}
          {!editing && (
            <Button size="sm" variant="outline" onClick={() => setEditing(true)}>
              <Pencil size={14} className="mr-1" />
              Edit
            </Button>
          )}
        </CardHeader>

        <CardContent>
          {/* ── Read view ───────────────────────────────────────────────── */}
          {!editing ? (
            <div className="space-y-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1 flex items-center gap-1">
                  <User size={13} /> Bio
                </p>
                <p className="text-sm leading-relaxed">
                  {profile?.bio || (
                    <span className="text-muted-foreground italic">No bio added yet.</span>
                  )}
                </p>
              </div>
            </div>

          ) : (
          // ── Edit form ────────────────────────────────────────────────────
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Lagos, Nigeria"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="bio">Bio</Label>
                <Textarea
                  id="bio"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell us a bit about yourself..."
                  rows={4}
                  className="resize-none"
                />
              </div>

              {/* Actions */}
              <div className="flex gap-2 pt-2">
                <Button
                  onClick={handleSave}
                  disabled={isUpdating}
                  className="flex-1 bg-brand hover:bg-brand/90"
                >
                  {isUpdating ? (
                    <>
                      <Loader2 size={14} className="mr-2 animate-spin" />
                      Saving…
                    </>
                  ) : "Save Changes"}
                </Button>
                <Button
                  variant="outline"
                  onClick={handleCancel}
                  disabled={isUpdating}
                >
                  <X size={14} className="mr-1" />
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
