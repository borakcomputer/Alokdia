import { useState, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  User,
  Phone,
  Mail,
  Calendar,
  Upload,
  CheckCircle2,
  Sparkles,
  MessageCircle,
  Briefcase,
  MapPin,
  Loader2,
  X,
  School,
} from "lucide-react";
import { submitAlumniRegistration } from "@/lib/alumni-api";
import { fileToDataUrl } from "@/lib/admin-store";

// Batch years from 1995 (founding year) to current
const CURRENT_YEAR = new Date().getFullYear();
const BATCH_YEARS = Array.from({ length: CURRENT_YEAR - 1995 + 2 }, (_, i) => String(CURRENT_YEAR + 1 - i));

const COMMON_SECTIONS = [
  "বিজ্ঞান (Science)",
  "মানবিক (Humanities)",
  "ব্যবসায় শিক্ষা (Commerce)",
  "শাখা ক (Section A)",
  "শাখা খ (Section B)",
  "সাধারণ (General)",
];

export function AlumniRegistrationModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [sameAsPhone, setSameAsPhone] = useState(true);
  const [whatsapp, setWhatsapp] = useState("");
  const [email, setEmail] = useState("");
  const [batch, setBatch] = useState(String(CURRENT_YEAR - 4)); // default recent batch
  const [section, setSection] = useState("বিজ্ঞান (Science)");
  const [profession, setProfession] = useState("");
  const [address, setAddress] = useState("");
  const [photo, setPhoto] = useState<string>("");
  const [photoPreview, setPhotoPreview] = useState<string>("");

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      // Compress to max 800px width/height and quality 0.8 to keep size under 300KB
      const dataUrl = await fileToDataUrl(file, 800, 0.8);
      setPhoto(dataUrl);
      setPhotoPreview(dataUrl);
    } catch (err: any) {
      setError(err?.message || "ছবি আপলোড করতে ব্যর্থ হয়েছে।");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("অনুগ্রহ করে আপনার পুরো নাম লিখুন।");
      return;
    }
    if (!phone.trim()) {
      setError("অনুগ্রহ করে আপনার মোবাইল নম্বর লিখুন।");
      return;
    }
    if (!batch.trim()) {
      setError("অনুগ্রহ করে আপনার ব্যাচ বা পাসের সন নির্বাচন করুন।");
      return;
    }

    setLoading(true);
    try {
      await submitAlumniRegistration({
        name: name.trim(),
        phone: phone.trim(),
        whatsapp: sameAsPhone ? phone.trim() : (whatsapp.trim() || phone.trim()),
        email: email.trim(),
        batch: batch.trim(),
        section: section.trim(),
        profession: profession.trim(),
        address: address.trim(),
        ...(photo ? { photo } : {}),
      });

      setSuccess(true);
    } catch (err: any) {
      setError(err.message || "নিবন্ধন ব্যর্থ হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।");
    } finally {
      setLoading(false);
    }
  };

  const handleResetAndClose = () => {
    setName("");
    setPhone("");
    setWhatsapp("");
    setEmail("");
    setProfession("");
    setAddress("");
    setPhoto("");
    setPhotoPreview("");
    setError("");
    setSuccess(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={(val) => {
      if (!val) handleResetAndClose();
      else onOpenChange(val);
    }}>
      <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto rounded-2xl p-6 sm:p-8">
        <DialogHeader className="text-left">
          <div className="flex items-center gap-2 text-primary">
            <School className="h-6 w-6 text-primary" />
            <span className="text-xs font-semibold uppercase tracking-wider text-secondary">
              আলোকদিয়া উচ্চ বিদ্যালয়
            </span>
          </div>
          <DialogTitle className="text-2xl font-bold sm:text-3xl text-foreground">
            প্রাক্তন শিক্ষার্থী নিবন্ধন ফরম
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            সকল প্রাক্তন শিক্ষার্থীদের একত্রিত করতে এবং স্কুলের সাথে যুক্ত থাকতে আপনার সঠিক তথ্য প্রদান করুন।
          </DialogDescription>
        </DialogHeader>

        {success ? (
          <div className="my-6 rounded-2xl border border-primary/20 bg-primary/5 p-8 text-center animate-in fade-in zoom-in-95 duration-300">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/20 text-primary">
              <CheckCircle2 className="h-10 w-10 text-primary" />
            </div>
            <h3 className="mt-4 text-2xl font-bold text-foreground">নিবন্ধন সফল হয়েছে!</h3>
            <p className="mt-2 text-sm text-muted-foreground max-w-md mx-auto">
              ধন্যবাদ <strong>{name}</strong>! আপনার প্রাক্তন শিক্ষার্থী তথ্য আমাদের ডাটাবেসে সফলভাবে যুক্ত হয়েছে।
              এডমিন প্যানেলে আপনার ব্যাচ অনুযায়ী তথ্যটি সংরক্ষিত থাকবে।
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Button onClick={handleResetAndClose} className="rounded-xl px-6">
                সম্পন্ন করুন
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-5">
            {error && (
              <div className="rounded-xl border border-destructive/20 bg-destructive/10 p-3.5 text-sm font-medium text-destructive">
                {error}
              </div>
            )}

            {/* Photo Upload Section */}
            <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-muted/40 p-4 sm:flex-row sm:gap-6 sm:p-5">
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-full border-2 border-primary/30 bg-card shadow-sm">
                {photoPreview ? (
                  <img src={photoPreview} alt="Preview" className="h-full w-full object-cover" />
                ) : (
                  <div className="grid h-full w-full place-items-center text-muted-foreground">
                    <User className="h-10 w-10" />
                  </div>
                )}
                {photoPreview && (
                  <button
                    type="button"
                    onClick={() => {
                      setPhoto("");
                      setPhotoPreview("");
                      if (fileInputRef.current) fileInputRef.current.value = "";
                    }}
                    className="absolute inset-0 bg-black/40 text-white opacity-0 hover:opacity-100 flex items-center justify-center transition-opacity"
                    title="ছবি পরিবর্তন"
                  >
                    <X className="h-6 w-6" />
                  </button>
                )}
              </div>
              <div className="text-center sm:text-left">
                <Label className="text-sm font-semibold">আপনার একটি ছবি যুক্ত করুন (ঐচ্ছিক)</Label>
                <p className="mt-1 text-xs text-muted-foreground">
                  পাসপোর্ট সাইজ বা স্পষ্ট প্রোফাইল ছবি (JPG, PNG - সর্বোচ্চ ৫MB)
                </p>
                <div className="mt-2.5">
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/*"
                    onChange={handlePhotoSelect}
                    className="hidden"
                    id="alumni-photo-upload"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="gap-2 rounded-xl border-primary/30 text-primary hover:bg-primary/10"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="h-4 w-4" /> ছবি বেছে নিন
                  </Button>
                </div>
              </div>
            </div>

            {/* Name */}
            <div>
              <Label htmlFor="alumni-name" className="text-sm font-semibold">
                পুরো নাম <span className="text-destructive">*</span>
              </Label>
              <div className="relative mt-1.5">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="alumni-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="আপনার পূর্ণ নাম লিখুন (যেমন: মো: রফিকুল ইসলাম)"
                  className="pl-10 rounded-xl"
                  required
                />
              </div>
            </div>

            {/* Batch & Section in 2 columns */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="alumni-batch" className="text-sm font-semibold">
                  এসএসসি ব্যাচ / পাসের সন <span className="text-destructive">*</span>
                </Label>
                <div className="relative mt-1.5">
                  <Calendar className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <select
                    id="alumni-batch"
                    value={batch}
                    onChange={(e) => setBatch(e.target.value)}
                    className="h-10 w-full rounded-xl border border-input bg-background pl-10 pr-3 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                  >
                    {BATCH_YEARS.map((y) => (
                      <option key={y} value={y}>
                        ব্যাচ {y}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <Label htmlFor="alumni-section" className="text-sm font-semibold">
                  শাখা / বিভাগ (Section/Group)
                </Label>
                <div className="relative mt-1.5">
                  <select
                    id="alumni-section"
                    value={section}
                    onChange={(e) => setSection(e.target.value)}
                    className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                  >
                    {COMMON_SECTIONS.map((sec) => (
                      <option key={sec} value={sec}>
                        {sec}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Phone & WhatsApp */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="alumni-phone" className="text-sm font-semibold">
                  মোবাইল নম্বর <span className="text-destructive">*</span>
                </Label>
                <div className="relative mt-1.5">
                  <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="alumni-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="০১XXXXXXXXX"
                    className="pl-10 rounded-xl"
                    required
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="alumni-whatsapp" className="text-sm font-semibold">
                    হোয়াটসঅ্যাপ নম্বর
                  </Label>
                  <label className="flex items-center gap-1.5 text-xs text-muted-foreground cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sameAsPhone}
                      onChange={(e) => setSameAsPhone(e.target.checked)}
                      className="rounded border-border text-primary focus:ring-primary"
                    />
                    ফোনের মতোই
                  </label>
                </div>
                <div className="relative mt-1.5">
                  <MessageCircle className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-green-600" />
                  <Input
                    id="alumni-whatsapp"
                    type="tel"
                    disabled={sameAsPhone}
                    value={sameAsPhone ? phone : whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="হোয়াটসঅ্যাপ নম্বর"
                    className="pl-10 rounded-xl disabled:opacity-75"
                  />
                </div>
              </div>
            </div>

            {/* Email */}
            <div>
              <Label htmlFor="alumni-email" className="text-sm font-semibold">
                ইমেইল ঠিকানা (ঐচ্ছিক)
              </Label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="alumni-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="pl-10 rounded-xl"
                />
              </div>
            </div>

            {/* Profession & Location in 2 columns */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="alumni-profession" className="text-sm font-semibold">
                  বর্তমান পেশা / অধ্যয়নরত প্রতিষ্ঠান
                </Label>
                <div className="relative mt-1.5">
                  <Briefcase className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="alumni-profession"
                    value={profession}
                    onChange={(e) => setProfession(e.target.value)}
                    placeholder="যেমন: শিক্ষার্থী (বুয়েট) / সফটওয়্যার ইঞ্জিনিয়ার"
                    className="pl-10 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="alumni-address" className="text-sm font-semibold">
                  বর্তমান ঠিকানা / শহর
                </Label>
                <div className="relative mt-1.5">
                  <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="alumni-address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="যেমন: ঢাকা / টাঙ্গাইল"
                    className="pl-10 rounded-xl"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                disabled={loading}
                className="w-full gap-2 rounded-xl py-6 text-base font-bold shadow-md hover:shadow-lg transition-all"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" /> তথ্য জমা হচ্ছে...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-5 w-5" /> নিবন্ধন সম্পন্ন করুন
                  </>
                )}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
