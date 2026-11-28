import { useEffect, useState, useMemo } from "react";
import {
  GraduationCap,
  Search,
  Phone,
  Mail,
  MessageCircle,
  Trash2,
  Calendar,
  Users,
  Download,
  Copy,
  Check,
  RefreshCw,
  ExternalLink,
  MapPin,
  Briefcase,
  Layers,
  ChevronDown,
  ChevronRight,
  Filter,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  fetchAlumniRegistrations,
  deleteAlumniRegistration,
  type AlumniRegistrationItem,
} from "@/lib/alumni-api";

export function AdminAlumniRegistrations() {
  const [items, setItems] = useState<AlumniRegistrationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedBatch, setSelectedBatch] = useState<string>("all");
  const [selectedSection, setSelectedSection] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"grouped" | "grid">("grouped");

  const [deleteTarget, setDeleteTarget] = useState<AlumniRegistrationItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [copiedNumbers, setCopiedNumbers] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchAlumniRegistrations();
      setItems(data);
    } catch (err: any) {
      setError(err?.message || "প্রাক্তন শিক্ষার্থীদের তথ্য লোড করতে ব্যর্থ হয়েছে।");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  // Compute all available unique batches & sections
  const { allBatches, allSections } = useMemo(() => {
    const batches = Array.from(new Set(items.map((i) => i.batch).filter(Boolean))).sort(
      (a, b) => b.localeCompare(a, undefined, { numeric: true }),
    );
    const sections = Array.from(new Set(items.map((i) => i.section).filter(Boolean))).sort();
    return { allBatches: batches, allSections: sections };
  }, [items]);

  // Filtered items
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (selectedBatch !== "all" && item.batch !== selectedBatch) return false;
      if (selectedSection !== "all" && item.section !== selectedSection) return false;
      if (search.trim()) {
        const query = search.toLowerCase();
        const matchName = item.name.toLowerCase().includes(query);
        const matchPhone = item.phone.toLowerCase().includes(query);
        const matchWhatsapp = item.whatsapp.toLowerCase().includes(query);
        const matchEmail = item.email.toLowerCase().includes(query);
        const matchBatch = item.batch.toLowerCase().includes(query);
        const matchSection = item.section.toLowerCase().includes(query);
        const matchProfession = item.profession.toLowerCase().includes(query);
        return (
          matchName ||
          matchPhone ||
          matchWhatsapp ||
          matchEmail ||
          matchBatch ||
          matchSection ||
          matchProfession
        );
      }
      return true;
    });
  }, [items, selectedBatch, selectedSection, search]);

  // Group filtered items by batch
  const groupedByBatch = useMemo(() => {
    const map = new Map<string, AlumniRegistrationItem[]>();
    for (const item of filteredItems) {
      const b = item.batch || "অজানা ব্যাচ";
      const existing = map.get(b) ?? [];
      existing.push(item);
      map.set(b, existing);
    }
    // Sort batches in descending order
    return Array.from(map.entries()).sort(([a], [b]) =>
      b.localeCompare(a, undefined, { numeric: true }),
    );
  }, [filteredItems]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteAlumniRegistration(deleteTarget.id);
      setItems((prev) => prev.filter((i) => i.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err: any) {
      alert(err?.message || "মুছে ফেলা যায়নি।");
    } finally {
      setDeleting(false);
    }
  };

  const handleCopyPhones = () => {
    const phones = filteredItems
      .map((i) => i.phone)
      .filter(Boolean)
      .join(", ");
    if (!phones) return;
    void navigator.clipboard.writeText(phones);
    setCopiedNumbers(true);
    setTimeout(() => setCopiedNumbers(false), 2000);
  };

  const handleExportCSV = () => {
    if (!filteredItems.length) return;
    const headers = ["Name", "Batch", "Section", "Phone", "WhatsApp", "Email", "Profession", "Address", "Date"];
    const rows = filteredItems.map((i) => [
      `"${(i.name || "").replace(/"/g, '""')}"`,
      `"${i.batch || ""}"`,
      `"${(i.section || "").replace(/"/g, '""')}"`,
      `"${i.phone || ""}"`,
      `"${i.whatsapp || ""}"`,
      `"${i.email || ""}"`,
      `"${(i.profession || "").replace(/"/g, '""')}"`,
      `"${(i.address || "").replace(/"/g, '""')}"`,
      `"${new Date(i.createdAt).toLocaleDateString()}"`,
    ]);
    const csvContent = "\uFEFF" + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `Alokdia_Alumni_${selectedBatch !== "all" ? `Batch_${selectedBatch}` : "All"}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header and Quick Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-5">
        <div>
          <div className="flex items-center gap-2">
            <GraduationCap className="h-6 w-6 text-primary" />
            <h2 className="text-xl sm:text-2xl font-bold text-foreground">
              প্রাক্তন শিক্ষার্থী নিবন্ধন তালিকা
            </h2>
            <Badge variant="secondary" className="font-bold text-primary bg-primary/10">
              মোট: {items.length} জন
            </Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            ওয়েবসাইট ফর্ম থেকে জমা হওয়া সকল প্রাক্তন শিক্ষার্থীর তথ্য ব্যাচ ও শাখা অনুযায়ী সংরক্ষিত।
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            onClick={loadData}
            disabled={loading}
            className="gap-1.5 rounded-xl text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> রিফ্রেশ
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleCopyPhones}
            disabled={!filteredItems.length}
            className="gap-1.5 rounded-xl text-xs"
          >
            {copiedNumbers ? <Check className="h-3.5 w-3.5 text-green-600" /> : <Copy className="h-3.5 w-3.5" />}
            {copiedNumbers ? "কপি হয়েছে!" : "নম্বর কপি"}
          </Button>

          <Button
            variant="default"
            size="sm"
            onClick={handleExportCSV}
            disabled={!filteredItems.length}
            className="gap-1.5 rounded-xl text-xs"
          >
            <Download className="h-3.5 w-3.5" /> CSV এক্সপোর্ট
          </Button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-2xl border bg-card p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">মোট নিবন্ধিত</p>
              <h3 className="text-xl font-bold text-foreground">{items.length} জন</h3>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border bg-card p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary/10 text-secondary">
              <Calendar className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">মোট ব্যাচ</p>
              <h3 className="text-xl font-bold text-foreground">{allBatches.length} টি</h3>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border bg-card p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-500/10 text-green-600">
              <MessageCircle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">ফিল্টারে প্রদর্শিত</p>
              <h3 className="text-xl font-bold text-foreground">{filteredItems.length} জন</h3>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border bg-card p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/10 text-purple-600">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">শাখা/গ্রুপ সংখ্যা</p>
              <h3 className="text-xl font-bold text-foreground">{allSections.length} টি</h3>
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="rounded-2xl border bg-card p-4 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="নাম, ফোন, হোয়াটসঅ্যাপ, ইমেইল বা পেশা দিয়ে খুঁজুন..."
              className="pl-10 rounded-xl"
            />
          </div>

          {/* Section Filter Dropdown */}
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground shrink-0" />
            <select
              value={selectedSection}
              onChange={(e) => setSelectedSection(e.target.value)}
              className="h-10 rounded-xl border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="all">সকল শাখা / বিভাগ ({items.length})</option>
              {allSections.map((sec) => (
                <option key={sec} value={sec}>
                  {sec} ({items.filter((i) => i.section === sec).length})
                </option>
              ))}
            </select>

            {/* View Mode Toggle */}
            <div className="flex items-center rounded-xl border bg-muted p-1">
              <button
                type="button"
                onClick={() => setViewMode("grouped")}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
                  viewMode === "grouped" ? "bg-background shadow-xs text-primary" : "text-muted-foreground"
                }`}
              >
                ব্যাচ অনুযায়ী
              </button>
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
                  viewMode === "grid" ? "bg-background shadow-xs text-primary" : "text-muted-foreground"
                }`}
              >
                একক গ্রিড
              </button>
            </div>
          </div>
        </div>

        {/* Batch Pills / Horizontal scroll */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-1 scrollbar-thin">
          <span className="text-xs font-semibold text-muted-foreground shrink-0 mr-1">ব্যাচ নির্বাচন:</span>
          <Button
            size="sm"
            variant={selectedBatch === "all" ? "default" : "outline"}
            onClick={() => setSelectedBatch("all")}
            className="rounded-xl h-8 text-xs shrink-0"
          >
            সকল ব্যাচ ({items.length})
          </Button>
          {allBatches.map((b) => {
            const count = items.filter((i) => i.batch === b).length;
            return (
              <Button
                key={b}
                size="sm"
                variant={selectedBatch === b ? "default" : "outline"}
                onClick={() => setSelectedBatch(b)}
                className="rounded-xl h-8 text-xs shrink-0"
              >
                ব্যাচ {b} <span className="ml-1 opacity-75">({count})</span>
              </Button>
            );
          })}
        </div>
      </div>

      {/* Main List */}
      {loading ? (
        <div className="rounded-2xl border bg-card p-12 text-center text-muted-foreground">
          <RefreshCw className="mx-auto h-8 w-8 animate-spin text-primary" />
          <p className="mt-3 text-sm font-medium">ডাটাবেস থেকে তথ্য লোড হচ্ছে...</p>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-destructive/20 bg-destructive/10 p-6 text-center text-destructive">
          <p className="font-semibold">{error}</p>
          <Button onClick={loadData} variant="outline" size="sm" className="mt-3">
            পুনরায় চেষ্টা করুন
          </Button>
        </div>
      ) : !filteredItems.length ? (
        <div className="rounded-2xl border bg-card p-12 text-center text-muted-foreground">
          <GraduationCap className="mx-auto h-12 w-12 text-muted-foreground/50" />
          <h3 className="mt-3 text-base font-bold text-foreground">কোনো নিবন্ধন পাওয়া যায়নি</h3>
          <p className="mt-1 text-sm">
            {search || selectedBatch !== "all" || selectedSection !== "all"
              ? "আপনার ফিল্টারের সাথে মিলে এমন কোনো তথ্য নেই।"
              : "এখনও পর্যন্ত কোনো প্রাক্তন শিক্ষার্থী ফর্ম জমা দেয়নি।"}
          </p>
        </div>
      ) : viewMode === "grouped" ? (
        /* Grouped by Batch View */
        <div className="space-y-6">
          {groupedByBatch.map(([batchName, alumniList]) => (
            <div key={batchName} className="rounded-2xl border bg-card overflow-hidden shadow-sm">
              {/* Batch Section Header */}
              <div className="flex items-center justify-between bg-muted/50 px-5 py-3.5 border-b">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-xs">
                    {batchName.slice(-2)}
                  </div>
                  <h3 className="font-bold text-base text-foreground">ব্যাচ {batchName}</h3>
                  <Badge variant="outline" className="text-xs font-semibold bg-background">
                    {alumniList.length} জন শিক্ষার্থী
                  </Badge>
                </div>
              </div>

              {/* Alumni Grid for this batch */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-5">
                {alumniList.map((alumnus) => (
                  <AlumnusCard
                    key={alumnus.id}
                    alumnus={alumnus}
                    onDelete={() => setDeleteTarget(alumnus)}
                    onViewPhoto={(url) => setSelectedImage(url)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Flat Grid View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredItems.map((alumnus) => (
            <AlumnusCard
              key={alumnus.id}
              alumnus={alumnus}
              onDelete={() => setDeleteTarget(alumnus)}
              onViewPhoto={(url) => setSelectedImage(url)}
            />
          ))}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent className="max-w-md rounded-2xl p-6">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-destructive">নিবন্ধন মুছে ফেলবেন?</DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground mt-2">
              আপনি কি নিশ্চিত যে <strong>{deleteTarget?.name}</strong> (ব্যাচ: {deleteTarget?.batch}) এর নিবন্ধন তথ্য মুছে ফেলতে চান? এটি আর ফিরিয়ে আনা যাবে না।
            </DialogDescription>
          </DialogHeader>
          <div className="mt-5 flex justify-end gap-3">
            <Button variant="outline" onClick={() => setDeleteTarget(null)} disabled={deleting}>
              বাতিল
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleting} className="gap-2">
              {deleting ? "মুছে ফেলা হচ্ছে..." : "হ্যাঁ, মুছে ফেলুন"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Photo Preview Dialog */}
      <Dialog open={!!selectedImage} onOpenChange={(open) => !open && setSelectedImage(null)}>
        <DialogContent className="max-w-xl rounded-2xl p-4 bg-background">
          <div className="relative max-h-[80vh] overflow-hidden rounded-xl flex items-center justify-center">
            {selectedImage && (
              <img src={selectedImage} alt="Alumni Photo" className="max-h-[75vh] w-auto rounded-xl object-contain" />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function AlumnusCard({
  alumnus,
  onDelete,
  onViewPhoto,
}: {
  alumnus: AlumniRegistrationItem;
  onDelete: () => void;
  onViewPhoto: (url: string) => void;
}) {
  const cleanPhone = (alumnus.phone || "").replace(/[^0-9]/g, "");
  const cleanWhatsApp = (alumnus.whatsapp || alumnus.phone || "").replace(/[^0-9]/g, "");
  const waUrl = cleanWhatsApp ? `https://wa.me/${cleanWhatsApp.startsWith("88") ? cleanWhatsApp : `88${cleanWhatsApp}`}` : null;

  return (
    <div className="group relative rounded-2xl border bg-background p-4 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
      <div>
        <div className="flex items-start gap-3.5">
          {/* Avatar with click to zoom */}
          <div
            onClick={() => alumnus.photo && onViewPhoto(alumnus.photo)}
            className={`relative h-14 w-14 shrink-0 overflow-hidden rounded-full border-2 border-primary/20 bg-muted grid place-items-center ${
              alumnus.photo ? "cursor-pointer hover:border-primary" : ""
            }`}
          >
            {alumnus.photo ? (
              <img src={alumnus.photo} alt={alumnus.name} className="h-full w-full object-cover" />
            ) : (
              <User className="h-7 w-7 text-muted-foreground" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h4 className="font-bold text-base text-foreground truncate">{alumnus.name}</h4>
            <div className="mt-1 flex items-center gap-1.5 flex-wrap">
              <Badge variant="secondary" className="text-[11px] font-semibold bg-primary/10 text-primary">
                ব্যাচ {alumnus.batch}
              </Badge>
              {alumnus.section && (
                <Badge variant="outline" className="text-[11px] font-medium">
                  {alumnus.section}
                </Badge>
              )}
            </div>
          </div>

          {/* Delete Button */}
          <button
            type="button"
            onClick={onDelete}
            className="text-muted-foreground hover:text-destructive p-1 rounded-lg hover:bg-destructive/10 transition-colors"
            title="মুছে ফেলুন"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>

        {/* Details & Contacts */}
        <div className="mt-4 space-y-2 text-xs text-muted-foreground border-t pt-3">
          {/* Phone */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 text-primary shrink-0" />
              <span className="font-medium text-foreground">{alumnus.phone}</span>
            </div>
            <a
              href={`tel:${cleanPhone}`}
              className="text-[11px] font-semibold text-primary hover:underline"
            >
              কল করুন
            </a>
          </div>

          {/* WhatsApp */}
          {alumnus.whatsapp && waUrl && (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageCircle className="h-3.5 w-3.5 text-green-600 shrink-0" />
                <span>{alumnus.whatsapp}</span>
              </div>
              <a
                href={waUrl}
                target="_blank"
                rel="noreferrer"
                className="text-[11px] font-semibold text-green-600 hover:underline flex items-center gap-0.5"
              >
                মেসেজ <ExternalLink className="h-2.5 w-2.5" />
              </a>
            </div>
          )}

          {/* Email */}
          {alumnus.email && (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 truncate pr-2">
                <Mail className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                <span className="truncate">{alumnus.email}</span>
              </div>
              <a
                href={`mailto:${alumnus.email}`}
                className="text-[11px] font-semibold text-primary hover:underline shrink-0"
              >
                ইমেইল
              </a>
            </div>
          )}

          {/* Profession */}
          {alumnus.profession && (
            <div className="flex items-center gap-2 pt-0.5 text-foreground">
              <Briefcase className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
              <span className="truncate">{alumnus.profession}</span>
            </div>
          )}

          {/* Address */}
          {alumnus.address && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{alumnus.address}</span>
            </div>
          )}
        </div>
      </div>

      <div className="mt-3 border-t pt-2 text-[10px] text-muted-foreground flex items-center justify-between">
        <span>নিবন্ধন তারিখ:</span>
        <span>{new Date(alumnus.createdAt).toLocaleDateString("bn-BD")}</span>
      </div>
    </div>
  );
}
