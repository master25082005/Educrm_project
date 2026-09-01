"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import EduSelect from "@/components/ui/EduSelect";
import {
  ChevronLeft,
  Building2,
  Check,
  Loader2,
  UploadCloud,
  X,
  Hash,
  User,
  CreditCard,
  Mail,
  Phone,
  Globe,
  MapPin,
  GraduationCap,
  Users,
  Trash2,
  Save,
  Calendar,
} from "lucide-react";

// ─── Location data ────────────────────────────────────────────────────────────
const COUNTRIES = [
  { value: "India", label: "India" },
  { value: "United States", label: "United States" },
  { value: "United Kingdom", label: "United Kingdom" },
  { value: "Canada", label: "Canada" },
  { value: "Australia", label: "Australia" },
  { value: "Singapore", label: "Singapore" },
  { value: "UAE", label: "UAE" },
];

const STATES_MAP: Record<string, Record<string, string[]>> = {
  India: {
    "Andaman and Nicobar Islands": ["North and Middle Andaman","South Andaman","Nicobar"],
    "Andhra Pradesh": ["Visakhapatnam","Vijayawada","Guntur","Nellore","Kurnool","Kakinada","Tirupati","Rajamahendravaram","Kadapa","Anantapur"],
    "Arunachal Pradesh": ["Itanagar","Naharlagun","Pasighat","Namsai","Ziro"],
    "Assam": ["Guwahati","Silchar","Dibrugarh","Jorhat","Nagaon","Tinsukia","Tezpur"],
    "Bihar": ["Patna","Gaya","Bhagalpur","Muzaffarpur","Purnia","Darbhanga","Bihar Sharif"],
    "Chandigarh": ["Chandigarh"],
    "Chhattisgarh": ["Raipur","Bhilai","Bilaspur","Korba","Rajnandgaon","Jagdalpur"],
    "Dadra and Nagar Haveli and Daman and Diu": ["Dadra and Nagar Haveli","Daman","Diu"],
    "Delhi": ["Central Delhi","East Delhi","New Delhi","North Delhi","North East Delhi","South Delhi","West Delhi"],
    "Goa": ["North Goa","South Goa"],
    "Gujarat": ["Ahmedabad","Surat","Vadodara","Rajkot","Bhavnagar","Jamnagar","Gandhinagar"],
    "Haryana": ["Faridabad","Gurugram","Panipat","Ambala","Yamunanagar","Rohtak","Hisar","Karnal"],
    "Himachal Pradesh": ["Shimla","Dharamshala","Solan","Mandi","Bilaspur","Kullu"],
    "Jammu and Kashmir": ["Srinagar","Jammu","Anantnag","Baramulla","Kathua"],
    "Jharkhand": ["Ranchi","Jamshedpur","Dhanbad","Bokaro Steel City","Deoghar"],
    "Karnataka": ["Bengaluru","Mysuru","Hubballi-Dharwad","Mangaluru","Belagavi","Davanagere","Tumakuru"],
    "Kerala": ["Thiruvananthapuram","Kochi","Kozhikode","Thrissur","Kollam","Alappuzha","Palakkad","Kottayam","Kannur"],
    "Ladakh": ["Leh","Kargil"],
    "Lakshadweep": ["Lakshadweep"],
    "Madhya Pradesh": ["Indore","Bhopal","Jabalpur","Gwalior","Ujjain","Sagar","Dewas","Satna"],
    "Maharashtra": ["Mumbai","Pune","Nagpur","Thane","Pimpri-Chinchwad","Nashik","Aurangabad","Navi Mumbai","Solapur","Kolhapur"],
    "Manipur": ["Imphal East","Imphal West","Churachandpur","Thoubal"],
    "Meghalaya": ["East Khasi Hills","West Khasi Hills","Ri Bhoi"],
    "Mizoram": ["Aizawl","Lunglei","Saiha","Champhai"],
    "Nagaland": ["Dimapur","Kohima","Mokokchung"],
    "Odisha": ["Bhubaneswar","Cuttack","Rourkela","Berhampur","Sambalpur","Puri","Balasore"],
    "Puducherry": ["Puducherry","Karaikal","Mahe","Yanam"],
    "Punjab": ["Ludhiana","Amritsar","Jalandhar","Patiala","Bathinda","Mohali","Hoshiarpur"],
    "Rajasthan": ["Jaipur","Jodhpur","Kota","Bikaner","Ajmer","Udaipur","Bhilwara","Alwar"],
    "Sikkim": ["East Sikkim","West Sikkim","North Sikkim","South Sikkim"],
    "Tamil Nadu": ["Chennai","Coimbatore","Madurai","Tiruchirappalli","Salem","Tirunelveli","Erode","Vellore","Thoothukudi","Dindigul","Thanjavur","Nagercoil","Kanchipuram","Tiruppur","Cuddalore"],
    "Telangana": ["Hyderabad","Warangal","Nizamabad","Karimnagar","Ramagundam","Khammam","Mahbubnagar"],
    "Tripura": ["West Tripura","East Tripura","North Tripura","South Tripura"],
    "Uttar Pradesh": ["Lucknow","Kanpur","Ghaziabad","Agra","Meerut","Varanasi","Prayagraj","Bareilly","Aligarh","Moradabad","Noida","Gorakhpur"],
    "Uttarakhand": ["Dehradun","Haridwar","Haldwani","Roorkee","Rudrapur","Kashipur","Rishikesh"],
    "West Bengal": ["Kolkata","Howrah","Darjeeling","Siliguri","Asansol","Durgapur","Bardhaman","Malda","Kharagpur"],
  },
  "United States": {
    "California": ["Los Angeles","San Francisco","San Diego","San Jose","Sacramento"],
    "New York": ["New York City","Buffalo","Rochester","Syracuse","Albany"],
    "Texas": ["Houston","San Antonio","Dallas","Austin","Fort Worth"],
    "Florida": ["Miami","Orlando","Tampa","Jacksonville","Tallahassee"],
    "Illinois": ["Chicago","Aurora","Naperville","Joliet","Rockford"],
    "Washington": ["Seattle","Spokane","Tacoma","Vancouver","Bellevue"],
    "Georgia": ["Atlanta","Augusta","Columbus","Savannah","Athens"],
  },
  "United Kingdom": {
    "England": ["London","Manchester","Birmingham","Leeds","Liverpool","Bristol","Sheffield"],
    "Scotland": ["Edinburgh","Glasgow","Aberdeen","Dundee","Inverness"],
    "Wales": ["Cardiff","Swansea","Newport","Wrexham"],
    "Northern Ireland": ["Belfast","Derry","Lisburn","Newry"],
  },
  "Canada": {
    "Ontario": ["Toronto","Ottawa","Mississauga","Hamilton","London"],
    "British Columbia": ["Vancouver","Victoria","Burnaby","Richmond","Kelowna"],
    "Quebec": ["Montreal","Quebec City","Laval","Gatineau"],
    "Alberta": ["Calgary","Edmonton","Red Deer","Lethbridge"],
  },
  "Australia": {
    "New South Wales": ["Sydney","Newcastle","Wollongong","Central Coast"],
    "Victoria": ["Melbourne","Geelong","Ballarat","Bendigo"],
    "Queensland": ["Brisbane","Gold Coast","Sunshine Coast","Townsville"],
    "Western Australia": ["Perth","Fremantle","Mandurah","Bunbury"],
    "South Australia": ["Adelaide","Mount Gambier","Whyalla"],
  },
  "Singapore": {
    "Central Region": ["Bishan","Bukit Merah","Geylang","Kallang","Marina Bay","Toa Payoh"],
    "East Region": ["Bedok","Pasir Ris","Tampines"],
    "North Region": ["Mandai","Sembawang","Woodlands","Yishun"],
    "West Region": ["Bukit Batok","Clementi","Jurong East","Jurong West"],
  },
  "UAE": {
    "Dubai": ["Deira","Bur Dubai","Jumeirah","Al Barsha","Downtown Dubai"],
    "Abu Dhabi": ["Abu Dhabi City","Al Ain","Khalifa City","Yas Island"],
    "Sharjah": ["Sharjah City","Khor Fakkan","Kalba"],
    "Ajman": ["Ajman City"],
    "Ras Al Khaimah": ["Ras Al Khaimah City","Al Nakheel"],
  },
};

const PLAN_OPTIONS    = [{ value: "Standard", label: "Standard" }, { value: "Premium", label: "Premium" }, { value: "Enterprise", label: "Enterprise" }];
const STATUS_OPTIONS  = [{ value: "Active",   label: "Active" },   { value: "Inactive", label: "Inactive" }];

// ─── Shared input classes ─────────────────────────────────────────────────────
const INPUT_CLS =
  "w-full h-[42px] bg-white border rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-colors border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]";
const INPUT_ERR_CLS =
  "w-full h-[42px] bg-white border rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-colors border-rose-500 focus:ring-rose-500/20 focus:border-rose-500";
const INPUT_READONLY_CLS =
  "w-full h-[42px] bg-slate-50 border border-slate-200 rounded-xl px-3.5 text-[14px] text-slate-500 cursor-not-allowed select-none flex items-center";
const TEXTAREA_CLS =
  "w-full bg-white border rounded-xl px-3.5 py-2.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-colors resize-none border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]";

function Field({ label, required, error, readonly, hint, children }: {
  label: string; required?: boolean; error?: string; readonly?: boolean; hint?: string; children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center gap-2">
        <label className="text-[13px] font-semibold text-slate-700">
          {label}{required && <span className="text-rose-500 ml-0.5">*</span>}
        </label>
        {readonly && <span className="text-[9px] bg-slate-100 text-slate-400 font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wide">Read-only</span>}
      </div>
      {children}
      {hint && !error && <span className="text-[10px] text-slate-400 font-medium">{hint}</span>}
      {error && <span className="text-rose-500 text-[10px] font-bold">{error}</span>}
    </div>
  );
}

function ReviewRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between items-start border-b border-slate-100 pb-2">
      <span className="text-slate-400 text-[13px] font-semibold shrink-0 mr-4">{label}</span>
      <span className="text-slate-800 font-bold text-[13px] text-right">{value || <span className="text-slate-400 font-normal italic">Not entered</span>}</span>
    </div>
  );
}

function LogoSection({ existingUrl, preview, onFileSelect, onRemove }: {
  existingUrl: string | null; preview: string | null;
  onFileSelect: (f: File) => void; onRemove: () => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const displaySrc = preview || existingUrl;
  const validate = (file: File) => {
    if (!["image/png","image/jpeg","image/jpg"].includes(file.type)) { alert("Only PNG, JPG, JPEG allowed."); return; }
    if (file.size > 5 * 1024 * 1024) { alert("Image must be under 5 MB."); return; }
    onFileSelect(file);
  };
  return (
    <div className="flex items-center gap-4 bg-slate-50/50 p-3 rounded-xl border border-slate-150">
      <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center flex-shrink-0 cursor-pointer group" onClick={() => ref.current?.click()}>
        {displaySrc ? <img src={displaySrc} alt="Logo" className="w-full h-full object-cover" /> : <UploadCloud className="w-6 h-6 text-slate-400" />}
        <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-[9px] font-bold">Upload</div>
        <input ref={ref} type="file" accept="image/png,image/jpeg,image/jpg" className="absolute inset-0 opacity-0 cursor-pointer" onChange={e => { const f = e.target.files?.[0]; if (f) validate(f); e.target.value = ""; }} />
      </div>
      <div className="leading-tight">
        <p className="text-slate-800 font-extrabold text-[12px]">Institute Logo</p>
        <p className="text-slate-400 font-semibold text-[10px] mt-0.5">PNG, JPG up to 5 MB. Click to upload or replace.</p>
        {displaySrc && (
          <button type="button" onClick={onRemove} className="text-rose-500 font-bold text-[9px] hover:underline mt-1 block">
            Remove Logo
          </button>
        )}
      </div>
    </div>
  );
}

interface Toast { id: number; message: string; type: "success" | "warning" | "info"; }

function DeleteModal({ name, onConfirm, onCancel }: { name: string; onConfirm: () => void; onCancel: () => void }) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") onCancel(); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onCancel]);
  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]" onClick={onCancel} />
      <div className="relative z-10 bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-start gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-red-50 border border-red-100 flex items-center justify-center flex-shrink-0">
            <Trash2 className="w-5 h-5 text-red-500" />
          </div>
          <div>
            <h3 className="text-[15px] font-black text-slate-900">Delete Institute?</h3>
            <p className="text-[12px] text-slate-500 mt-0.5">Permanently delete <strong className="text-slate-800">{name}</strong>. This cannot be undone.</p>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
          <button type="button" onClick={onCancel} className="h-9 px-4 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[12px] font-semibold rounded-xl transition-colors">Cancel</button>
          <button type="button" onClick={onConfirm} className="h-9 px-4 bg-red-600 hover:bg-red-700 text-white text-[12px] font-bold rounded-xl shadow-sm transition-colors">Yes, Delete</button>
        </div>
      </div>
    </div>
  );
}

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────
export default function EditInstitutePage() {
  const params = useParams();
  const router = useRouter();
  const id     = params.id as string;

  // ── Loading / data ─────────────────────────────────────────────────────────
  const [loading,   setLoading]   = useState(true);
  const [saving,    setSaving]    = useState(false);
  const [deleting,  setDeleting]  = useState(false);
  const [notFound,  setNotFound]  = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // ── Read-only fields ────────────────────────────────────────────────────────
  const [code,      setCode]      = useState("");
  const [createdOn, setCreatedOn] = useState("");

  // ── Wizard state ────────────────────────────────────────────────────────────
  const [step, setStep]            = useState(1);
  const [completedSteps, setCompleted] = useState<Record<number,boolean>>({});

  // ── Toasts ─────────────────────────────────────────────────────────────────
  const [toasts, setToasts] = useState<Toast[]>([]);
  const addToast = (message: string, type: Toast["type"] = "success") => {
    const id = Date.now();
    setToasts(p => [...p, { id, message, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3000);
  };

  // ── Editable fields ─────────────────────────────────────────────────────────
  const [name,          setName]          = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [plan,          setPlan]          = useState("");
  const [status,        setStatus]        = useState("");
  const [email,         setEmail]         = useState("");
  const [phone,         setPhone]         = useState("");
  const [website,       setWebsite]       = useState("");
  const [address,       setAddress]       = useState("");
  const [country,       setCountry]       = useState("");
  const [state,         setState]         = useState("");
  const [city,          setCity]          = useState("");
  const [pincode,       setPincode]       = useState("");
  const [students,      setStudents]      = useState("0");
  const [usersCount,    setUsersCount]    = useState("0");

  // ── Logo ─────────────────────────────────────────────────────────────────────
  const [existingLogoUrl, setExistingLogoUrl] = useState<string|null>(null);
  const [logoFile,        setLogoFile]        = useState<File|null>(null);
  const [logoPreview,     setLogoPreview]     = useState<string|null>(null);
  const [removeExisting,  setRemoveExisting]  = useState(false);

  // ── Errors ──────────────────────────────────────────────────────────────────
  const [errors, setErrors] = useState<Record<string,string>>({});
  const clearErr = (k: string) => setErrors(p => { const c = {...p}; delete c[k]; return c; });

  // ── Location ─────────────────────────────────────────────────────────────────
  const stateOptions = country ? Object.keys(STATES_MAP[country] || {}).map(s => ({ value: s, label: s })) : [];
  const cityOptions  = country && state && STATES_MAP[country]?.[state] ? STATES_MAP[country][state].map(c => ({ value: c, label: c })) : [];
  const onCountryChange = (v: string) => { setCountry(v); setState(""); setCity(""); clearErr("country"); };
  const onStateChange   = (v: string) => { setState(v);   setCity(""); clearErr("state"); };

  // ── Logo handlers ─────────────────────────────────────────────────────────
  const onLogoSelect = (file: File) => {
    setLogoFile(file); setRemoveExisting(false);
    const r = new FileReader();
    r.onload = e => setLogoPreview(e.target?.result as string);
    r.readAsDataURL(file);
  };
  const onLogoRemove = () => { setLogoFile(null); setLogoPreview(null); setExistingLogoUrl(null); setRemoveExisting(true); };

  // ── Fetch institute ───────────────────────────────────────────────────────
  useEffect(() => {
    async function load() {
      if (!id) { setNotFound(true); setLoading(false); return; }
      try {
        let { data, error } = await supabase.from("institutes").select("*").eq("id", id).maybeSingle();
        if (!data) {
          const r2 = await supabase.from("institutes").select("*").eq("code", id).maybeSingle();
          data  = r2.data;
          error = r2.error;
        }
        if (error || !data) { setNotFound(true); setLoading(false); return; }

        // Read-only
        setCode(data.code ?? "");
        setCreatedOn(data.created_at ? new Date(data.created_at).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) : "—");

        // Editable
        setName(data.name ?? "");
        setContactPerson(data.contact_person ?? "");
        setPlan(data.plan_name ?? "");
        setStatus(data.status ?? "Active");
        setEmail(data.email ?? "");
        setPhone(data.phone ?? "");
        setWebsite(data.website ?? "");
        setAddress(data.address ?? "");
        setCountry(data.country ?? "");
        setState(data.state ?? "");
        setCity(data.city ?? "");
        setPincode(data.pincode ?? "");
        setStudents(data.students != null ? String(data.students) : "0");
        setUsersCount(data.users_count != null ? String(data.users_count) : "0");
        setExistingLogoUrl(data.logo_url ?? null);
      } catch (err) {
        console.warn("Error loading institute:", err);
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  // ── Step validators ───────────────────────────────────────────────────────
  const validateStep1 = (): boolean => {
    const e: Record<string,string> = {};
    if (!name.trim())          e.name          = "Institute name is required.";
    if (!contactPerson.trim()) e.contactPerson = "Contact person is required.";
    if (!plan)                 e.plan          = "Please select a plan.";
    if (!status)               e.status        = "Please select a status.";
    setErrors(p => ({ ...p, ...e }));
    return Object.keys(e).length === 0;
  };
  const validateStep2 = (): boolean => {
    const e: Record<string,string> = {};
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = "Invalid email address.";
    if (website && !/^(https?:\/\/|www\.).+/.test(website))  e.website = "Enter a valid URL.";
    if (!country) e.country = "Country is required.";
    if (!state)   e.state   = "State is required.";
    if (!city)    e.city    = "City is required.";
    if (!pincode.trim()) e.pincode = "Pincode is required.";
    setErrors(p => ({ ...p, ...e }));
    return Object.keys(e).length === 0;
  };
  const validateStep3 = (): boolean => {
    const e: Record<string,string> = {};
    const s = parseInt(students, 10);
    const u = parseInt(usersCount, 10);
    if (isNaN(s) || s < 0) e.students   = "Must be a non-negative integer.";
    if (isNaN(u) || u < 0) e.usersCount = "Must be a non-negative integer.";
    setErrors(p => ({ ...p, ...e }));
    return Object.keys(e).length === 0;
  };

  // ── Navigation ─────────────────────────────────────────────────────────────
  const goNext = () => {
    if (step === 1 && !validateStep1()) return;
    if (step === 2 && !validateStep2()) return;
    if (step === 3 && !validateStep3()) return;
    setCompleted(p => ({ ...p, [step]: true }));
    setStep(s => Math.min(s + 1, 4));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const goPrev = () => { setStep(s => Math.max(s - 1, 1)); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const goToStep = (n: number) => { if (n <= step) { setStep(n); window.scrollTo({ top: 0, behavior: "smooth" }); } };

  // ── Save ────────────────────────────────────────────────────────────────────
  const handleSave = async () => {
    setSaving(true);
    try {
      let logoUrl: string | null = existingLogoUrl;
      if (logoFile) {
        const ext  = logoFile.name.split(".").pop();
        const path = `${code}-${Date.now()}.${ext}`;
        const { data: up, error: ue } = await supabase.storage.from("institute-logos").upload(path, logoFile, { upsert: true, contentType: logoFile.type });
        if (!ue && up) {
          const { data: ud } = supabase.storage.from("institute-logos").getPublicUrl(up.path);
          logoUrl = ud?.publicUrl ?? null;
        } else {
          console.warn("Logo upload failed:", ue?.message);
        }
      } else if (removeExisting) {
        logoUrl = null;
      }

      const { error: ue2 } = await supabase.from("institutes").update({
        name:           name.trim(),
        contact_person: contactPerson.trim(),
        plan_name:      plan,
        status,
        email:          email.trim()   || null,
        phone:          phone.trim()   || null,
        address:        address.trim() || null,
        website:        website.trim() || null,
        country:        country        || null,
        state:          state          || null,
        city:           city           || null,
        pincode:        pincode.trim() || null,
        logo_url:       logoUrl,
        students:       parseInt(students,   10) || 0,
        users_count:    parseInt(usersCount, 10) || 0,
        // NOTE: code and created_at are NEVER sent
      }).eq("id", id);

      if (ue2) { addToast(`Error: ${ue2.message}`, "warning"); } else {
        addToast("Institute updated successfully!", "success");
        setTimeout(() => router.push("/super-admin/institutes"), 1400);
      }
    } catch (err: any) {
      addToast("Unexpected error occurred.", "warning");
    } finally {
      setSaving(false);
    }
  };

  // ── Delete ──────────────────────────────────────────────────────────────────
  const handleDelete = async () => {
    setDeleting(true);
    try {
      const { error } = await supabase.from("institutes").delete().eq("id", id);
      if (error) { addToast(`Failed to delete: ${error.message}`, "warning"); setShowDeleteModal(false); }
      else { addToast("Institute deleted.", "warning"); setTimeout(() => router.push("/super-admin/institutes"), 1200); }
    } catch { addToast("Unexpected error during deletion.", "warning"); setShowDeleteModal(false); }
    finally { setDeleting(false); }
  };

  // ── Progress steps ─────────────────────────────────────────────────────────
  const step1Done = !!name.trim() && !!contactPerson.trim() && !!plan && !!status;
  const step2Done = !!country && !!state && !!city && !!pincode.trim();
  const step3Done = true;
  const STEPS = [
    { num: 1, label: "General Information", done: completedSteps[1] && step1Done },
    { num: 2, label: "Contact & Location",  done: completedSteps[2] && step2Done },
    { num: 3, label: "Configuration",       done: completedSteps[3] && step3Done },
    { num: 4, label: "Review Changes",      done: false },
  ];

  const displayLogo = logoPreview || existingLogoUrl;

  // ─── Loading ────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="flex items-center gap-2 text-slate-500 text-[13px] font-medium">
          <Loader2 className="w-4 h-4 animate-spin text-violet-500" />
          Loading institute details...
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="max-w-4xl mx-auto p-6 flex flex-col items-center justify-center h-64 gap-3">
        <Building2 className="w-8 h-8 text-slate-300" />
        <p className="text-[13px] text-slate-500 font-medium">Institute not found.</p>
        <Link href="/super-admin/institutes" className="text-[12px] text-[#613AF5] font-semibold hover:underline">← Back to Institutes</Link>
      </div>
    );
  }

  // ─── RENDER ─────────────────────────────────────────────────────────────────
  return (
    <div className="flex-1 bg-slate-50/40 flex flex-col relative font-sans min-h-screen">
      {showDeleteModal && <DeleteModal name={name} onConfirm={handleDelete} onCancel={() => !deleting && setShowDeleteModal(false)} />}

      {/* Toasts */}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2">
        {toasts.map(t => (
          <div key={t.id} className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-md text-white font-medium border text-[13px] ${t.type === "success" ? "bg-emerald-600 border-emerald-500" : t.type === "warning" ? "bg-rose-500 border-rose-400" : "bg-blue-600 border-blue-500"}`}>
            {t.type === "success" && <Check className="w-4 h-4 flex-shrink-0" />}
            <span>{t.message}</span>
          </div>
        ))}
      </div>

      {/* Workspace */}
      <div className="max-w-4xl mx-auto w-full flex flex-col gap-4 p-4 lg:p-6 text-[13px] text-slate-700">

        {/* Header */}
        <div className="flex justify-between items-start flex-shrink-0 mb-2">
          <div>
            <div className="flex items-center gap-1.5 text-slate-400 font-bold text-[9px] uppercase tracking-wider">
              <Link href="/super-admin/institutes" className="hover:text-[#613AF5] transition-colors">Institutes</Link>
              <span>&gt;</span>
              <span className="text-slate-500 font-extrabold truncate max-w-[160px] sm:max-w-none">{name || "Edit Institute"}</span>
            </div>
            <h1 className="text-[20px] font-bold text-slate-800 leading-none mt-1">Edit Institute</h1>
            <p className="text-[12px] text-slate-400 font-semibold mt-1 tracking-wide">
              {step === 4 ? "Review your changes before saving the institute." : "Update and manage this institute's information."}
            </p>
          </div>
          <div className="flex items-center gap-2 mt-1">
            <button type="button" onClick={() => setShowDeleteModal(true)} disabled={deleting || saving}
              className="h-9 px-3 flex items-center gap-1.5 border border-red-200 text-red-600 bg-red-50 hover:bg-red-100 rounded-xl text-[12px] font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Delete</span>
            </button>
            <Link href="/super-admin/institutes"
              className="h-9 px-4 flex items-center gap-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-xl text-[12px] font-semibold transition-colors">
              <X className="w-3.5 h-3.5" />
              Cancel
            </Link>
          </div>
        </div>

        {/* Progress bar */}
        <div className="flex items-center justify-between w-full mb-2 bg-white border border-slate-200/60 p-4 rounded-xl shadow-xs">
          {STEPS.map((s, idx, arr) => (
            <React.Fragment key={s.num}>
              <div
                onClick={() => goToStep(s.num)}
                className={`flex items-center gap-2 text-left ${s.num <= step ? "cursor-pointer hover:opacity-80" : "cursor-default"}`}
              >
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-[12px] font-bold border transition-colors ${
                  step === s.num ? "bg-[#613AF5] text-white border-[#613AF5]"
                    : s.done       ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                    : "bg-slate-50 text-slate-400 border-slate-200"
                }`}>
                  {s.done ? "✓" : s.num}
                </div>
                <span className={`text-[13px] font-semibold hidden sm:inline ${
                  step === s.num ? "text-slate-800"
                    : s.done       ? "text-emerald-600"
                    : "text-slate-400"
                }`}>{s.label}</span>
              </div>
              {idx < arr.length - 1 && (
                <div className={`flex-1 h-0.5 mx-2 md:mx-4 ${s.done ? "bg-emerald-200" : "bg-slate-100"}`} />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Form Card */}
        <div className="bg-white border border-slate-200/60 rounded-2xl p-6 flex flex-col shadow-sm text-[12px] font-bold text-slate-500">

          {/* ── STEP 1: General Information ──────────────────────────────── */}
          {step === 1 && (
            <div className="space-y-6 text-left">
              <div>
                <h3 className="text-[16px] font-bold text-slate-800">1. General Information</h3>
                <p className="text-[12px] text-slate-500 mt-1 font-semibold">Review and update the basic information for this institute.</p>
              </div>

              {/* Read-only info bar */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Institute Code</p>
                  <div className="flex items-center gap-2">
                    <Hash className="w-3.5 h-3.5 text-slate-400" />
                    <span className="text-[13px] font-semibold text-slate-600">{code}</span>
                    <span className="ml-auto text-[9px] bg-slate-200 text-slate-500 font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wide">Read-only</span>
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Created On</p>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span className="text-[13px] font-semibold text-slate-600">{createdOn}</span>
                    <span className="ml-auto text-[9px] bg-slate-200 text-slate-500 font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wide">Read-only</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <Field label="Institute Name" required error={errors.name}>
                  <input type="text" value={name} placeholder="Enter institute name"
                    onChange={e => { setName(e.target.value); clearErr("name"); }}
                    className={errors.name ? INPUT_ERR_CLS : INPUT_CLS} />
                </Field>

                <Field label="Contact Person" required error={errors.contactPerson}>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                    <input type="text" value={contactPerson} placeholder="Enter contact person name"
                      onChange={e => { setContactPerson(e.target.value); clearErr("contactPerson"); }}
                      className={`${errors.contactPerson ? INPUT_ERR_CLS : INPUT_CLS} pl-9`} />
                  </div>
                </Field>

                <Field label="Plan" required error={errors.plan}>
                  <EduSelect value={plan} onChange={v => { setPlan(v); clearErr("plan"); }}
                    placeholder="Select plan" options={PLAN_OPTIONS}
                    icon={<CreditCard className="w-3.5 h-3.5" />}
                    error={errors.plan} />
                </Field>

                <Field label="Status" required error={errors.status}>
                  <EduSelect value={status} onChange={v => { setStatus(v); clearErr("status"); }}
                    placeholder="Select status" options={STATUS_OPTIONS}
                    error={errors.status} />
                </Field>
              </div>

              <div className="flex items-center justify-between gap-3 pt-5 border-t border-slate-100 mt-2">
                <Link href="/super-admin/institutes" className="h-10 px-5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-xl text-[13px] shadow-xs cursor-pointer transition-all active:scale-95 flex items-center justify-center">
                  Cancel
                </Link>
                <button type="button" onClick={goNext} className="h-10 px-6 bg-[#613AF5] hover:bg-[#4f2de8] text-white font-semibold rounded-xl text-[13px] shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center cursor-pointer gap-2">
                  Continue <span>→</span>
                </button>
              </div>
            </div>
          )}

          {/* ── STEP 2: Contact & Location ────────────────────────────────── */}
          {step === 2 && (
            <div className="space-y-6 text-left">
              <div>
                <h3 className="text-[16px] font-bold text-slate-800">2. Contact & Location</h3>
                <p className="text-[12px] text-slate-500 mt-1 font-semibold">Update the institute's contact details and location information.</p>
              </div>

              <div>
                <p className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider mb-3">Contact Information</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <Field label="Email" error={errors.email}>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                      <input type="email" value={email} placeholder="Enter institute email"
                        onChange={e => { setEmail(e.target.value); clearErr("email"); }}
                        className={`${errors.email ? INPUT_ERR_CLS : INPUT_CLS} pl-9`} />
                    </div>
                  </Field>
                  <Field label="Phone">
                    <div className="relative">
                      <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                      <input type="text" value={phone} placeholder="Enter phone number"
                        onChange={e => setPhone(e.target.value)}
                        className={`${INPUT_CLS} pl-9`} />
                    </div>
                  </Field>
                  <Field label="Website" error={errors.website}>
                    <div className="relative">
                      <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                      <input type="url" value={website} placeholder="https://example.com"
                        onChange={e => { setWebsite(e.target.value); clearErr("website"); }}
                        className={`${errors.website ? INPUT_ERR_CLS : INPUT_CLS} pl-9`} />
                    </div>
                  </Field>
                  <div className="sm:col-span-2 flex flex-col gap-1.5">
                    <label className="text-[13px] font-semibold text-slate-700">Address</label>
                    <div className="relative">
                      <MapPin className="absolute left-3.5 top-3 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                      <textarea value={address} placeholder="Enter complete address"
                        onChange={e => setAddress(e.target.value)} rows={3}
                        className={`${TEXTAREA_CLS} pl-9`} />
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider mb-3">Location</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <Field label="Country" required error={errors.country}>
                    <EduSelect value={country} onChange={onCountryChange} placeholder="Select country" options={COUNTRIES} searchable error={errors.country} />
                  </Field>
                  <Field label="State" required error={errors.state}>
                    <EduSelect value={state} onChange={onStateChange} placeholder={country ? "Select state" : "Select country first"} options={stateOptions} disabled={!country} searchable error={errors.state} />
                  </Field>
                  <Field label="City" required error={errors.city}>
                    <EduSelect value={city} onChange={v => { setCity(v); clearErr("city"); }} placeholder={state ? "Select city" : "Select state first"} options={cityOptions} disabled={!state} searchable error={errors.city} />
                  </Field>
                  <Field label="Pincode" required error={errors.pincode}>
                    <input type="text" value={pincode} placeholder="Enter pincode" maxLength={10}
                      onChange={e => { setPincode(e.target.value.replace(/\D/g,"")); clearErr("pincode"); }}
                      className={errors.pincode ? INPUT_ERR_CLS : INPUT_CLS} />
                  </Field>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-5 border-t border-slate-100 mt-2">
                <button type="button" onClick={goPrev} className="h-10 px-5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-xl text-[13px] shadow-xs cursor-pointer transition-all active:scale-95 flex items-center justify-center gap-1">
                  <span>←</span> Previous
                </button>
                <button type="button" onClick={goNext} className="h-10 px-6 bg-[#613AF5] hover:bg-[#4f2de8] text-white font-semibold rounded-xl text-[13px] shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center cursor-pointer gap-2">
                  Continue <span>→</span>
                </button>
              </div>
            </div>
          )}

          {/* ── STEP 3: Configuration ──────────────────────────────────────── */}
          {step === 3 && (
            <div className="space-y-6 text-left">
              <div>
                <h3 className="text-[16px] font-bold text-slate-800">3. Institute Configuration</h3>
                <p className="text-[12px] text-slate-500 mt-1 font-semibold">Update institute capacity and branding information.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <Field label="Students" error={errors.students}>
                  <div className="relative">
                    <GraduationCap className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                    <input type="number" min="0" step="1" value={students} placeholder="0"
                      onChange={e => { setStudents(e.target.value); clearErr("students"); }}
                      className={`${errors.students ? INPUT_ERR_CLS : INPUT_CLS} pl-9`} />
                  </div>
                </Field>
                <Field label="Users" error={errors.usersCount}>
                  <div className="relative">
                    <Users className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                    <input type="number" min="0" step="1" value={usersCount} placeholder="0"
                      onChange={e => { setUsersCount(e.target.value); clearErr("usersCount"); }}
                      className={`${errors.usersCount ? INPUT_ERR_CLS : INPUT_CLS} pl-9`} />
                  </div>
                </Field>
              </div>

              <LogoSection existingUrl={existingLogoUrl} preview={logoPreview} onFileSelect={onLogoSelect} onRemove={onLogoRemove} />

              <div className="flex items-center justify-between gap-3 pt-5 border-t border-slate-100 mt-2">
                <button type="button" onClick={goPrev} className="h-10 px-5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-xl text-[13px] shadow-xs cursor-pointer transition-all active:scale-95 flex items-center justify-center gap-1">
                  <span>←</span> Previous
                </button>
                <button type="button" onClick={goNext} className="h-10 px-6 bg-[#613AF5] hover:bg-[#4f2de8] text-white font-semibold rounded-xl text-[13px] shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center cursor-pointer gap-2">
                  Continue <span>→</span>
                </button>
              </div>
            </div>
          )}

          {/* ── STEP 4: Review Changes ────────────────────────────────────── */}
          {step === 4 && (
            <div className="space-y-6 text-left">
              <div>
                <h3 className="text-[16px] font-bold text-slate-800">4. Review Changes</h3>
                <p className="text-[12px] text-slate-500 mt-1 font-semibold">Review your changes before saving the institute.</p>
              </div>

              {/* Identity banner */}
              <div className="flex flex-col items-center py-4 bg-slate-50/50 border border-slate-100 rounded-2xl">
                <div className="w-20 h-20 rounded-2xl border border-slate-200 overflow-hidden flex items-center justify-center shadow-sm bg-white">
                  {displayLogo
                    ? <img src={displayLogo} alt="Logo" className="w-full h-full object-cover" />
                    : <span className="text-3xl font-extrabold text-violet-600">{name ? name.charAt(0).toUpperCase() : "I"}</span>
                  }
                </div>
                <h4 className="text-[15px] font-extrabold text-slate-800 mt-3">{name || "—"}</h4>
                <p className="text-[12px] text-slate-500 mt-0.5 font-mono">{code || "—"}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* General */}
                <div className="bg-slate-50/50 border border-slate-150 rounded-2xl p-5 space-y-3">
                  <h4 className="text-[12px] font-extrabold text-[#613AF5] uppercase tracking-wider border-b border-slate-200 pb-1.5">General Information</h4>
                  <div className="space-y-2">
                    <ReviewRow label="Institute Name"  value={name} />
                    <ReviewRow label="Institute Code"  value={<span className="font-mono text-slate-500">{code}</span>} />
                    <ReviewRow label="Contact Person"  value={contactPerson} />
                    <ReviewRow label="Plan"            value={plan} />
                    <ReviewRow label="Status"          value={status ? <span className={`px-2 py-0.5 rounded-[4px] text-[10px] font-bold border ${status === "Active" ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-red-50 text-red-700 border-red-100"}`}>{status}</span> : null} />
                    <ReviewRow label="Created On"      value={<span className="font-normal text-slate-500">{createdOn}</span>} />
                  </div>
                </div>

                {/* Contact */}
                <div className="bg-slate-50/50 border border-slate-150 rounded-2xl p-5 space-y-3">
                  <h4 className="text-[12px] font-extrabold text-[#613AF5] uppercase tracking-wider border-b border-slate-200 pb-1.5">Contact Information</h4>
                  <div className="space-y-2">
                    <ReviewRow label="Email"   value={email}   />
                    <ReviewRow label="Phone"   value={phone}   />
                    <ReviewRow label="Website" value={website} />
                    <ReviewRow label="Address" value={address} />
                  </div>
                </div>

                {/* Location */}
                <div className="bg-slate-50/50 border border-slate-150 rounded-2xl p-5 space-y-3">
                  <h4 className="text-[12px] font-extrabold text-[#613AF5] uppercase tracking-wider border-b border-slate-200 pb-1.5">Location</h4>
                  <div className="space-y-2">
                    <ReviewRow label="Country" value={country} />
                    <ReviewRow label="State"   value={state}   />
                    <ReviewRow label="City"    value={city}    />
                    <ReviewRow label="Pincode" value={pincode} />
                  </div>
                </div>

                {/* Configuration */}
                <div className="bg-slate-50/50 border border-slate-150 rounded-2xl p-5 space-y-3">
                  <h4 className="text-[12px] font-extrabold text-[#613AF5] uppercase tracking-wider border-b border-slate-200 pb-1.5">Configuration</h4>
                  <div className="space-y-2">
                    <ReviewRow label="Students" value={students} />
                    <ReviewRow label="Users"    value={usersCount} />
                    <ReviewRow label="Logo"     value={displayLogo ? <img src={displayLogo} alt="Logo" className="w-8 h-8 rounded-lg object-cover border border-slate-200" /> : <span className="text-slate-400 font-normal italic">No logo</span>} />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-5 border-t border-slate-100 mt-2">
                <button type="button" onClick={goPrev} className="h-10 px-5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-xl text-[13px] shadow-xs cursor-pointer transition-all active:scale-95 flex items-center justify-center gap-1">
                  <span>←</span> Previous
                </button>
                <button type="button" onClick={handleSave} disabled={saving}
                  className="h-10 px-6 bg-[#613AF5] hover:bg-[#4f2de8] text-white font-semibold rounded-xl text-[13px] shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center cursor-pointer gap-2 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100">
                  {saving ? <><Loader2 className="w-4 h-4 animate-spin" />Saving...</> : <><Save className="w-4 h-4" />Save Changes</>}
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
