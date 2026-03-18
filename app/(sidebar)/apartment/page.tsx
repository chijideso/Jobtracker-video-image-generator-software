"use client";

import { useState, useRef } from "react";
import {
  useCreateApartmentMutation,
  useUpdateApartmentMutation,
  useGetMyApartmentsQuery,
  useDeleteApartmentMutation,
  type Apartment,
} from "@/Redux/api/apartmentApi";
import { Button }    from "@/components/ui/button";
import { Input }     from "@/components/ui/input";
import { Textarea }  from "@/components/ui/textarea";
import { Label }     from "@/components/ui/label";
import { Badge }     from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Loader2, X, MapPin, Phone, Home, UploadCloud,
  Image as ImageIcon, Trash2, Pencil, Building2,
} from "lucide-react";

// ── Amenities ────────────────────────────────────────────────────────────────
const AMENITY_LIST = [
  "WiFi", "Parking", "Pool", "Gym", "Security",
  "Generator", "Borehole", "Air Conditioning",
  "Furnished", "Garden", "Balcony", "CCTV",
];

// ─────────────────────────────────────────────────────────────────────────────
// ApartmentForm — shared create / edit form
// ─────────────────────────────────────────────────────────────────────────────
interface FormProps {
  existing?:  Apartment;
  onSuccess:  () => void;
  onCancel:   () => void;
}

function ApartmentForm({ existing, onSuccess, onCancel }: FormProps) {
  const [create, { isLoading: isCreating }] = useCreateApartmentMutation();
  const [update, { isLoading: isUpdating }] = useUpdateApartmentMutation();
  const isLoading = isCreating || isUpdating;

  const [title,       setTitle]       = useState(existing?.title       ?? "");
  const [description, setDescription] = useState(existing?.description ?? "");
  const [price,       setPrice]       = useState(existing?.price.toString() ?? "");
  const [priceType,   setPriceType]   = useState<Apartment["priceType"]>(existing?.priceType ?? "monthly");
  const [type,        setType]        = useState<Apartment["type"]>(existing?.type ?? "apartment");
  const [bedrooms,    setBedrooms]    = useState(existing?.bedrooms.toString() ?? "1");
  const [bathrooms,   setBathrooms]   = useState(existing?.bathrooms.toString() ?? "1");
  const [amenities,   setAmenities]   = useState<string[]>(existing?.amenities ?? []);
  const [isAvailable, setIsAvailable] = useState(existing?.isAvailable ?? true);

  const [address, setAddress] = useState(existing?.location.address ?? "");
  const [city,    setCity]    = useState(existing?.location.city    ?? "");
  const [state,   setState]   = useState(existing?.location.state   ?? "");
  const [country, setCountry] = useState(existing?.location.country ?? "Nigeria");

  const [contactName,     setContactName]     = useState(existing?.contact.name     ?? "");
  const [contactPhone,    setContactPhone]    = useState(existing?.contact.phone    ?? "");
  const [contactEmail,    setContactEmail]    = useState(existing?.contact.email    ?? "");
  const [contactWhatsapp, setContactWhatsapp] = useState(existing?.contact.whatsapp ?? "");

  const [images,        setImages]        = useState<string[]>(existing?.images ?? []);
  const [uploadingCount, setUploadingCount] = useState(0);
  const [error,         setError]          = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const toggleAmenity = (a: string) =>
    setAmenities((prev) => prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]);

  const handleImageFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const newFiles = Array.from(files);
    setUploadingCount((n) => n + newFiles.length);
    await Promise.all(
      newFiles.map(async (file) => {
        const fd = new FormData();
        fd.append("image", file);
        const res = await fetch("/api/apartments/upload", { method: "POST", body: fd });
        const data = await res.json();
        if (data.url) setImages((prev) => [...prev, data.url]);
        setUploadingCount((n) => n - 1);
      })
    );
  };

  const handleSubmit = async () => {
    setError("");
    if (uploadingCount > 0) {
      setError("Please wait for images to finish uploading.");
      return;
    }
    if (!title || !description || !price || !address || !city || !state) {
      setError("Please fill in all required fields.");
      return;
    }
    if (!contactName || !contactPhone || !contactEmail) {
      setError("Please fill in all contact details.");
      return;
    }

    const payload = {
      title, description,
      price: Number(price), priceType, type,
      bedrooms: Number(bedrooms), bathrooms: Number(bathrooms),
      amenities, isAvailable, images,
      location: { address, city, state, country },
      contact:  { name: contactName, phone: contactPhone, email: contactEmail,
                  whatsapp: contactWhatsapp || undefined },
    };

    try {
      if (existing) {
        await update({ id: existing.id, ...payload }).unwrap();
      } else {
        await create(payload).unwrap();
      }
      onSuccess();
    } catch (e: any) {
      setError(e?.data?.error || "Something went wrong. Try again.");
    }
  };

  return (
    <div className="space-y-6 py-2">
      {error && (
        <div className="rounded-md bg-destructive/10 border border-destructive/30 text-destructive px-4 py-2 text-sm">
          {error}
        </div>
      )}

      {/* Basic Info */}
      <section className="space-y-3">
        <h3 className="font-semibold flex items-center gap-2 text-sm">
          <Home size={15} /> Basic Information
        </h3>
        <div className="space-y-1.5">
          <Label>Title *</Label>
          <Input placeholder="e.g. Luxury 3-bedroom flat in Lekki Phase 1"
            value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>Description *</Label>
          <Textarea placeholder="Describe the property — features, neighbourhood, rules..."
            value={description} onChange={(e) => setDescription(e.target.value)}
            rows={3} className="resize-none" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label>Price (₦) *</Label>
            <Input type="number" placeholder="e.g. 500000"
              value={price} onChange={(e) => setPrice(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Per</Label>
            <Select value={priceType} onValueChange={(v: any) => setPriceType(v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="monthly">Monthly</SelectItem>
                <SelectItem value="yearly">Yearly</SelectItem>
                <SelectItem value="nightly">Nightly</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <Label>Type</Label>
            <Select value={type} onValueChange={(v: any) => setType(v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {["apartment","house","studio","duplex","room"].map((t) => (
                  <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Bedrooms</Label>
            <Input type="number" min={0} value={bedrooms}
              onChange={(e) => setBedrooms(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Bathrooms</Label>
            <Input type="number" min={0} value={bathrooms}
              onChange={(e) => setBathrooms(e.target.value)} />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label>Status</Label>
          <Select value={isAvailable ? "available" : "rented"}
            onValueChange={(v) => setIsAvailable(v === "available")}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="available">Available</SelectItem>
              <SelectItem value="rented">Rented / Not Available</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </section>

      <Separator />

      {/* Location */}
      <section className="space-y-3">
        <h3 className="font-semibold flex items-center gap-2 text-sm">
          <MapPin size={15} /> Location
        </h3>
        <div className="space-y-1.5">
          <Label>Street Address *</Label>
          <Input placeholder="e.g. 12 Admiralty Way"
            value={address} onChange={(e) => setAddress(e.target.value)} />
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <Label>City *</Label>
            <Input placeholder="Lagos" value={city}
              onChange={(e) => setCity(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>State *</Label>
            <Input placeholder="Lagos State" value={state}
              onChange={(e) => setState(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Country</Label>
            <Input placeholder="Nigeria" value={country}
              onChange={(e) => setCountry(e.target.value)} />
          </div>
        </div>
      </section>

      <Separator />

      {/* Amenities */}
      <section className="space-y-3">
        <h3 className="font-semibold text-sm">Amenities</h3>
        <div className="flex flex-wrap gap-2">
          {AMENITY_LIST.map((a) => (
            <button key={a} type="button" onClick={() => toggleAmenity(a)}
              className={`px-3 py-1  rounded-full text-xs border transition-colors ${
                amenities.includes(a)
                  ? "bg-brand text-white border-primary"
                  : "border-muted-foreground/30 text-muted-foreground hover:border-primary"
              }`}>
              {a}
            </button>
          ))}
        </div>
      </section>

      <Separator />

      {/* Images */}
      <section className="space-y-3">
        <h3 className="font-semibold flex items-center gap-2 text-sm">
          <ImageIcon size={15} /> Images
        </h3>

        {/* Drop zone / file picker */}
        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); handleImageFiles(e.dataTransfer.files); }}
          className="border-2 border-dashed border-muted-foreground/30 rounded-lg p-6
                     flex flex-col items-center gap-2 cursor-pointer
                     hover:border-primary/50 transition-colors"
        >
          {uploadingCount > 0 ? (
            <>
              <Loader2 size={22} className="animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">
                Uploading {uploadingCount} image{uploadingCount > 1 ? "s" : ""}…
              </p>
            </>
          ) : (
            <>
              <UploadCloud size={22} className="text-muted-foreground" />
              <p className="text-sm text-muted-foreground text-center">
                Click or drag &amp; drop images here
              </p>
            </>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => handleImageFiles(e.target.files)}
          />
        </div>

        {/* Preview grid */}
        {images.length > 0 && (
          <div className="grid grid-cols-3 gap-2">
            {images.map((url, i) => (
              <div key={i} className="relative group rounded-md overflow-hidden h-20 bg-muted">
                <img src={url} alt="" className="w-full h-full object-cover" />
                <button type="button"
                  onClick={() => setImages((prev) => prev.filter((_, idx) => idx !== i))}
                  className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-0.5
                             opacity-0 group-hover:opacity-100 transition-opacity">
                  <X size={12} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <Separator />

      {/* Contact */}
      <section className="space-y-3">
        <h3 className="font-semibold flex items-center gap-2 text-sm">
          <Phone size={15} /> Contact Details
        </h3>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label>Contact Name * </Label>
            <Input placeholder="John Doe" value={contactName}
              onChange={(e) => setContactName(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Phone *</Label>
            <Input placeholder="+234 800 000 0000" value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Email *</Label>
            <Input type="email" placeholder="landlord@email.com" value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>WhatsApp</Label>
            <Input placeholder="+234 800 000 0000" value={contactWhatsapp}
              onChange={(e) => setContactWhatsapp(e.target.value)} />
          </div>
        </div>
      </section>

      <div className="flex gap-3 pt-2">
        <Button onClick={handleSubmit} disabled={isLoading || uploadingCount > 0} className="flex-1 bg-brand hover:bg-brand/90">
          {isLoading
            ? <><Loader2 size={15} className="mr-2 animate-spin" /> Saving…</>
            : uploadingCount > 0
            ? <><Loader2 size={15} className="mr-2 animate-spin" /> Uploading…</>
            : existing ? "Update Listing" : "Post Listing"}
        </Button>
        <Button variant="outline" onClick={onCancel} disabled={isLoading}>
          Cancel
        </Button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MyListings — card grid of the landlord's own apartments
// ────────────────────────────────────────────────────────────────────────
interface MyListingsProps {
  onEdit: (apt: Apartment) => void;
}

function MyListings({ onEdit }: MyListingsProps) {
  const { data: apartments, isLoading, isError, refetch } = useGetMyApartmentsQuery();
  const [deleteApartment, { isLoading: isDeleting }] = useDeleteApartmentMutation();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="animate-spin text-muted-foreground" size={28} />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="py-10 text-center text-muted-foreground text-sm space-y-2">
        <p>Failed to load listings.</p>
        <Button variant="outline" size="sm" onClick={() => refetch()}>Retry</Button>
      </div>
    );
  }

  if (!apartments || apartments.length === 0) {
    return (
      <div className="py-16 flex flex-col items-center gap-3 text-muted-foreground">
        <Building2 size={40} className="opacity-30" />
        <p className="text-sm">You have no listings yet.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {apartments.map((apt) => (
        <div key={apt.id}
          className="border rounded-xl overflow-hidden bg-card shadow-sm flex flex-col">
          {/* Image */}
          <div className="h-36 bg-muted relative">
            {apt.images[0] ? (
              <img src={apt.images[0]} alt={apt.title}
                className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                <Building2 size={32} className="opacity-30" />
              </div>
            )}
            <Badge
              className="absolute top-2 left-2 text-[10px]"
              variant={apt.isAvailable ? "default" : "secondary"}>
              {apt.isAvailable ? "Available" : "Rented"}
            </Badge>
          </div>

          {/* Info */}
          <div className="p-3 flex flex-col gap-1 flex-1">
            <p className="font-semibold text-sm leading-tight line-clamp-1">{apt.title}</p>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <MapPin size={11} />
              {apt.location.city}, {apt.location.state}
            </p>
            <p className="text-sm font-medium text-primary mt-1">
              ₦{apt.price.toLocaleString()}
              <span className="text-xs text-muted-foreground font-normal"> / {apt.priceType}</span>
            </p>
            <p className="text-xs text-muted-foreground capitalize">
              {apt.type} · {apt.bedrooms} bed · {apt.bathrooms} bath
            </p>
          </div>

          {/* Actions */}
          <div className="px-3 pb-3 flex gap-2">
            <Button size="sm" variant="outline" className="flex-1 gap-1"
              onClick={() => onEdit(apt)}>
              <Pencil size={13} /> Edit
            </Button>
            <Button size="sm" variant="destructive" className="gap-1"
              disabled={isDeleting}
              onClick={async () => {
                if (confirm("Delete this listing?")) {
                  await deleteApartment(apt.id);
                }
              }}>
              <Trash2 size={13} />
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Page — tabbed layout
// ─────────────────────────────────────────────────────────────────────────────
type Tab = "create" | "listings";

export default function ApartmentPage() {
  const [tab,      setTab]      = useState<Tab>("create");
  const [editing,  setEditing]  = useState<Apartment | undefined>();

  const handleEdit = (apt: Apartment) => {
    setEditing(apt);
    setTab("create");
  };

  const handleSuccess = () => {
    setEditing(undefined);
    setTab("listings");
  };

  const handleCancel = () => {
    setEditing(undefined);
    if (tab === "create" && editing) setTab("listings");
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Building2 size={22} /> Apartment Listings
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Post and manage your rental properties.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b">
        {(["create", "listings"] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => { setTab(t); if (t === "create") setEditing(undefined); }}
            className={`px-4 py-2  text-sm font-medium border-b-2 transition-colors -mb-px ${
              tab === t
                ? "border-brand  text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {t === "create"
              ? editing ? "Edit Listing" : "Post Listing"
              : "My Listings"}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {tab === "create" ? (
        <ApartmentForm
          key={editing?.id ?? "new"}
          existing={editing}
          onSuccess={handleSuccess}
          onCancel={handleCancel}
        />
      ) : (
        <MyListings onEdit={handleEdit} />
      )}
    </div>
  );
}
