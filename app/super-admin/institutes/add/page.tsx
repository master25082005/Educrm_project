"use client";

import React, { useState, useRef, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import EduSelect from "@/components/ui/EduSelect";
import { cn } from "@/lib/utils/cn";
import { createInstituteWithOwnerAction } from "./actions";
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
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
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

// ─── Dropdown options ─────────────────────────────────────────────────────────
const PLAN_OPTIONS = [
  { value: "Standard",   label: "Standard" },
  { value: "Premium",    label: "Premium" },
  { value: "Enterprise", label: "Enterprise" },
];

const STUDENT_CAPACITY_OPTIONS = [
  { value: "50",  label: "50" },
  { value: "150", label: "150" },
  { value: "250", label: "250" },
];

const USER_CAPACITY_OPTIONS = [
  { value: "5",  label: "5" },
  { value: "15", label: "15" },
  { value: "20", label: "20" },
];

// ─── Shared input class (matching Add Admission page) ─────────────────────────
const INPUT_CLS =
  "w-full h-[42px] bg-white border rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-colors border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]";
const INPUT_ERR_CLS =
  "w-full h-[42px] bg-white border rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-colors border-rose-500 focus:ring-rose-500/20 focus:border-rose-500";
const TEXTAREA_CLS =
  "w-full bg-white border rounded-xl px-3.5 py-2.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-colors resize-none border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]";

// ─── Field wrapper ────────────────────────────────────────────────────────────
function Field({ label, required, error, children }: {
  label: string; required?: boolean; error?: string; children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[13px] font-semibold text-slate-700">
        {label}{required && <span className="text-rose-500 ml-0.5">*</span>}
      </label>
      {children}
      {error && <span className="text-rose-500 text-[10px] font-bold">{error}</span>}
    </div>
  );
}

// ─── Review row ───────────────────────────────────────────────────────────────
function ReviewRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between items-start border-b border-slate-100 pb-2">
      <span className="text-slate-400 text-[13px] font-semibold shrink-0 mr-4">{label}</span>
      <span className="text-slate-800 font-bold text-[13px] text-right">{value || <span className="text-slate-400 font-normal italic">Not entered</span>}</span>
    </div>
  );
}

// ─── Logo upload component ────────────────────────────────────────────────────
function LogoUpload({ preview, onFileSelect, onRemove }: {
  preview: string | null;
  onFileSelect: (f: File) => void;
  onRemove: () => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const validate = (file: File) => {
    if (!["image/png","image/jpeg","image/jpg"].includes(file.type)) { alert("Only PNG, JPG, JPEG allowed."); return; }
    if (file.size > 5 * 1024 * 1024) { alert("Image must be under 5 MB."); return; }
    onFileSelect(file);
  };
  return (
    <div className="flex items-center gap-4 bg-slate-50/50 p-3 rounded-xl border border-slate-150">
      <div
        className="relative w-16 h-16 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center flex-shrink-0 cursor-pointer group"
        onClick={() => ref.current?.click()}
      >
        {preview ? (
          <img src={preview} alt="Logo" className="w-full h-full object-cover" />
        ) : (
          <UploadCloud className="w-6 h-6 text-slate-400" />
        )}
        <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-[9px] font-bold">Upload</div>
        <input ref={ref} type="file" accept="image/png,image/jpeg,image/jpg" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => { const f = e.target.files?.[0]; if (f) validate(f); e.target.value = ""; }} />
      </div>
      <div className="leading-tight">
        <p className="text-slate-800 font-extrabold text-[12px]">Institute Logo</p>
        <p className="text-slate-400 font-semibold text-[10px] mt-0.5">PNG, JPG up to 5 MB. Click to upload.</p>
        {preview && (
          <button type="button" onClick={onRemove} className="text-rose-500 font-bold text-[9px] hover:underline mt-1 block">
            Remove Logo
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Toast ────────────────────────────────────────────────────────────────────
interface Toast { id: number; message: string; type: "success" | "warning" | "info"; }

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────
export default function AddInstitutePage() {
  const router = useRouter();

  // ── Wizard state ───────────────────────────────────────────────────────────
  const [step, setStep]             = useState(1);
  const [completedSteps, setCompleted] = useState<Record<number,boolean>>({});

  // ── Toasts ─────────────────────────────────────────────────────────────────
  const [toasts, setToasts] = useState<Toast[]>([]);
  const addToast = (message: string, type: Toast["type"] = "success") => {
    const id = Date.now();
    setToasts(p => [...p, { id, message, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3000);
  };

  // ── Saving ─────────────────────────────────────────────────────────────────
  const [saving, setSaving] = useState(false);

  // ── Step 1 fields ──────────────────────────────────────────────────────────
  const [name,          setName]          = useState("");
  const [code,          setCode]          = useState("");
  const [contactPerson, setContactPerson] = useState(""); // Institute Owner Name
  const [plan,          setPlan]          = useState("");

  // ── Step 2 fields ──────────────────────────────────────────────────────────
  const [email,        setEmail]        = useState(""); // Institute Owner Email
  const [password,     setPassword]     = useState(""); // Institute Owner Temporary Password
  const [showPassword, setShowPassword] = useState(false);
  const [phone,        setPhone]        = useState("");
  const [website,      setWebsite]      = useState("");
  const [address,      setAddress]      = useState("");
  const [country,      setCountry]      = useState("");
  const [state,        setState]        = useState("");
  const [city,         setCity]         = useState("");
  const [pincode,      setPincode]      = useState("");

  // ── Step 3 fields ──────────────────────────────────────────────────────────
  const [students,   setStudents]   = useState("50");
  const [usersCount, setUsersCount] = useState("5");
  const [logoFile,   setLogoFile]   = useState<File | null>(null);
  const [logoPreview,setLogoPreview]= useState<string | null>(null);

  // ── Errors ─────────────────────────────────────────────────────────────────
  const [errors, setErrors] = useState<Record<string,string>>({});
  const setErr = (k: string, v: string) => setErrors(p => ({ ...p, [k]: v }));
  const clearErr = (k: string) => setErrors(p => { const c = {...p}; delete c[k]; return c; });

  // ── Location cascades ──────────────────────────────────────────────────────
  const stateOptions = country ? Object.keys(STATES_MAP[country] || {}).map(s => ({ value: s, label: s })) : [];
  const cityOptions  = country && state && STATES_MAP[country]?.[state] ? STATES_MAP[country][state].map(c => ({ value: c, label: c })) : [];

  const onCountryChange = (v: string) => { setCountry(v); setState(""); setCity(""); clearErr("country"); };
  const onStateChange   = (v: string) => { setState(v);   setCity(""); clearErr("state"); };

  // ── Logo ───────────────────────────────────────────────────────────────────
  const onLogoSelect = (file: File) => {
    setLogoFile(file);
    const r = new FileReader();
    r.onload = e => setLogoPreview(e.target?.result as string);
    r.readAsDataURL(file);
  };
  const onLogoRemove = () => { setLogoFile(null); setLogoPreview(null); };

  // ── Step validators ────────────────────────────────────────────────────────
  const validateStep1 = (): boolean => {
    const e: Record<string,string> = {};
    if (!name.trim())          e.name          = "Institute name is required.";
    if (!code.trim())          e.code          = "Institute code is required.";
    if (!contactPerson.trim()) e.contactPerson = "Institute Owner name is required.";
    if (!plan)                 e.plan          = "Please select a plan.";
    setErrors(p => ({ ...p, ...e }));
    return Object.keys(e).length === 0;
  };

  const validateStep2 = (): boolean => {
    const e: Record<string,string> = {};
    if (!email.trim()) {
      e.email = "Institute Owner login email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      e.email = "Invalid email address.";
    }
    if (!password.trim()) {
      e.password = "Temporary password is required for Institute Owner account.";
    } else if (password.trim().length < 6) {
      e.password = "Password must be at least 6 characters long.";
    }

    const cleanPhone = phone.replace(/\D/g, "");
    if (!cleanPhone) {
      e.phone = "Phone number is required.";
    } else if (cleanPhone.length !== 10) {
      e.phone = "Phone number must be exactly 10 digits.";
    }

    const cleanPincode = pincode.replace(/\D/g, "");
    if (!cleanPincode) {
      e.pincode = "Pincode is required.";
    } else if (cleanPincode.length !== 6) {
      e.pincode = "Pincode must be exactly 6 digits.";
    }

    if (website && !/^(https?:\/\/|www\.).+/.test(website))  e.website = "Enter a valid URL.";
    if (!country) e.country = "Country is required.";
    if (!state)   e.state   = "State is required.";
    if (!city)    e.city    = "City is required.";
    setErrors(p => ({ ...p, ...e }));
    return Object.keys(e).length === 0;
  };

  const validateStep3 = (): boolean => {
    const e: Record<string,string> = {};
    if (!students)   e.students   = "Please select student capacity.";
    if (!usersCount) e.usersCount = "Please select user capacity.";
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

  // ── Create Institute & Owner Account ───────────────────────────────────────
  const handleCreate = async () => {
    setSaving(true);
    try {
      let uploadedLogoUrl: string | undefined = undefined;
      if (logoFile) {
        const ext = logoFile.name.split(".").pop() || "png";
        const fileName = `logo_${Date.now()}_${Math.random().toString(36).substring(2, 7)}.${ext}`;
        const { data: uploadData, error: uploadErr } = await supabase.storage
          .from("institute-logos")
          .upload(fileName, logoFile, { upsert: true, contentType: logoFile.type });

        if (uploadErr) {
          console.warn("Logo upload notice:", uploadErr.message);
        } else if (uploadData) {
          const { data: publicUrlData } = supabase.storage
            .from("institute-logos")
            .getPublicUrl(uploadData.path);
          uploadedLogoUrl = publicUrlData.publicUrl;
        }
      }

      const result = await createInstituteWithOwnerAction({
        name,
        code,
        ownerName: contactPerson,
        ownerEmail: email,
        ownerPassword: password,
        plan,
        phone,
        website,
        address,
        country,
        state,
        city,
        pincode,
        studentCapacity: parseInt(students, 10) || 50,
        userCapacity: parseInt(usersCount, 10) || 5,
        logoUrl: uploadedLogoUrl,
      });

      if (!result.success) {
        addToast(result.message || "Failed to create institute.", "warning");
        if (result.message?.includes("code")) {
          setErr("code", result.message);
          setStep(1);
        } else if (result.message?.includes("email")) {
          setErr("email", result.message);
          setStep(2);
        }
        setSaving(false);
        return;
      }

      addToast(result.message || "Institute and Owner account created successfully!", "success");
      setTimeout(() => router.push("/super-admin/institutes"), 1400);
    } catch (err: any) {
      console.error("Unexpected error creating institute:", err);
      addToast(err?.message || "Unexpected error occurred.", "warning");
      setSaving(false);
    }
  };

  // ── Step 1 silent check (for progress bar completed state) ─────────────────
  const step1Done = !!name.trim() && !!code.trim() && !!contactPerson.trim() && !!plan;
  const step2Done = !!country && !!state && !!city && !!pincode.trim();
  const step3Done = true;

  const STEPS = [
    { num: 1, label: "General Information", done: completedSteps[1] && step1Done },
    { num: 2, label: "Contact & Location",  done: completedSteps[2] && step2Done },
    { num: 3, label: "Configuration",       done: completedSteps[3] && step3Done },
    { num: 4, label: "Review",              done: false },
  ];

  // ─── RENDER ────────────────────────────────────────────────────────────────
  return (
    <div className="flex-1 bg-slate-50/40 flex flex-col relative font-sans min-h-screen">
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
              <span className="text-slate-500 font-extrabold">Add New Institute</span>
            </div>
            <h1 className="text-[20px] font-bold text-slate-800 leading-none mt-1">Add New Institute</h1>
            <p className="text-[12px] text-slate-400 font-semibold mt-1 tracking-wide">
              {step === 4 ? "Review the institute information before creating." : "Fill in the details below to create a new institute."}
            </p>
          </div>
          <Link href="/super-admin/institutes" className="h-9 px-4 flex items-center gap-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-xl text-[12px] font-semibold transition-colors mt-1">
            <X className="w-3.5 h-3.5" />
            Cancel
          </Link>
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
                <p className="text-[12px] text-slate-500 mt-1 font-semibold">Provide the basic information and platform settings for this institute.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <Field label="Institute Name" required error={errors.name}>
                  <input type="text" value={name} placeholder="Enter institute name"
                    onChange={e => { setName(e.target.value); clearErr("name"); }}
                    className={errors.name ? INPUT_ERR_CLS : INPUT_CLS} />
                </Field>

                <Field label="Institute Code" required error={errors.code}>
                  <div className="relative">
                    <Hash className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                    <input type="text" value={code} placeholder="e.g. INST-001"
                      onChange={e => { setCode(e.target.value); clearErr("code"); }}
                      className={`${errors.code ? INPUT_ERR_CLS : INPUT_CLS} pl-9`} />
                  </div>
                  <span className="text-[10px] text-slate-400 font-medium">Unique identifier — cannot be changed after creation.</span>
                </Field>

                <Field label="Institute Owner Name" required error={errors.contactPerson}>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                    <input type="text" value={contactPerson} placeholder="Enter full name of Institute Owner"
                      onChange={e => { setContactPerson(e.target.value); clearErr("contactPerson"); }}
                      className={`${errors.contactPerson ? INPUT_ERR_CLS : INPUT_CLS} pl-9`} />
                  </div>
                  <span className="text-[10px] text-slate-400 font-medium">Full name of the Institute Owner who will manage this institute.</span>
                </Field>

                <Field label="Plan" required error={errors.plan}>
                  <EduSelect value={plan} onChange={v => { setPlan(v); clearErr("plan"); }}
                    placeholder="Select plan" options={PLAN_OPTIONS}
                    icon={<CreditCard className="w-3.5 h-3.5" />}
                    error={errors.plan} />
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

          {/* ── STEP 2: Contact & Location ───────────────────────────────── */}
          {step === 2 && (
            <div className="space-y-6 text-left">
              <div>
                <h3 className="text-[16px] font-bold text-slate-800">2. Contact & Location</h3>
                <p className="text-[12px] text-slate-500 mt-1 font-semibold">Provide the institute's contact details, owner login credentials, and location.</p>
              </div>

              {/* Institute Owner Credentials Subsection */}
              <div className="bg-indigo-50/40 border border-indigo-100 rounded-2xl p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-indigo-600 text-white shadow-xs">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-[13px] font-bold text-indigo-950">Institute Owner Account Credentials</h4>
                    <p className="text-[11px] text-slate-500 font-medium">This account will be created in Supabase Auth & public.users for logging in.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="Institute Owner Email" required error={errors.email}>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                      <input type="email" value={email} placeholder="owner@institute.edu"
                        onChange={e => { setEmail(e.target.value); clearErr("email"); }}
                        className={`${errors.email ? INPUT_ERR_CLS : INPUT_CLS} pl-9`} />
                    </div>
                    <span className="text-[10px] text-slate-400 font-medium">Will be used as the primary login email for Institute Owner.</span>
                  </Field>

                  <Field label="Temporary Password" required error={errors.password}>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                      <input type={showPassword ? "text" : "password"} value={password} placeholder="••••••••"
                        onChange={e => { setPassword(e.target.value); clearErr("password"); }}
                        className={`${errors.password ? INPUT_ERR_CLS : INPUT_CLS} pl-9 pr-9`} />
                      <button type="button" onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer">
                        {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                    <span className="text-[10px] text-slate-400 font-medium">Minimum 6 characters. Provide this to the Institute Owner for first sign-in.</span>
                  </Field>
                </div>
              </div>

              {/* Contact subsection */}
              <div>
                <p className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider mb-3">Institute Details & Location</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <Field label="Phone" required error={errors.phone}>
                    <div className="relative">
                      <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={10}
                        value={phone}
                        placeholder="Enter 10-digit phone number"
                        onChange={e => {
                          const digits = e.target.value.replace(/\D/g, "").slice(0, 10);
                          setPhone(digits);
                          clearErr("phone");
                        }}
                        onPaste={e => {
                          e.preventDefault();
                          const pasted = e.clipboardData.getData("text");
                          const digits = pasted.replace(/\D/g, "").slice(0, 10);
                          setPhone(digits);
                          clearErr("phone");
                        }}
                        className={`${errors.phone ? INPUT_ERR_CLS : INPUT_CLS} pl-9`}
                      />
                    </div>
                    <span className="text-[10px] text-slate-400 font-medium">Must be exactly 10 numeric digits.</span>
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
                        onChange={e => setAddress(e.target.value)}
                        rows={3}
                        className={`${TEXTAREA_CLS} pl-9`} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Location subsection */}
              <div>
                <p className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider mb-3">Location</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <Field label="Country" required error={errors.country}>
                    <EduSelect value={country} onChange={onCountryChange}
                      placeholder="Select country" options={COUNTRIES}
                      searchable error={errors.country} />
                  </Field>

                  <Field label="State" required error={errors.state}>
                    <EduSelect value={state} onChange={onStateChange}
                      placeholder={country ? "Select state" : "Select country first"}
                      options={stateOptions} disabled={!country}
                      searchable error={errors.state} />
                  </Field>

                  <Field label="City" required error={errors.city}>
                    <EduSelect value={city} onChange={v => { setCity(v); clearErr("city"); }}
                      placeholder={state ? "Select city" : "Select state first"}
                      options={cityOptions} disabled={!state}
                      searchable error={errors.city} />
                  </Field>

                  <Field label="Pincode" required error={errors.pincode}>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={pincode}
                      placeholder="Enter 6-digit pincode"
                      onChange={e => {
                        const digits = e.target.value.replace(/\D/g, "").slice(0, 6);
                        setPincode(digits);
                        clearErr("pincode");
                      }}
                      onPaste={e => {
                        e.preventDefault();
                        const pasted = e.clipboardData.getData("text");
                        const digits = pasted.replace(/\D/g, "").slice(0, 6);
                        setPincode(digits);
                        clearErr("pincode");
                      }}
                      className={errors.pincode ? INPUT_ERR_CLS : INPUT_CLS}
                    />
                    <span className="text-[10px] text-slate-400 font-medium">Must be exactly 6 numeric digits.</span>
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

          {/* ── STEP 3: Configuration ─────────────────────────────────────── */}
          {step === 3 && (
            <div className="space-y-6 text-left">
              <div>
                <h3 className="text-[16px] font-bold text-slate-800">3. Institute Configuration</h3>
                <p className="text-[12px] text-slate-500 mt-1 font-semibold">Configure institute capacity and branding information.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <Field label="Students" required error={errors.students}>
                  <EduSelect
                    value={students}
                    onChange={v => { setStudents(v); clearErr("students"); }}
                    placeholder="Select student capacity"
                    options={STUDENT_CAPACITY_OPTIONS}
                    icon={<GraduationCap className="w-3.5 h-3.5" />}
                    error={errors.students}
                  />
                </Field>

                <Field label="Users" required error={errors.usersCount}>
                  <EduSelect
                    value={usersCount}
                    onChange={v => { setUsersCount(v); clearErr("usersCount"); }}
                    placeholder="Select user capacity"
                    options={USER_CAPACITY_OPTIONS}
                    icon={<Users className="w-3.5 h-3.5" />}
                    error={errors.usersCount}
                  />
                </Field>
              </div>

              <LogoUpload preview={logoPreview} onFileSelect={onLogoSelect} onRemove={onLogoRemove} />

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

          {/* ── STEP 4: Review ────────────────────────────────────────────── */}
          {step === 4 && (
            <div className="space-y-6 text-left">
              <div>
                <h3 className="text-[16px] font-bold text-slate-800">4. Review Institute</h3>
                <p className="text-[12px] text-slate-500 mt-1 font-semibold">Review the institute & owner account information before creating.</p>
              </div>

              {/* Logo preview header */}
              {logoPreview && (
                <div className="flex flex-col items-center py-4 bg-slate-50/50 border border-slate-100 rounded-2xl">
                  <div className="w-20 h-20 rounded-2xl border border-slate-200 bg-white overflow-hidden flex items-center justify-center shadow-sm">
                    <img src={logoPreview} alt="Institute Logo" className="w-full h-full object-cover" />
                  </div>
                  <h4 className="text-[15px] font-extrabold text-slate-800 mt-3">{name || "—"}</h4>
                  <p className="text-[12px] text-slate-500 mt-0.5">{code || "—"}</p>
                </div>
              )}
              {!logoPreview && (
                <div className="flex flex-col items-center py-4 bg-slate-50/50 border border-slate-100 rounded-2xl">
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-violet-600 to-indigo-600 text-white font-extrabold flex items-center justify-center text-3xl shadow-md shadow-violet-200">
                    {name ? name.charAt(0).toUpperCase() : "I"}
                  </div>
                  <h4 className="text-[15px] font-extrabold text-slate-800 mt-3">{name || "—"}</h4>
                  <p className="text-[12px] text-slate-500 mt-0.5">{code || "—"}</p>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Institute Owner Account Review Card */}
                <div className="bg-indigo-50/40 border border-indigo-100 rounded-2xl p-5 space-y-3 md:col-span-2">
                  <h4 className="text-[12px] font-extrabold text-[#613AF5] uppercase tracking-wider border-b border-indigo-100 pb-1.5 flex items-center justify-between">
                    <span>Institute Owner Account Credentials</span>
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">Supabase Auth + Profile</span>
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <ReviewRow label="Owner Name"  value={contactPerson} />
                    <ReviewRow label="Login Email" value={email} />
                    <ReviewRow label="Password"    value={<span className="text-slate-400 font-mono text-[11px]">•••••••• (Set upfront)</span>} />
                  </div>
                </div>

                {/* General */}
                <div className="bg-slate-50/50 border border-slate-150 rounded-2xl p-5 space-y-3">
                  <h4 className="text-[12px] font-extrabold text-[#613AF5] uppercase tracking-wider border-b border-slate-200 pb-1.5">General Information</h4>
                  <div className="space-y-2">
                    <ReviewRow label="Institute Name"  value={name} />
                    <ReviewRow label="Institute Code"  value={code} />
                    <ReviewRow label="Owner Name"      value={contactPerson} />
                    <ReviewRow label="Plan"            value={plan} />
                    <ReviewRow label="Status"          value={<span className="px-2 py-0.5 rounded-[4px] text-[10px] font-bold border bg-emerald-50 text-emerald-700 border-emerald-100">Auto-Active</span>} />
                    <ReviewRow label="Created On"      value={<span className="text-slate-400 font-normal italic">Automatically generated</span>} />
                  </div>
                </div>

                {/* Contact */}
                <div className="bg-slate-50/50 border border-slate-150 rounded-2xl p-5 space-y-3">
                  <h4 className="text-[12px] font-extrabold text-[#613AF5] uppercase tracking-wider border-b border-slate-200 pb-1.5">Contact Information</h4>
                  <div className="space-y-2">
                    <ReviewRow label="Owner Email" value={email}   />
                    <ReviewRow label="Phone"       value={phone}   />
                    <ReviewRow label="Website"     value={website} />
                    <ReviewRow label="Address"     value={address} />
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
                    <ReviewRow label="Logo"     value={logoPreview ? <img src={logoPreview} alt="Logo" className="w-8 h-8 rounded-lg object-cover border border-slate-200" /> : <span className="text-slate-400 font-normal italic">No logo uploaded</span>} />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-5 border-t border-slate-100 mt-2">
                <button type="button" onClick={goPrev} className="h-10 px-5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-xl text-[13px] shadow-xs cursor-pointer transition-all active:scale-95 flex items-center justify-center gap-1">
                  <span>←</span> Previous
                </button>
                <button type="button" onClick={handleCreate} disabled={saving}
                  className="h-10 px-6 bg-[#613AF5] hover:bg-[#4f2de8] text-white font-semibold rounded-xl text-[13px] shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center cursor-pointer gap-2 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100">
                  {saving ? <><Loader2 className="w-4 h-4 animate-spin" />Creating...</> : <><Building2 className="w-4 h-4" />Create Institute</>}
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
