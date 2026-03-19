import React, { useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Search,
  Plus,
  ClipboardCheck,
  ListTodo,
  AlertTriangle,
  Download,
  CalendarDays,
  Building2,
  Upload,
  Image as ImageIcon,
  X,
  CheckCircle2,
  Filter,
  Cloud,
  Smartphone,
  Users,
  ShieldCheck,
  LogIn,
  LogOut,
  RefreshCw,
  Database,
  Wifi,
  WifiOff,
  User,
  MapPin,
  Phone,
  Briefcase,
  Save,
  Camera,
  FileText,
  Pencil,
  Trash2,
} from "lucide-react";
import { motion } from "framer-motion";

const today = new Date().toISOString().split("T")[0];
const SUPABASE_URL = import.meta?.env?.VITE_SUPABASE_URL || "https://nbjrheyrfpgdoqmjhvxf.supabase.co";
const SUPABASE_ANON_KEY = import.meta?.env?.VITE_SUPABASE_ANON_KEY || "sb_publishable_y9WSkuHn4YJd_ujxpVPQBQ_T8yd1paS";
const isCloudEnabled = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
const supabase = isCloudEnabled ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

let excelJSImportPromise = null;

async function loadExcelJS() {
  if (!excelJSImportPromise) {
    excelJSImportPromise = import("exceljs");
  }
  const mod = await excelJSImportPromise;
  return mod.default || mod.ExcelJS || mod;
}

function getErrorMessage(error) {
  if (!error) return "Unknown error";
  if (typeof error === "string") return error;
  if (error instanceof Error) return error.message || error.toString();
  if (typeof error === "object") {
    if (typeof error.message === "string" && error.message) return error.message;
    try {
      return JSON.stringify(error);
    } catch {
      return String(error);
    }
  }
  return String(error);
}

function runLocalSelfChecks() {
  const checks = [
    [getImageExtension("data:image/png;base64,abc") === "png", "png extension"],
    [getImageExtension("data:image/jpeg;base64,abc") === "jpeg", "jpeg extension"],
    [fileToSafeName("my photo?.jpg").includes("my_photo_.jpg"), "safe filename"],
  ];
  return checks.every(([ok]) => ok);
}

const seedInspections = [
  {
    id: "demo-1",
    title: "Plate Fit-Up Inspection",
    area: "Fabrication Bay 1",
    inspector: "Aditya",
    inspection_date: today,
    status: "Open",
    priority: "High",
    findings: "Root gap to be rechecked before welding.",
    created_by_name: "Aditya",
    assigned_to_name: "Aditya",
    photos: [],
  },
  {
    id: "demo-2",
    title: "Weld Visual Inspection",
    area: "Bay 2",
    inspector: "Rahul",
    inspection_date: today,
    status: "In Progress",
    priority: "Medium",
    findings: "Minor spatter observed. Cleaning pending.",
    created_by_name: "Rahul",
    assigned_to_name: "Rahul",
    photos: [],
  },
  {
    id: "demo-3",
    title: "Blasting Surface Profile Check",
    area: "Paint Shop",
    inspector: "Vikas",
    inspection_date: today,
    status: "Closed",
    priority: "Low",
    findings: "Surface profile within required range.",
    created_by_name: "Vikas",
    assigned_to_name: "Vikas",
    photos: [],
  },
];

const seedActivities = [
  {
    id: "act-1",
    task: "Issue NCR for seam mismatch",
    owner: "QA Team",
    due_date: today,
    category: "Quality",
    status: "Pending",
    notes: "Discuss with production supervisor.",
    done: false,
  },
  {
    id: "act-2",
    task: "Review WPS for 16 mm GMAW",
    owner: "Welding Engineer",
    due_date: today,
    category: "Welding",
    status: "Ongoing",
    notes: "Confirm heat input range.",
    done: false,
  },
];

const setupSql = `-- Run this in Supabase SQL Editor
create extension if not exists pgcrypto;

create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create table if not exists user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text default '',
  phone text default '',
  location text default '',
  department text default '',
  designation text default '',
  bio text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists inspections (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  area text not null,
  inspector text not null,
  inspection_date date not null default current_date,
  status text not null default 'Open',
  priority text not null default 'Medium',
  findings text default '',
  assigned_to uuid references auth.users(id) on delete set null,
  assigned_to_name text default '',
  created_by uuid references auth.users(id) on delete set null,
  created_by_name text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists inspection_photos (
  id uuid primary key default gen_random_uuid(),
  inspection_id uuid references inspections(id) on delete cascade,
  file_name text not null,
  file_path text not null,
  public_url text not null,
  created_at timestamptz not null default now()
);

create table if not exists activities (
  id uuid primary key default gen_random_uuid(),
  task text not null,
  owner text not null,
  due_date date not null default current_date,
  category text not null default 'Quality',
  status text not null default 'Pending',
  notes text default '',
  done boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace trigger user_profiles_set_updated_at
before update on user_profiles
for each row execute function set_updated_at();

create or replace trigger inspections_set_updated_at
before update on inspections
for each row execute function set_updated_at();

create or replace trigger activities_set_updated_at
before update on activities
for each row execute function set_updated_at();

alter table user_profiles enable row level security;
alter table inspections enable row level security;
alter table inspection_photos enable row level security;
alter table activities enable row level security;

create policy "authenticated users can read profiles"
on user_profiles for select to authenticated using (true);
create policy "users can insert own profile"
on user_profiles for insert to authenticated with check (auth.uid() = id);
create policy "users can update own profile"
on user_profiles for update to authenticated using (auth.uid() = id);

create policy "authenticated users can read inspections"
on inspections for select to authenticated using (true);
create policy "authenticated users can insert inspections"
on inspections for insert to authenticated with check (true);
create policy "authenticated users can update inspections"
on inspections for update to authenticated using (true);
create policy "authenticated users can delete inspections"
on inspections for delete to authenticated using (true);

create policy "authenticated users can read activities"
on activities for select to authenticated using (true);
create policy "authenticated users can insert activities"
on activities for insert to authenticated with check (true);
create policy "authenticated users can update activities"
on activities for update to authenticated using (true);
create policy "authenticated users can delete activities"
on activities for delete to authenticated using (true);

create policy "authenticated users can read photos"
on inspection_photos for select to authenticated using (true);
create policy "authenticated users can insert photos"
on inspection_photos for insert to authenticated with check (true);
create policy "authenticated users can delete photos"
on inspection_photos for delete to authenticated using (true);

insert into storage.buckets (id, name, public)
values ('inspection-photos', 'inspection-photos', true)
on conflict (id) do nothing;`;

function StatCard({ title, value, icon: Icon, subtitle }) {
  return (
    <Card className="rounded-2xl shadow-sm border-slate-200">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm text-slate-500">{title}</p>
            <h3 className="text-3xl font-bold tracking-tight mt-1">{value}</h3>
            <p className="text-xs text-slate-500 mt-2">{subtitle}</p>
          </div>
          <div className="p-3 rounded-2xl bg-slate-100">
            <Icon className="h-5 w-5 text-slate-700" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function statusBadge(status) {
  const map = {
    Open: "bg-amber-100 text-amber-800 hover:bg-amber-100",
    "In Progress": "bg-blue-100 text-blue-800 hover:bg-blue-100",
    Closed: "bg-emerald-100 text-emerald-800 hover:bg-emerald-100",
    Pending: "bg-amber-100 text-amber-800 hover:bg-amber-100",
    Ongoing: "bg-blue-100 text-blue-800 hover:bg-blue-100",
    Completed: "bg-emerald-100 text-emerald-800 hover:bg-emerald-100",
  };
  return map[status] || "bg-slate-100 text-slate-800 hover:bg-slate-100";
}

function priorityBadge(priority) {
  const map = {
    High: "bg-rose-100 text-rose-800 hover:bg-rose-100",
    Medium: "bg-orange-100 text-orange-800 hover:bg-orange-100",
    Low: "bg-slate-100 text-slate-700 hover:bg-slate-100",
  };
  return map[priority] || "bg-slate-100 text-slate-700 hover:bg-slate-100";
}

function exportCsv(filename, rows) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const csv = [headers.join(",")]
    .concat(
      rows.map((row) =>
        headers
          .map((h) => `"${String(row[h] ?? "").replace(/"/g, '""')}"`)
          .join(",")
      )
    )
    .join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function getImageExtension(source = "") {
  if (source.includes("png")) return "png";
  if (source.includes("jpeg") || source.includes("jpg")) return "jpeg";
  if (source.includes("webp")) return "webp";
  return "png";
}

function fileToSafeName(fileName) {
  return `${Date.now()}-${fileName.replace(/[^a-zA-Z0-9.-]/g, "_")}`;
}

function PhotoPicker({ photos, onAddPhotos, onRemovePhoto, inputRef }) {
  return (
    <div className="space-y-3 md:col-span-2">
      <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-slate-800">Upload inspection photos</p>
            <p className="text-xs text-slate-500 mt-1">Photos are saved to cloud storage when Supabase is connected.</p>
          </div>
          <div>
            <input ref={inputRef} type="file" accept="image/*" multiple className="hidden" onChange={onAddPhotos} />
            <Button type="button" variant="outline" className="rounded-2xl" onClick={() => inputRef.current?.click()}>
              <Upload className="h-4 w-4 mr-2" />
              Add Photos
            </Button>
          </div>
        </div>
      </div>

      {photos.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {photos.map((photo, index) => (
            <div key={`${photo.name}-${index}`} className="relative rounded-2xl overflow-hidden border bg-white">
              <img src={photo.url} alt={photo.name} className="h-28 w-full object-cover" />
              <button
                type="button"
                onClick={() => onRemovePhoto(index)}
                className="absolute top-2 right-2 rounded-full bg-black/70 text-white p-1"
              >
                <X className="h-3 w-3" />
              </button>
              <div className="p-2 text-[11px] text-slate-600 truncate">{photo.name}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ProfileCard({ session, profileForm, setProfileForm, onSave, isLoading }) {
  if (!session) {
    return (
      <Card className="rounded-2xl shadow-sm border-slate-200">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2"><User className="h-5 w-5" /> User Profile</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            Sign in first to view and update your profile details.
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="rounded-2xl shadow-sm border-slate-200">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2"><User className="h-5 w-5" /> User Profile</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-2xl border p-4 bg-slate-50">
          <p className="text-sm text-slate-500">Signed in email</p>
          <p className="font-medium text-slate-900 break-all mt-1">{session.user.email}</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <Label className="mb-2 block">Full Name</Label>
            <Input value={profileForm.full_name} onChange={(e) => setProfileForm({ ...profileForm, full_name: e.target.value })} placeholder="Your full name" />
          </div>
          <div>
            <Label className="mb-2 block">Phone</Label>
            <Input value={profileForm.phone} onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })} placeholder="Phone number" />
          </div>
          <div>
            <Label className="mb-2 block">Location</Label>
            <Input value={profileForm.location} onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })} placeholder="City / site location" />
          </div>
          <div>
            <Label className="mb-2 block">Department</Label>
            <Input value={profileForm.department} onChange={(e) => setProfileForm({ ...profileForm, department: e.target.value })} placeholder="QA / QC / Production" />
          </div>
          <div>
            <Label className="mb-2 block">Designation</Label>
            <Input value={profileForm.designation} onChange={(e) => setProfileForm({ ...profileForm, designation: e.target.value })} placeholder="Inspector / Engineer / Manager" />
          </div>
          <div className="md:col-span-2">
            <Label className="mb-2 block">About</Label>
            <Textarea value={profileForm.bio} onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })} placeholder="Short profile note" />
          </div>
        </div>
        <div className="flex justify-end">
          <Button className="rounded-2xl" onClick={onSave} disabled={isLoading}>
            <Save className="h-4 w-4 mr-2" />Save Profile
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function SetupChecklist() {
  return (
    <Card className="rounded-2xl shadow-sm border-slate-200">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2"><Database className="h-5 w-5" /> Cloud Setup</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 text-sm text-slate-600">
        <div className="grid md:grid-cols-3 gap-3">
          <div className="rounded-2xl border p-4 bg-slate-50">
            <p className="font-medium text-slate-900 mb-1">1. Supabase</p>
            <p>Run the SQL, create the storage bucket, and enable authentication.</p>
          </div>
          <div className="rounded-2xl border p-4 bg-slate-50">
            <p className="font-medium text-slate-900 mb-1">2. Vercel</p>
            <p>Deploy this React app online so all users can access the same data.</p>
          </div>
          <div className="rounded-2xl border p-4 bg-slate-50">
            <p className="font-medium text-slate-900 mb-1">3. Mobile</p>
            <p>Wrap the deployed app with Capacitor for Android and iPhone use.</p>
          </div>
        </div>
        <div className="rounded-2xl border p-4 bg-black text-green-300 overflow-auto">
          <pre className="text-xs whitespace-pre-wrap">{setupSql}</pre>
        </div>
      </CardContent>
    </Card>
  );
}

function EditInspectionDialog({ open, onOpenChange, editForm, setEditForm, onSave, onAddPhotos, onRemovePhoto, inputRef }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl rounded-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Inspection</DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Input placeholder="Inspection title" value={editForm.title || ""} onChange={(e) => setEditForm({ ...editForm, title: e.target.value })} />
          <Input placeholder="Area / location" value={editForm.area || ""} onChange={(e) => setEditForm({ ...editForm, area: e.target.value })} />
          <Input placeholder="Inspector name" value={editForm.inspector || ""} onChange={(e) => setEditForm({ ...editForm, inspector: e.target.value })} />
          <Input type="date" value={editForm.inspection_date || today} onChange={(e) => setEditForm({ ...editForm, inspection_date: e.target.value })} />
          <Select value={editForm.status || "Open"} onValueChange={(value) => setEditForm({ ...editForm, status: value })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Open">Open</SelectItem>
              <SelectItem value="In Progress">In Progress</SelectItem>
              <SelectItem value="Closed">Closed</SelectItem>
            </SelectContent>
          </Select>
          <Select value={editForm.priority || "Medium"} onValueChange={(value) => setEditForm({ ...editForm, priority: value })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="High">High</SelectItem>
              <SelectItem value="Medium">Medium</SelectItem>
              <SelectItem value="Low">Low</SelectItem>
            </SelectContent>
          </Select>
          <div className="md:col-span-2">
            <Textarea placeholder="Findings / remarks" value={editForm.findings || ""} onChange={(e) => setEditForm({ ...editForm, findings: e.target.value })} />
          </div>
          <PhotoPicker photos={editForm.photos || []} onAddPhotos={onAddPhotos} onRemovePhoto={onRemovePhoto} inputRef={inputRef} />
          <div className="md:col-span-2 flex justify-end">
            <Button onClick={onSave} className="rounded-2xl">Update Inspection</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function DailyReportCard({ inspections, activities, reportDate }) {
  const reportInspections = inspections.filter((item) => item.inspection_date === reportDate);
  const reportActivities = activities.filter((item) => item.due_date === reportDate);
  const closed = reportInspections.filter((item) => item.status === "Closed").length;
  const open = reportInspections.filter((item) => item.status !== "Closed").length;
  const completedActivities = reportActivities.filter((item) => item.done).length;

  return (
    <Card className="rounded-2xl shadow-sm border-slate-200">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2"><FileText className="h-5 w-5" /> Daily Report</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="rounded-2xl border p-4 bg-slate-50"><p className="text-sm text-slate-500">Date</p><p className="font-semibold text-slate-900 mt-1">{reportDate}</p></div>
          <div className="rounded-2xl border p-4 bg-slate-50"><p className="text-sm text-slate-500">Inspections</p><p className="font-semibold text-slate-900 mt-1">{reportInspections.length}</p></div>
          <div className="rounded-2xl border p-4 bg-slate-50"><p className="text-sm text-slate-500">Closed</p><p className="font-semibold text-slate-900 mt-1">{closed}</p></div>
          <div className="rounded-2xl border p-4 bg-slate-50"><p className="text-sm text-slate-500">Activities done</p><p className="font-semibold text-slate-900 mt-1">{completedActivities}</p></div>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="rounded-2xl border p-4">
            <p className="font-medium text-slate-900 mb-3">Inspection Summary</p>
            <div className="space-y-2 text-sm">
              {reportInspections.length ? reportInspections.map((item) => (
                <div key={item.id} className="rounded-xl border p-3 bg-slate-50">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-slate-900">{item.title}</span>
                    <Badge className={statusBadge(item.status)}>{item.status}</Badge>
                  </div>
                  <p className="text-slate-500 mt-1">{item.area} • {item.inspector}</p>
                </div>
              )) : <div className="text-slate-500">No inspections for this date.</div>}
            </div>
          </div>
          <div className="rounded-2xl border p-4">
            <p className="font-medium text-slate-900 mb-3">Activity Summary</p>
            <div className="space-y-2 text-sm">
              {reportActivities.length ? reportActivities.map((item) => (
                <div key={item.id} className="rounded-xl border p-3 bg-slate-50">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-slate-900">{item.task}</span>
                    <Badge className={statusBadge(item.status)}>{item.status}</Badge>
                  </div>
                  <p className="text-slate-500 mt-1">Owner: {item.owner}</p>
                </div>
              )) : <div className="text-slate-500">No activities for this date.</div>}
            </div>
          </div>
        </div>
        <div className="text-sm text-slate-500">Open inspections on this date: {open}</div>
      </CardContent>
    </Card>
  );
}

export default function InspectionActivityManagerApp() {
  const [inspections, setInspections] = useState(seedInspections);
  const [activities, setActivities] = useState(seedActivities);
  const [search, setSearch] = useState("");
  const [inspectionStatusFilter, setInspectionStatusFilter] = useState("All");
  const [activityStatusFilter, setActivityStatusFilter] = useState("All");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [reportDate, setReportDate] = useState(today);
  const [session, setSession] = useState(null);
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authMode, setAuthMode] = useState("signin");
  const [isLoading, setIsLoading] = useState(false);
  const [syncMessage, setSyncMessage] = useState(isCloudEnabled ? "Cloud mode ready" : "Demo mode active");
  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [profileForm, setProfileForm] = useState({
    full_name: "",
    phone: "",
    location: "",
    department: "",
    designation: "",
    bio: "",
  });
  const inspectionPhotoInputRef = useRef(null);
  const editPhotoInputRef = useRef(null);
  const mobileCameraInputRef = useRef(null);
  const [inspectionForm, setInspectionForm] = useState({
    title: "",
    area: "",
    inspector: "",
    inspection_date: today,
    status: "Open",
    priority: "Medium",
    findings: "",
    photos: [],
  });
  const [activityForm, setActivityForm] = useState({
    task: "",
    owner: "",
    due_date: today,
    category: "Quality",
    status: "Pending",
    notes: "",
    done: false,
  });
  const [isExportingExcel, setIsExportingExcel] = useState(false);

  const userDisplayName = profileForm.full_name || session?.user?.email?.split("@")[0] || "Inspector";

  useEffect(() => {
    if (!runLocalSelfChecks()) {
      setSyncMessage("Internal self-check failed. Please reload the app.");
    }
  }, []);

  const loadCloudData = async (activeSession = session) => {
    if (!supabase) return;
    setIsLoading(true);
    try {
      const profilePromise = activeSession?.user?.id
        ? supabase.from("user_profiles").select("*").eq("id", activeSession.user.id).maybeSingle()
        : Promise.resolve({ data: null, error: null });

      const [{ data: inspectionRows, error: inspectionError }, { data: activityRows, error: activityError }, { data: profileRow, error: profileError }] = await Promise.all([
        supabase
          .from("inspections")
          .select("*, inspection_photos(id,file_name,file_path,public_url)")
          .order("created_at", { ascending: false }),
        supabase.from("activities").select("*").order("created_at", { ascending: false }),
        profilePromise,
      ]);

      if (inspectionError) throw inspectionError;
      if (activityError) throw activityError;
      if (profileError) throw profileError;

      const normalizedInspections = (inspectionRows || []).map((row) => ({
        ...row,
        photos: (row.inspection_photos || []).map((photo) => ({
          id: photo.id,
          name: photo.file_name,
          path: photo.file_path,
          url: photo.public_url,
        })),
      }));

      setInspections(normalizedInspections);
      setActivities(activityRows || []);
      if (profileRow) {
        setProfileForm({
          full_name: profileRow.full_name || "",
          phone: profileRow.phone || "",
          location: profileRow.location || "",
          department: profileRow.department || "",
          designation: profileRow.designation || "",
          bio: profileRow.bio || "",
        });
      }
      setSyncMessage("Cloud synced successfully");
    } catch (error) {
      console.error(error);
      setSyncMessage(`Sync failed: ${getErrorMessage(error)}`);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      const currentSession = data.session || null;
      setSession(currentSession);
      if (currentSession) loadCloudData(currentSession);
    });

    const {
      data: { subscription: authSubscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession || null);
      if (nextSession) loadCloudData(nextSession);
    });

    const inspectionChannel = supabase
      .channel("inspection-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "inspections" }, () => loadCloudData())
      .on("postgres_changes", { event: "*", schema: "public", table: "inspection_photos" }, () => loadCloudData())
      .on("postgres_changes", { event: "*", schema: "public", table: "activities" }, () => loadCloudData())
      .subscribe();

    return () => {
      authSubscription.unsubscribe();
      supabase.removeChannel(inspectionChannel);
    };
  }, []);

  const filteredInspections = useMemo(() => {
    return inspections.filter((item) => {
      const matchesSearch = [item.title, item.area, item.inspector, item.findings, item.created_by_name, item.assigned_to_name]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase());
      const matchesStatus = inspectionStatusFilter === "All" || item.status === inspectionStatusFilter;
      const matchesFrom = !dateFrom || item.inspection_date >= dateFrom;
      const matchesTo = !dateTo || item.inspection_date <= dateTo;
      return matchesSearch && matchesStatus && matchesFrom && matchesTo;
    });
  }, [inspections, search, inspectionStatusFilter, dateFrom, dateTo]);

  const filteredActivities = useMemo(() => {
    return activities.filter((item) => {
      const matchesSearch = [item.task, item.owner, item.category, item.notes]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase());
      const matchesStatus = activityStatusFilter === "All" || item.status === activityStatusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [activities, search, activityStatusFilter]);

  const stats = useMemo(() => {
    const openInspections = inspections.filter((i) => i.status !== "Closed").length;
    const completedInspections = inspections.filter((i) => i.status === "Closed").length;
    const pendingActivities = activities.filter((a) => !a.done).length;
    const highPriority = inspections.filter((i) => i.priority === "High").length;
    const dueToday = activities.filter((a) => a.due_date === today && !a.done).length;
    return { openInspections, completedInspections, pendingActivities, highPriority, dueToday };
  }, [inspections, activities]);

  const handleAuth = async () => {
    if (!supabase) {
      setSyncMessage("Add Supabase env keys to enable online users");
      return;
    }
    if (!authEmail || !authPassword) return;
    setIsLoading(true);
    try {
      if (authMode === "signup") {
        const { data, error } = await supabase.auth.signUp({ email: authEmail, password: authPassword });
        if (error) throw error;
        if (data.user) {
          await supabase.from("user_profiles").upsert({ id: data.user.id, full_name: authEmail.split("@")[0] || "Inspector" });
        }
        setSyncMessage("Signup successful. Check email if confirmation is enabled.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: authEmail, password: authPassword });
        if (error) throw error;
        setSyncMessage("Signed in successfully");
      }
    } catch (error) {
      setSyncMessage(getErrorMessage(error) || "Authentication failed");
    } finally {
      setIsLoading(false);
    }
  };

  const saveUserProfile = async () => {
    if (!supabase || !session) return;
    setIsLoading(true);
    try {
      const { error } = await supabase.from("user_profiles").upsert({
        id: session.user.id,
        full_name: profileForm.full_name,
        phone: profileForm.phone,
        location: profileForm.location,
        department: profileForm.department,
        designation: profileForm.designation,
        bio: profileForm.bio,
      });
      if (error) throw error;
      setSyncMessage("Profile updated successfully");
      await loadCloudData();
    } catch (error) {
      setSyncMessage(getErrorMessage(error) || "Could not update profile");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setSyncMessage("Signed out");
  };

  const handleInspectionPhotos = async (event, isEdit = false) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;

    const mappedPhotos = await Promise.all(
      files.map(async (file) => ({
        name: file.name,
        size: file.size,
        type: file.type,
        file,
        url: await readFileAsDataUrl(file),
      }))
    );

    if (isEdit) {
      setEditForm((prev) => ({ ...prev, photos: [...(prev.photos || []), ...mappedPhotos] }));
    } else {
      setInspectionForm((prev) => ({ ...prev, photos: [...prev.photos, ...mappedPhotos] }));
    }
  };

  const removeInspectionPhoto = (index, isEdit = false) => {
    if (isEdit) {
      setEditForm((prev) => ({ ...prev, photos: (prev.photos || []).filter((_, i) => i !== index) }));
      return;
    }
    setInspectionForm((prev) => ({
      ...prev,
      photos: prev.photos.filter((_, i) => i !== index),
    }));
  };

  const uploadInspectionPhotos = async (inspectionId, photos) => {
    if (!supabase || !photos.length) return [];
    const uploaded = [];

    for (const photo of photos) {
      if (!photo.file) continue;
      const path = `${inspectionId}/${fileToSafeName(photo.name)}`;
      const { error: uploadError } = await supabase.storage
        .from("inspection-photos")
        .upload(path, photo.file, { upsert: true, contentType: photo.type || "image/jpeg" });
      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from("inspection-photos").getPublicUrl(path);
      uploaded.push({
        inspection_id: inspectionId,
        file_name: photo.name,
        file_path: path,
        public_url: data.publicUrl,
      });
    }

    if (uploaded.length) {
      const { error } = await supabase.from("inspection_photos").insert(uploaded);
      if (error) throw error;
    }

    return uploaded;
  };

  const addInspection = async () => {
    if (!inspectionForm.title || !inspectionForm.area || !inspectionForm.inspector) return;

    if (!supabase || !session) {
      setInspections((prev) => [{ id: `demo-${Date.now()}`, ...inspectionForm, created_by_name: userDisplayName }, ...prev]);
      setInspectionForm({
        title: "",
        area: "",
        inspector: "",
        inspection_date: today,
        status: "Open",
        priority: "Medium",
        findings: "",
        photos: [],
      });
      if (inspectionPhotoInputRef.current) inspectionPhotoInputRef.current.value = "";
      setSyncMessage("Saved in demo mode");
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("inspections")
        .insert({
          title: inspectionForm.title,
          area: inspectionForm.area,
          inspector: inspectionForm.inspector,
          inspection_date: inspectionForm.inspection_date,
          status: inspectionForm.status,
          priority: inspectionForm.priority,
          findings: inspectionForm.findings,
          created_by: session.user.id,
          created_by_name: userDisplayName,
          assigned_to_name: userDisplayName,
        })
        .select()
        .single();

      if (error) throw error;
      await uploadInspectionPhotos(data.id, inspectionForm.photos);
      await loadCloudData();
      setInspectionForm({
        title: "",
        area: "",
        inspector: "",
        inspection_date: today,
        status: "Open",
        priority: "Medium",
        findings: "",
        photos: [],
      });
      if (inspectionPhotoInputRef.current) inspectionPhotoInputRef.current.value = "";
      setSyncMessage("Inspection saved to cloud");
    } catch (error) {
      setSyncMessage(getErrorMessage(error) || "Could not save inspection");
    } finally {
      setIsLoading(false);
    }
  };

  const addActivity = async () => {
    if (!activityForm.task || !activityForm.owner) return;

    if (!supabase || !session) {
      setActivities((prev) => [{ id: `demo-activity-${Date.now()}`, ...activityForm }, ...prev]);
      setSyncMessage("Activity saved in demo mode");
      return;
    }

    setIsLoading(true);
    try {
      const { error } = await supabase.from("activities").insert({
        task: activityForm.task,
        owner: activityForm.owner,
        due_date: activityForm.due_date,
        category: activityForm.category,
        status: activityForm.status,
        notes: activityForm.notes,
        done: activityForm.done,
        created_by: session.user.id,
      });
      if (error) throw error;
      await loadCloudData();
      setActivityForm({
        task: "",
        owner: "",
        due_date: today,
        category: "Quality",
        status: "Pending",
        notes: "",
        done: false,
      });
      setSyncMessage("Activity saved to cloud");
    } catch (error) {
      setSyncMessage(getErrorMessage(error) || "Could not save activity");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleActivityDone = async (id, currentDone) => {
    if (!supabase || !session) {
      setActivities((prev) => prev.map((a) => (a.id === id ? { ...a, done: !a.done, status: !a.done ? "Completed" : "Pending" } : a)));
      return;
    }

    try {
      const { error } = await supabase.from("activities").update({ done: !currentDone, status: !currentDone ? "Completed" : "Pending" }).eq("id", id);
      if (error) throw error;
    } catch (error) {
      setSyncMessage(getErrorMessage(error));
    }
  };

  const cycleInspectionStatus = async (id, currentStatus) => {
    const order = ["Open", "In Progress", "Closed"];
    const next = order[(order.indexOf(currentStatus) + 1) % order.length];

    if (!supabase || !session) {
      setInspections((prev) => prev.map((i) => (i.id === id ? { ...i, status: next } : i)));
      return;
    }

    try {
      const { error } = await supabase.from("inspections").update({ status: next }).eq("id", id);
      if (error) throw error;
    } catch (error) {
      setSyncMessage(getErrorMessage(error));
    }
  };

  const openEditInspection = (inspection) => {
    setEditForm({ ...inspection, photos: inspection.photos || [] });
    setEditOpen(true);
  };

  const saveEditedInspection = async () => {
    if (!editForm?.id) return;
    if (!supabase || !session) {
      setInspections((prev) => prev.map((item) => (item.id === editForm.id ? editForm : item)));
      setEditOpen(false);
      return;
    }

    setIsLoading(true);
    try {
      const { error } = await supabase
        .from("inspections")
        .update({
          title: editForm.title,
          area: editForm.area,
          inspector: editForm.inspector,
          inspection_date: editForm.inspection_date,
          status: editForm.status,
          priority: editForm.priority,
          findings: editForm.findings,
        })
        .eq("id", editForm.id);
      if (error) throw error;

      const newPhotos = (editForm.photos || []).filter((photo) => photo.file);
      if (newPhotos.length) {
        await uploadInspectionPhotos(editForm.id, newPhotos);
      }
      await loadCloudData();
      setEditOpen(false);
      setSyncMessage("Inspection updated");
    } catch (error) {
      setSyncMessage(getErrorMessage(error) || "Could not update inspection");
    } finally {
      setIsLoading(false);
    }
  };

  const deleteInspection = async (inspectionId, photos = []) => {
    if (!supabase || !session) {
      setInspections((prev) => prev.filter((item) => item.id !== inspectionId));
      return;
    }

    setIsLoading(true);
    try {
      for (const photo of photos) {
        if (photo.path) {
          await supabase.storage.from("inspection-photos").remove([photo.path]);
        }
      }
      await supabase.from("inspection_photos").delete().eq("inspection_id", inspectionId);
      await supabase.from("inspections").delete().eq("id", inspectionId);
      await loadCloudData();
      setSyncMessage("Inspection deleted");
    } catch (error) {
      setSyncMessage(getErrorMessage(error) || "Could not delete inspection");
    } finally {
      setIsLoading(false);
    }
  };

  const clearInspectionDateFilters = () => {
    setDateFrom("");
    setDateTo("");
  };

  const exportInspectionsToExcel = async () => {
    if (!filteredInspections.length) return;

    try {
      setIsExportingExcel(true);
      const ExcelJS = await loadExcelJS();
      const workbook = new ExcelJS.Workbook();
      workbook.creator = "Inspection Manager";
      workbook.created = new Date();

      const sheet = workbook.addWorksheet("Inspections", { views: [{ state: "frozen", ySplit: 1 }] });
      sheet.columns = [
        { header: "ID", key: "id", width: 20 },
        { header: "Title", key: "title", width: 28 },
        { header: "Area", key: "area", width: 22 },
        { header: "Inspector", key: "inspector", width: 18 },
        { header: "Date", key: "inspection_date", width: 14 },
        { header: "Status", key: "status", width: 16 },
        { header: "Priority", key: "priority", width: 14 },
        { header: "Findings", key: "findings", width: 40 },
        { header: "Created By", key: "created_by_name", width: 18 },
        { header: "Assigned To", key: "assigned_to_name", width: 18 },
        { header: "Photo Count", key: "photoCount", width: 12 },
        { header: "Preview", key: "preview", width: 18 },
      ];

      sheet.getRow(1).font = { bold: true };
      sheet.getRow(1).height = 24;

      filteredInspections.forEach((inspection) => {
        sheet.addRow({
          id: inspection.id,
          title: inspection.title,
          area: inspection.area,
          inspector: inspection.inspector,
          inspection_date: inspection.inspection_date,
          status: inspection.status,
          priority: inspection.priority,
          findings: inspection.findings,
          created_by_name: inspection.created_by_name || "",
          assigned_to_name: inspection.assigned_to_name || "",
          photoCount: inspection.photos?.length || 0,
          preview: inspection.photos?.length ? "Image attached" : "No image",
        });
      });

      for (const [index, inspection] of filteredInspections.entries()) {
        const rowNumber = index + 2;
        const previewPhoto = inspection.photos?.[0];
        if (!previewPhoto?.url) continue;
        sheet.getRow(rowNumber).height = 85;
        const imageId = workbook.addImage({ base64: previewPhoto.url, extension: getImageExtension(previewPhoto.url) });
        sheet.addImage(imageId, { tl: { col: 11.1, row: rowNumber - 1 + 0.1 }, ext: { width: 100, height: 65 } });
      }

      const photoSheet = workbook.addWorksheet("Inspection Photos");
      photoSheet.columns = [
        { header: "Inspection ID", key: "inspectionId", width: 20 },
        { header: "Title", key: "title", width: 30 },
        { header: "Photo Name", key: "photoName", width: 28 },
        { header: "Image", key: "image", width: 20 },
      ];
      photoSheet.getRow(1).font = { bold: true };

      let photoRow = 2;
      for (const inspection of filteredInspections) {
        for (const photo of inspection.photos || []) {
          photoSheet.addRow({ inspectionId: inspection.id, title: inspection.title, photoName: photo.name, image: "Attached" });
          photoSheet.getRow(photoRow).height = 100;
          const imageId = workbook.addImage({ base64: photo.url, extension: getImageExtension(photo.url) });
          photoSheet.addImage(imageId, { tl: { col: 3.1, row: photoRow - 1 + 0.1 }, ext: { width: 125, height: 80 } });
          photoRow += 1;
        }
      }

      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      const exportLabel = `${dateFrom || "all"}-to-${dateTo || "all"}`;
      link.download = `inspection-data-${exportLabel}.xlsx`;
      link.click();
      URL.revokeObjectURL(link.href);
    } catch (error) {
      setSyncMessage(`Excel export failed: ${getErrorMessage(error)}`);
    } finally {
      setIsExportingExcel(false);
    }
  };

  const canEditCloud = !supabase || Boolean(session);

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4"
        >
          <div>
            <div className="flex items-center gap-2 text-slate-500 text-sm mb-2">
              <Building2 className="h-4 w-4" />
              Online Multi-User Inspection and Activity Control Panel
            </div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900">QA / QC Inspection Manager</h1>
            <p className="text-slate-600 mt-2 max-w-3xl">
              This version is prepared for cloud use with multiple users, profile management, shared inspection data, cloud photo storage, Excel export, and Android / iOS-ready deployment.
            </p>
          </div>

          <div className="flex flex-col gap-2 min-w-[320px]">
            <div className="flex items-center justify-between rounded-2xl border bg-white px-4 py-3">
              <div className="flex items-center gap-2 text-sm">
                {isCloudEnabled ? <Wifi className="h-4 w-4 text-emerald-600" /> : <WifiOff className="h-4 w-4 text-amber-600" />}
                <span className="font-medium text-slate-900">{isCloudEnabled ? "Cloud mode" : "Demo mode"}</span>
              </div>
              <Badge className={isCloudEnabled ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}>
                {session ? "Signed in" : isCloudEnabled ? "Sign in needed" : "Local preview"}
              </Badge>
            </div>
            <div className="text-xs text-slate-500 px-1">{syncMessage}</div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          <Card className="rounded-2xl shadow-sm border-slate-200 xl:col-span-2">
            <CardContent className="p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 w-full">
                <div className="rounded-2xl border p-4 bg-slate-50">
                  <div className="flex items-center gap-2 text-slate-600 text-sm"><Cloud className="h-4 w-4" /> Online</div>
                  <p className="font-semibold text-slate-900 mt-2">Shared data</p>
                </div>
                <div className="rounded-2xl border p-4 bg-slate-50">
                  <div className="flex items-center gap-2 text-slate-600 text-sm"><Users className="h-4 w-4" /> Users</div>
                  <p className="font-semibold text-slate-900 mt-2">Multi-user ready</p>
                </div>
                <div className="rounded-2xl border p-4 bg-slate-50">
                  <div className="flex items-center gap-2 text-slate-600 text-sm"><ShieldCheck className="h-4 w-4" /> Auth</div>
                  <p className="font-semibold text-slate-900 mt-2">Login supported</p>
                </div>
                <div className="rounded-2xl border p-4 bg-slate-50">
                  <div className="flex items-center gap-2 text-slate-600 text-sm"><Smartphone className="h-4 w-4" /> Mobile</div>
                  <p className="font-semibold text-slate-900 mt-2">Android / iOS ready</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl shadow-sm border-slate-200">
            <CardHeader>
              <CardTitle className="text-lg">User Access</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {!isCloudEnabled ? (
                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                  Add <span className="font-semibold">VITE_SUPABASE_URL</span> and <span className="font-semibold">VITE_SUPABASE_ANON_KEY</span> to activate shared online login.
                </div>
              ) : session ? (
                <div className="space-y-3">
                  <div className="rounded-2xl border p-4 bg-slate-50">
                    <p className="text-sm text-slate-500">Signed in as</p>
                    <p className="font-semibold text-slate-900 break-all">{session.user.email}</p>
                    <div className="grid grid-cols-1 gap-2 mt-3 text-xs text-slate-600">
                      {profileForm.full_name && <div className="flex items-center gap-2"><User className="h-3.5 w-3.5" />{profileForm.full_name}</div>}
                      {profileForm.location && <div className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5" />{profileForm.location}</div>}
                      {profileForm.phone && <div className="flex items-center gap-2"><Phone className="h-3.5 w-3.5" />{profileForm.phone}</div>}
                      {profileForm.designation && <div className="flex items-center gap-2"><Briefcase className="h-3.5 w-3.5" />{profileForm.designation}</div>}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" className="rounded-2xl flex-1" onClick={() => loadCloudData()}>
                      <RefreshCw className="h-4 w-4 mr-2" />Refresh
                    </Button>
                    <Button className="rounded-2xl flex-1" onClick={handleSignOut}>
                      <LogOut className="h-4 w-4 mr-2" />Logout
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <Button variant={authMode === "signin" ? "default" : "outline"} className="rounded-2xl" onClick={() => setAuthMode("signin")}>Sign In</Button>
                    <Button variant={authMode === "signup" ? "default" : "outline"} className="rounded-2xl" onClick={() => setAuthMode("signup")}>Create User</Button>
                  </div>
                  <Input placeholder="Email" value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} />
                  <Input placeholder="Password" type="password" value={authPassword} onChange={(e) => setAuthPassword(e.target.value)} />
                  <Button className="rounded-2xl w-full" onClick={handleAuth} disabled={isLoading}>
                    <LogIn className="h-4 w-4 mr-2" />
                    {authMode === "signup" ? "Create account" : "Sign in"}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
          <StatCard title="Open Inspections" value={stats.openInspections} icon={ClipboardCheck} subtitle="Inspections not yet closed" />
          <StatCard title="Completed Inspections" value={stats.completedInspections} icon={CheckCircle2} subtitle="Inspections fully closed" />
          <StatCard title="Pending Activities" value={stats.pendingActivities} icon={ListTodo} subtitle="Tasks still to be completed" />
          <StatCard title="High Priority" value={stats.highPriority} icon={AlertTriangle} subtitle="Inspections needing attention" />
          <StatCard title="Due Today" value={stats.dueToday} icon={CalendarDays} subtitle="Activities scheduled for today" />
        </div>

        <Card className="rounded-2xl shadow-sm border-slate-200">
          <CardContent className="p-4 md:p-5">
            <div className="grid grid-cols-1 lg:grid-cols-6 gap-3">
              <div className="relative lg:col-span-2">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search inspections, areas, owners, notes..." className="pl-9 rounded-2xl" />
              </div>
              <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="rounded-2xl" />
              <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="rounded-2xl" />
              <Select value={inspectionStatusFilter} onValueChange={setInspectionStatusFilter}>
                <SelectTrigger className="rounded-2xl"><SelectValue placeholder="Inspection status" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All inspections</SelectItem>
                  <SelectItem value="Open">Open</SelectItem>
                  <SelectItem value="In Progress">In Progress</SelectItem>
                  <SelectItem value="Closed">Closed</SelectItem>
                </SelectContent>
              </Select>
              <Select value={activityStatusFilter} onValueChange={setActivityStatusFilter}>
                <SelectTrigger className="rounded-2xl"><SelectValue placeholder="Activity status" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All activities</SelectItem>
                  <SelectItem value="Pending">Pending</SelectItem>
                  <SelectItem value="Ongoing">Ongoing</SelectItem>
                  <SelectItem value="Completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mt-4">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Filter className="h-4 w-4" />
                Showing <span className="font-semibold text-slate-900">{filteredInspections.length}</span> inspection{filteredInspections.length !== 1 ? "s" : ""}
                {(dateFrom || dateTo) ? <span className="text-slate-500">for selected date range</span> : <span className="text-slate-500">for all dates</span>}
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <Button variant="outline" className="rounded-2xl" onClick={clearInspectionDateFilters}>Clear Date Filter</Button>
                <Button variant="outline" className="rounded-2xl" onClick={exportInspectionsToExcel} disabled={isExportingExcel || !filteredInspections.length}>
                  <Download className="h-4 w-4 mr-2" />
                  {isExportingExcel ? "Exporting Filtered Excel..." : "Download Filtered Inspections"}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="inspections" className="space-y-4">
          <TabsList className="grid grid-cols-4 w-full max-w-2xl rounded-2xl">
            <TabsTrigger value="inspections" className="rounded-2xl">Inspections</TabsTrigger>
            <TabsTrigger value="activities" className="rounded-2xl">Activities</TabsTrigger>
            <TabsTrigger value="profile" className="rounded-2xl">Profile</TabsTrigger>
            <TabsTrigger value="setup" className="rounded-2xl">Setup</TabsTrigger>
          </TabsList>

          <TabsContent value="inspections" className="space-y-4">
            <div className="flex justify-between gap-2 flex-wrap">
              <div className="flex gap-2">
                <input ref={mobileCameraInputRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => handleInspectionPhotos(e)} />
                <Button type="button" variant="outline" className="rounded-2xl" onClick={() => mobileCameraInputRef.current?.click()}>
                  <Camera className="h-4 w-4 mr-2" />Use Mobile Camera
                </Button>
              </div>
              <Dialog>
                <DialogTrigger asChild>
                  <Button className="rounded-2xl" disabled={!canEditCloud || isLoading}>
                    <Plus className="h-4 w-4 mr-2" />Add Inspection
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-2xl rounded-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader><DialogTitle>New Inspection</DialogTitle></DialogHeader>
                  {!canEditCloud ? (
                    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">Sign in first to save inspection data to the cloud.</div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <Input placeholder="Inspection title" value={inspectionForm.title} onChange={(e) => setInspectionForm({ ...inspectionForm, title: e.target.value })} />
                      <Input placeholder="Area / location" value={inspectionForm.area} onChange={(e) => setInspectionForm({ ...inspectionForm, area: e.target.value })} />
                      <Input placeholder="Inspector name" value={inspectionForm.inspector} onChange={(e) => setInspectionForm({ ...inspectionForm, inspector: e.target.value })} />
                      <Input type="date" value={inspectionForm.inspection_date} onChange={(e) => setInspectionForm({ ...inspectionForm, inspection_date: e.target.value })} />
                      <Select value={inspectionForm.status} onValueChange={(value) => setInspectionForm({ ...inspectionForm, status: value })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Open">Open</SelectItem>
                          <SelectItem value="In Progress">In Progress</SelectItem>
                          <SelectItem value="Closed">Closed</SelectItem>
                        </SelectContent>
                      </Select>
                      <Select value={inspectionForm.priority} onValueChange={(value) => setInspectionForm({ ...inspectionForm, priority: value })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="High">High</SelectItem>
                          <SelectItem value="Medium">Medium</SelectItem>
                          <SelectItem value="Low">Low</SelectItem>
                        </SelectContent>
                      </Select>
                      <div className="md:col-span-2">
                        <Textarea placeholder="Findings / remarks" value={inspectionForm.findings} onChange={(e) => setInspectionForm({ ...inspectionForm, findings: e.target.value })} />
                      </div>
                      <PhotoPicker photos={inspectionForm.photos} onAddPhotos={(e) => handleInspectionPhotos(e)} onRemovePhoto={(index) => removeInspectionPhoto(index)} inputRef={inspectionPhotoInputRef} />
                      <div className="md:col-span-2 flex justify-end"><Button onClick={addInspection} className="rounded-2xl">Save Inspection</Button></div>
                    </div>
                  )}
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {filteredInspections.map((item) => (
                <motion.div key={item.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
                  <Card className="rounded-2xl shadow-sm border-slate-200 h-full">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <CardTitle className="text-lg">{item.title}</CardTitle>
                          <p className="text-sm text-slate-500 mt-1">{item.area} • Inspector: {item.inspector}</p>
                          <p className="text-xs text-slate-400 mt-1">Created by: {item.created_by_name || "—"}</p>
                          <p className="text-xs text-slate-400 mt-1">Assigned to: {item.assigned_to_name || "—"}</p>
                        </div>
                        <div className="flex gap-2 flex-wrap justify-end">
                          <Badge className={statusBadge(item.status)}>{item.status}</Badge>
                          <Badge className={priorityBadge(item.priority)}>{item.priority}</Badge>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="text-sm text-slate-600">Date: <span className="font-medium text-slate-900">{item.inspection_date}</span></div>
                      <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-700 border border-slate-100">{item.findings || "No remarks added."}</div>

                      {item.photos?.length > 0 ? (
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 text-sm text-slate-600"><ImageIcon className="h-4 w-4" />{item.photos.length} photo{item.photos.length > 1 ? "s" : ""} attached</div>
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                            {item.photos.map((photo, index) => (
                              <div key={`${item.id}-${index}`} className="rounded-2xl overflow-hidden border bg-white">
                                <img src={photo.url} alt={photo.name} className="h-28 w-full object-cover" />
                                <div className="p-2 text-[11px] text-slate-600 truncate">{photo.name}</div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="rounded-2xl border border-dashed border-slate-200 p-4 text-sm text-slate-500">No photos attached to this inspection.</div>
                      )}

                      <div className="flex justify-end gap-2 flex-wrap">
                        <Button variant="outline" className="rounded-2xl" onClick={() => cycleInspectionStatus(item.id, item.status)} disabled={!canEditCloud}>
                          Change Status
                        </Button>
                        <Button variant="outline" className="rounded-2xl" onClick={() => openEditInspection(item)} disabled={!canEditCloud}>
                          <Pencil className="h-4 w-4 mr-2" />Edit
                        </Button>
                        <Button variant="outline" className="rounded-2xl" onClick={() => deleteInspection(item.id, item.photos)} disabled={!canEditCloud}>
                          <Trash2 className="h-4 w-4 mr-2" />Delete
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="activities" className="space-y-4">
            <div className="flex justify-end">
              <Dialog>
                <DialogTrigger asChild>
                  <Button className="rounded-2xl" disabled={!canEditCloud || isLoading}><Plus className="h-4 w-4 mr-2" />Add Activity</Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-xl rounded-2xl">
                  <DialogHeader><DialogTitle>New Activity</DialogTitle></DialogHeader>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <Input placeholder="Task / activity" value={activityForm.task} onChange={(e) => setActivityForm({ ...activityForm, task: e.target.value })} />
                    <Input placeholder="Owner" value={activityForm.owner} onChange={(e) => setActivityForm({ ...activityForm, owner: e.target.value })} />
                    <Input type="date" value={activityForm.due_date} onChange={(e) => setActivityForm({ ...activityForm, due_date: e.target.value })} />
                    <Select value={activityForm.category} onValueChange={(value) => setActivityForm({ ...activityForm, category: value })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Quality">Quality</SelectItem>
                        <SelectItem value="Welding">Welding</SelectItem>
                        <SelectItem value="Production">Production</SelectItem>
                        <SelectItem value="Reporting">Reporting</SelectItem>
                        <SelectItem value="Safety">Safety</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select value={activityForm.status} onValueChange={(value) => setActivityForm({ ...activityForm, status: value })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Pending">Pending</SelectItem>
                        <SelectItem value="Ongoing">Ongoing</SelectItem>
                        <SelectItem value="Completed">Completed</SelectItem>
                      </SelectContent>
                    </Select>
                    <div className="flex items-center gap-3 rounded-xl border px-3"><Checkbox checked={activityForm.done} onCheckedChange={(checked) => setActivityForm({ ...activityForm, done: !!checked })} /><span className="text-sm text-slate-600">Mark complete</span></div>
                    <div className="md:col-span-2"><Textarea placeholder="Notes / action details" value={activityForm.notes} onChange={(e) => setActivityForm({ ...activityForm, notes: e.target.value })} /></div>
                    <div className="md:col-span-2 flex justify-end"><Button onClick={addActivity} className="rounded-2xl">Save Activity</Button></div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <div className="space-y-4">
              {filteredActivities.map((item) => (
                <motion.div key={item.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
                  <Card className="rounded-2xl shadow-sm border-slate-200">
                    <CardContent className="p-5">
                      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                        <div className="space-y-2">
                          <div className="flex items-center gap-3 flex-wrap">
                            <h3 className={`text-lg font-semibold ${item.done ? "line-through text-slate-400" : "text-slate-900"}`}>{item.task}</h3>
                            <Badge className={statusBadge(item.status)}>{item.status}</Badge>
                            <Badge variant="outline">{item.category}</Badge>
                          </div>
                          <p className="text-sm text-slate-500">Owner: {item.owner} • Due: {item.due_date}</p>
                          <p className="text-sm text-slate-700">{item.notes || "No notes added."}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-2 rounded-xl border px-3 py-2 bg-white">
                            <Checkbox checked={item.done} onCheckedChange={() => toggleActivityDone(item.id, item.done)} disabled={!canEditCloud} />
                            <span className="text-sm text-slate-600">Done</span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            <DailyReportCard inspections={inspections} activities={activities} reportDate={reportDate} />
          </TabsContent>

          <TabsContent value="profile" className="space-y-4">
            <Card className="rounded-2xl shadow-sm border-slate-200">
              <CardContent className="p-5 flex flex-col md:flex-row md:items-center gap-3 md:justify-between">
                <div>
                  <p className="text-sm text-slate-500">Daily report date</p>
                  <p className="font-semibold text-slate-900">Generate inspection and activity summary by date</p>
                </div>
                <div className="flex gap-2 items-center">
                  <Input type="date" value={reportDate} onChange={(e) => setReportDate(e.target.value)} className="rounded-2xl" />
                </div>
              </CardContent>
            </Card>
            <ProfileCard session={session} profileForm={profileForm} setProfileForm={setProfileForm} onSave={saveUserProfile} isLoading={isLoading} />
          </TabsContent>

          <TabsContent value="setup" className="space-y-4">
            <SetupChecklist />
            <Card className="rounded-2xl shadow-sm border-slate-200">
              <CardHeader>
                <CardTitle className="text-lg">Android / iOS Build Notes</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-slate-600">
                <div className="rounded-2xl border p-4 bg-slate-50">After deploying online, add Capacitor and build Android and iOS from the same app.</div>
                <div className="rounded-2xl border p-4 bg-black text-green-300 overflow-auto">
                  <pre className="text-xs whitespace-pre-wrap">{`npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios
npx cap init InspectionManager com.inspection.manager
npm run build
npx cap add android
npx cap add ios
npx cap sync
npx cap open android
npx cap open ios`}</pre>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline">Camera upload ready</Badge>
                  <Badge variant="outline">Shared login ready</Badge>
                  <Badge variant="outline">Realtime sync ready</Badge>
                  <Badge variant="outline">Vercel deploy ready</Badge>
                  <Badge variant="outline">Android ready</Badge>
                  <Badge variant="outline">iOS ready</Badge>
                  <Badge variant="outline">Profile ready</Badge>
                  <Badge variant="outline">Excel export lazy-loaded</Badge>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <EditInspectionDialog
          open={editOpen}
          onOpenChange={setEditOpen}
          editForm={editForm}
          setEditForm={setEditForm}
          onSave={saveEditedInspection}
          onAddPhotos={(e) => handleInspectionPhotos(e, true)}
          onRemovePhoto={(index) => removeInspectionPhoto(index, true)}
          inputRef={editPhotoInputRef}
        />

        <Separator />
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 text-sm text-slate-500">
          <div>Tip: in cloud mode, every signed-in user can see the same inspection data and photo records.</div>
          <div className="flex gap-2 flex-wrap">
            <Button variant="outline" className="rounded-2xl" onClick={() => exportCsv("activities.csv", activities.map((a) => ({ ...a })))}>
              <Download className="h-4 w-4 mr-2" />Export Activities CSV
            </Button>
            {supabase && <Button variant="outline" className="rounded-2xl" onClick={() => loadCloudData()}><RefreshCw className="h-4 w-4 mr-2" />Sync Now</Button>}
          </div>
        </div>
      </div>
    </div>
  );
}
