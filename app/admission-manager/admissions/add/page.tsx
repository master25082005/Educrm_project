"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils/cn";
import {
  ArrowLeft,
  ChevronRight,
  Phone,
  Clock,
  ClipboardList,
  Check,
  HelpCircle,
  ExternalLink,
  Eye,
  EyeOff,
  Upload,
  UserCheck,
  Users,
  X,
  Key,
} from "lucide-react";

import { supabase } from "@/lib/supabaseClient";
import { createClient } from "@supabase/supabase-js";
import EduSelect from "@/components/ui/EduSelect";

interface Toast {
  id: number;
  message: string;
  type: "success" | "info" | "warning";
}

const avatarsSeed = [
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&h=100&q=80",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&h=100&q=80",
  "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=100&h=100&q=80",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&h=100&q=80",
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&h=100&q=80",
  "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=100&h=100&q=80",
  "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=100&h=100&q=80",
  "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=100&h=100&q=80",
  "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=100&h=100&q=80",
  "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=100&h=100&q=80",
];

const indiaStatesList = [
  "Andaman and Nicobar Islands",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Lakshadweep",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal"
];

const indiaStateDistrictsMap: Record<string, string[]> = {
  "Andhra Pradesh": ["Visakhapatnam", "Vijayawada", "Guntur", "Nellore", "Kurnool", "Kakinada", "Tirupati", "Rajamahendravaram", "Kadapa", "Anantapur", "Eluru"],
  "Arunachal Pradesh": ["Itanagar", "Naharlagun", "Pasighat", "Namsai", "Ziro"],
  "Assam": ["Guwahati", "Silchar", "Dibrugarh", "Jorhat", "Nagaon", "Tinsukia", "Tezpur"],
  "Bihar": ["Patna", "Gaya", "Bhagalpur", "Muzaffarpur", "Purnia", "Darbhanga", "Bihar Sharif", "Arrah", "Begusarai"],
  "Chhattisgarh": ["Raipur", "Bhilai", "Bilaspur", "Korba", "Rajnandgaon", "Jagdalpur", "Durg"],
  "Goa": ["North Goa", "South Goa"],
  "Gujarat": ["Ahmedabad", "Surat", "Vadodara", "Rajkot", "Bhavnagar", "Jamnagar", "Junagadh", "Gandhinagar", "Nadiad", "Anand"],
  "Haryana": ["Faridabad", "Gurugram", "Panipat", "Ambala", "Yamunanagar", "Rohtak", "Hisar", "Karnal", "Sonipat"],
  "Himachal Pradesh": ["Shimla", "Dharamshala", "Solan", "Mandi", "Bilaspur", "Kullu", "Hamirpur"],
  "Jharkhand": ["Ranchi", "Jamshedpur", "Dhanbad", "Bokaro Steel City", "Deoghar", "Hazaribagh", "Giridih"],
  "Karnataka": ["Bengaluru", "Mysuru", "Hubballi-Dharwad", "Mangaluru", "Belagavi", "Davanagere", "Ballari", "Tumakuru", "Shivamogga", "Kalaburagi"],
  "Kerala": ["Thiruvananthapuram", "Kochi", "Kozhikode", "Thrissur", "Kollam", "Alappuzha", "Palakkad", "Kottayam", "Kannur", "Manjeri"],
  "Madhya Pradesh": ["Indore", "Bhopal", "Jabalpur", "Gwalior", "Ujjain", "Sagar", "Dewas", "Satna", "Ratlam", "Rewa"],
  "Maharashtra": ["Mumbai", "Pune", "Nagpur", "Thane", "Pimpri-Chinchwad", "Nashik", "Kalyan-Dombivli", "Vasai-Virar", "Aurangabad", "Navi Mumbai", "Solapur", "Kolhapur"],
  "Manipur": ["Imphal East", "Imphal West", "Churachandpur", "Thoubal", "Kakching"],
  "Meghalaya": ["East Khasi Hills", "West Khasi Hills", "Ri Bhoi", "East Jaintia Hills"],
  "Mizoram": ["Aizawl", "Lunglei", "Saiha", "Champhai"],
  "Nagaland": ["Dimapur", "Kohima", "Mokokchung", "Tuensang"],
  "Odisha": ["Bhubaneswar", "Cuttack", "Rourkela", "Berhampur", "Sambalpur", "Puri", "Balasore", "Bhadrak"],
  "Punjab": ["Ludhiana", "Amritsar", "Jalandhar", "Patiala", "Bathinda", "Mohali", "Hoshiarpur", "Pathankot"],
  "Rajasthan": ["Jaipur", "Jodhpur", "Kota", "Bikaner", "Ajmer", "Udaipur", "Bhilwara", "Alwar", "Sikar", "Bharatpur"],
  "Sikkim": ["East Sikkim", "West Sikkim", "North Sikkim", "South Sikkim"],
  "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem", "Tirunelveli", "Erode", "Vellore", "Thoothukudi", "Dindigul", "Thanjavur", "Nagercoil", "Kanchipuram", "Tiruppur", "Cuddalore"],
  "Telangana": ["Hyderabad", "Warangal", "Nizamabad", "Karimnagar", "Ramagundam", "Khammam", "Mahbubnagar", "Nalgonda"],
  "Tripura": ["West Tripura", "East Tripura", "North Tripura", "South Tripura"],
  "Uttar Pradesh": ["Lucknow", "Kanpur", "Ghaziabad", "Agra", "Meerut", "Varanasi", "Prayagraj", "Bareilly", "Aligarh", "Moradabad", "Noida", "Gorakhpur", "Jhansi"],
  "Uttarakhand": ["Dehradun", "Haridwar", "Haldwani", "Roorkee", "Rudrapur", "Kashipur", "Rishikesh"],
  "West Bengal": ["Kolkata", "Howrah", "Darjeeling", "Siliguri", "Asansol", "Durgapur", "Bardhaman", "Malda", "Kharagpur", "Haldia"],
  "Andaman and Nicobar Islands": ["North and Middle Andaman", "South Andaman", "Nicobar"],
  "Chandigarh": ["Chandigarh"],
  "Dadra and Nagar Haveli and Daman and Diu": ["Dadra and Nagar Haveli", "Daman", "Diu"],
  "Delhi": ["Central Delhi", "East Delhi", "New Delhi", "North Delhi", "North East Delhi", "North West Delhi", "Shahdara", "South Delhi", "South East Delhi", "South West Delhi", "West Delhi"],
  "Jammu and Kashmir": ["Srinagar", "Jammu", "Anantnag", "Baramulla", "Kathua", "Sopore"],
  "Ladakh": ["Leh", "Kargil"],
  "Lakshadweep": ["Lakshadweep"],
  "Puducherry": ["Puducherry", "Karaikal", "Mahe", "Yanam"]
};

const usStatesList = [
  "California", "New York", "Texas", "Florida", "Illinois", "Pennsylvania", "Ohio", "Georgia",
  "North Carolina", "Michigan", "Washington", "Virginia"
];

const usStateDistrictsMap: Record<string, string[]> = {
  "California": ["Los Angeles", "San Francisco", "San Diego", "San Jose", "Sacramento"],
  "New York": ["New York City", "Buffalo", "Rochester", "Syracuse", "Albany"],
  "Texas": ["Houston", "San Antonio", "Dallas", "Austin", "Fort Worth"],
  "Florida": ["Miami", "Orlando", "Tampa", "Jacksonville", "Tallahassee"],
  "Illinois": ["Chicago", "Aurora", "Naperville", "Joliet", "Rockford"],
  "Washington": ["Seattle", "Spokane", "Tacoma", "Vancouver", "Bellevue"]
};

export default function AddAdmissionPage() {
  const router = useRouter();
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [formStep, setFormStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>({});
  const [duplicateErrors, setDuplicateErrors] = useState<{ phone?: string; email?: string }>({});

  // Dynamic Portfolio States
  const [coursesList, setCoursesList] = useState<string[]>([]);
  const [batchesList, setBatchesList] = useState<string[]>([]);
  const [trainersList, setTrainersList] = useState<string[]>([]);

  // Form State
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneCode, setPhoneCode] = useState("+91");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [altPhoneCode, setAltPhoneCode] = useState("+91");
  const [altPhoneNumber, setAltPhoneNumber] = useState("");
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");
  const [state, setState] = useState("");
  const [country, setCountry] = useState("");
  const [address, setAddress] = useState("");

  const [course, setCourse] = useState("");
  const [batch, setBatch] = useState("");
  const [assignedTrainer, setAssignedTrainer] = useState("");
  const [status, setStatus] = useState<"Active" | "Inactive">("Active");
  const [studentId, setStudentId] = useState("");
  const [feesProgress, setFeesProgress] = useState("Fully Paid ($3,500)");

  const [referralSource, setReferralSource] = useState("Website");
  const [contactTime, setContactTime] = useState("Anytime");
  const [followUpDate, setFollowUpDate] = useState("");
  const [notes, setNotes] = useState("");

  // New Profile Image & Password States
  const [profileImagePreview, setProfileImagePreview] = useState<string | null>(null);
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const altPhoneRef = useRef<HTMLInputElement>(null);
  const dobRef = useRef<HTMLInputElement>(null);
  const pincodeRef = useRef<HTMLInputElement>(null);
  const countryRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef<HTMLDivElement>(null);
  const districtRef = useRef<HTMLDivElement>(null);
  const genderRef = useRef<HTMLDivElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmPasswordRef = useRef<HTMLInputElement>(null);
  const admissionDateRef = useRef<HTMLInputElement>(null);
  const notesRef = useRef<HTMLTextAreaElement>(null);
  const addressRef = useRef<HTMLTextAreaElement>(null);


  const getLocalTodayString = () => {
    const todayObj = new Date();
    const year = todayObj.getFullYear();
    const month = String(todayObj.getMonth() + 1).padStart(2, "0");
    const day = String(todayObj.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };
  const localTodayStr = getLocalTodayString();

  const getFormattedAdmissionDate = (dateStr: string) => {
    if (!dateStr) return "";
    const parts = dateStr.split("-");
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    return dateStr;
  };


  useEffect(() => {
    // Generate an automatic student ID placeholder
    setStudentId(`ENR-2026-${Math.floor(1000 + Math.random() * 9000)}`);
  }, []);

  useEffect(() => {
    const fetchSettingsAndTrainers = async () => {
      try {
        // Fetch courses and batches settings
        const { data, error } = await supabase
          .from("admission_settings")
          .select("courses, batches")
          .eq("id", 1)
          .maybeSingle();
        if (data) {
          if (data.courses) {
            let parsedCourses = [] as any[];
            if (data.courses.trim().startsWith("[")) {
              try {
                parsedCourses = JSON.parse(data.courses);
              } catch (e) {
                console.error("Error parsing courses JSON in AddAdmissionPage:", e);
              }
            }
            const coursesNames = parsedCourses.length > 0
              ? parsedCourses.map((c: any) => c.name)
              : data.courses.split(",").map((s: string) => s.trim());
            setCoursesList(coursesNames);
            if (coursesNames.length > 0) {
              setCourse(coursesNames[0]);
            }
          }
          if (data.batches) {
            let parsedBatches = [] as any[];
            if (data.batches.trim().startsWith("[")) {
              try {
                parsedBatches = JSON.parse(data.batches);
              } catch (e) {
                console.error("Error parsing batches JSON in AddAdmissionPage:", e);
              }
            }
            const batchesNames = parsedBatches.length > 0
              ? parsedBatches.map((b: any) => b.name)
              : data.batches.split(",").map((s: string) => s.trim());
            setBatchesList(batchesNames);
            if (batchesNames.length > 0) {
              setBatch(batchesNames[0]);
            }
          }
        }

        // Fetch active trainers from public.users table
        const { data: usersData } = await supabase
          .from("users")
          .select("name, role")
          .or("role.ilike.%trainer%,role.ilike.%faculty%");
        if (usersData && usersData.length > 0) {
          const names = usersData.map((u: any) => u.name).filter(Boolean);
          if (names.length > 0) {
            setTrainersList((prev) => Array.from(new Set([...names, ...prev])));
            setAssignedTrainer(names[0]);
          }
        }
      } catch (err) {
        console.error("Error loading courses/batches/trainers:", err);
      }
    };
    fetchSettingsAndTrainers();
  }, []);

  const addToast = (message: string, type: "success" | "info" | "warning" = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        addToast("Image size must be less than 5MB.", "warning");
        return;
      }
      const fileType = file.type;
      if (fileType !== "image/png" && fileType !== "image/jpeg" && fileType !== "image/jpg") {
        addToast("Only PNG, JPG, and JPEG formats are supported.", "warning");
        return;
      }
      setProfileImage(file);
      if (profileImagePreview) {
        URL.revokeObjectURL(profileImagePreview);
      }
      const previewUrl = URL.createObjectURL(file);
      setProfileImagePreview(previewUrl);
      addToast("Profile picture selected successfully!", "success");
    }
  };

  const checkEmailExists = async (emailVal: string) => {
    if (!emailVal.trim()) return false;
    const { data } = await supabase
      .from("students")
      .select("id")
      .ilike("email", emailVal.trim().toLowerCase());
    return !!(data && data.length > 0);
  };

  const checkPhoneExists = async (code: string, num: string) => {
    if (!num.trim()) return false;
    const fullPhone = `${code} ${num.trim()}`;
    const { data } = await supabase
      .from("students")
      .select("id")
      .eq("phone", fullPhone);
    return !!(data && data.length > 0);
  };

  const validateStep1Silent = () => {
    const trimmedName = fullName.trim();
    if (!trimmedName || !/^[a-zA-Z\s'.]+$/.test(trimmedName)) return false;
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return false;
    if (!phoneNumber) return false;
    if (phoneCode === "+91" && phoneNumber.length !== 10) return false;
    if (phoneNumber.length < 7 || phoneNumber.length > 15) return false;
    if (altPhoneNumber) {
      if (altPhoneCode === "+91" && altPhoneNumber.length !== 10) return false;
      if (altPhoneNumber.length < 7 || altPhoneNumber.length > 15) return false;
    }
    if (!dob) return false;
    const dobDate = new Date(dob);
    if (isNaN(dobDate.getTime()) || dob > localTodayStr || dobDate.getFullYear() < 1900) return false;
    if (!gender) return false;
    if (!pincode || !/^\d{6}$/.test(pincode)) return false;
    if (!country || !state || !city) return false;
    const trimmedAddress = address.trim();
    if (!trimmedAddress || trimmedAddress.length > 100) return false;
    if (!password || password.length < 8) return false;
    if (!confirmPassword || password !== confirmPassword) return false;
    if (duplicateErrors.phone || duplicateErrors.email) return false;
    return true;
  };

  const validateStep2Silent = () => {
    if (!course || !batch || !assignedTrainer || !feesProgress) return false;
    return true;
  };

  const validateStep3Silent = () => {
    if (!followUpDate) return false;
    const dateVal = new Date(followUpDate);
    if (isNaN(dateVal.getTime()) || followUpDate > localTodayStr) return false;
    if (notes && notes.length > 200) return false;
    return true;
  };

  const validatePersonalInfo = () => {
    if (duplicateErrors.phone || duplicateErrors.email) return false;
    return validateStep1();
  };

  const validateAdmissionDetails = () => {
    return validateStep2();
  };

  const validateAdditionalInfo = () => {
    const errors: Record<string, string> = {};

    // 1. Admission Date
    if (!followUpDate) {
      errors.admissionDate = "Admission date is required.";
    } else {
      const dateVal = new Date(followUpDate);
      if (isNaN(dateVal.getTime())) {
        errors.admissionDate = "Enter a valid admission date.";
      } else {
        if (followUpDate > localTodayStr) {
          errors.admissionDate = "Admission date cannot be in the future.";
        }
      }
    }

    // 2. Remarks / Notes
    if (notes && notes.length > 200) {
      errors.notes = "Notes cannot exceed 200 characters.";
    }

    setFormErrors(errors);

    if (Object.keys(errors).length > 0) {
      addToast("Please correct the errors in the form.", "warning");

      setTimeout(() => {
        if (errors.admissionDate) {
          admissionDateRef.current?.focus();
          admissionDateRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        } else if (errors.notes) {
          notesRef.current?.focus();
          notesRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }, 100);

      return false;
    }

    return true;
  };

  const validateAllSteps = () => {
    if (!validatePersonalInfo()) {
      setFormStep(1);
      return false;
    }
    if (!validateAdmissionDetails()) {
      setFormStep(2);
      return false;
    }
    if (!validateAdditionalInfo()) {
      setFormStep(3);
      return false;
    }
    return true;
  };

  const validateStep1 = () => {
    const errors: Record<string, string> = {};

    const trimmedName = fullName.trim();
    if (!trimmedName) {
      errors.fullName = "Full Name is required.";
    } else if (!/^[a-zA-Z\s'.]+$/.test(trimmedName)) {
      errors.fullName = "Enter a valid name (letters and spaces only).";
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = "Enter a valid email address.";
    }

    if (!phoneNumber) {
      errors.phone = "Phone Number is required.";
    } else if (phoneCode === "+91" && phoneNumber.length !== 10) {
      errors.phone = "Enter a valid 10-digit phone number.";
    } else if (phoneNumber.length < 7 || phoneNumber.length > 15) {
      errors.phone = "Enter a valid phone number.";
    }

    if (altPhoneNumber) {
      if (altPhoneCode === "+91" && altPhoneNumber.length !== 10) {
        errors.altPhone = "Enter a valid 10-digit phone number.";
      } else if (altPhoneNumber.length < 7 || altPhoneNumber.length > 15) {
        errors.altPhone = "Enter a valid phone number.";
      }
    }

    // Date of Birth
    if (!dob) {
      errors.dob = "Date of birth is required.";
    } else {
      const dobDate = new Date(dob);
      if (isNaN(dobDate.getTime())) {
        errors.dob = "Please enter a valid date of birth.";
      } else if (dob > localTodayStr) {
        errors.dob = "Date of birth cannot be in the future.";
      } else if (dobDate.getFullYear() < 1900) {
        errors.dob = "Please enter a valid date of birth.";
      }
    }

    // Gender
    if (!gender) {
      errors.gender = "Please select a gender.";
    }

    // Pincode
    if (!pincode) {
      errors.pincode = "Pincode is required.";
    } else if (!/^\d{6}$/.test(pincode)) {
      errors.pincode = "Pincode must be exactly 6 digits.";
    }

    // Location
    if (!country) {
      errors.country = "Please select a country.";
    }
    if (!state) {
      errors.state = "Please select a state.";
    }
    if (!city) {
      errors.district = "Please select a district.";
    }

    // Address
    const trimmedAddress = address.trim();
    if (!trimmedAddress) {
      errors.address = "Address is required.";
    } else if (trimmedAddress.length > 100) {
      errors.address = "Address cannot exceed 100 characters.";
    }

    if (!password) {
      errors.password = "Password is required.";
    } else if (password.length < 8) {
      errors.password = "Password must be at least 8 characters.";
    }

    if (!confirmPassword) {
      errors.confirmPassword = "Confirm Password is required.";
    } else if (password !== confirmPassword) {
      errors.confirmPassword = "Passwords do not match.";
    }

    setFormErrors(errors);
    if (Object.keys(errors).length > 0) {
      addToast("Please correct the errors in the form.", "warning");

      setTimeout(() => {
        if (errors.fullName) {
          nameRef.current?.focus();
          nameRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        } else if (errors.email) {
          emailRef.current?.focus();
          emailRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        } else if (errors.phone) {
          phoneRef.current?.focus();
          phoneRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        } else if (errors.altPhone) {
          altPhoneRef.current?.focus();
          altPhoneRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        } else if (errors.dob) {
          dobRef.current?.focus();
          dobRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        } else if (errors.gender) {
          genderRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        } else if (errors.pincode) {
          pincodeRef.current?.focus();
          pincodeRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        } else if (errors.country) {
          countryRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        } else if (errors.state) {
          stateRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        } else if (errors.district) {
          districtRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        } else if (errors.address) {
          addressRef.current?.focus();
          addressRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        } else if (errors.password) {
          passwordRef.current?.focus();
          passwordRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        } else if (errors.confirmPassword) {
          confirmPasswordRef.current?.focus();
          confirmPasswordRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }, 100);

      return false;
    }
    return true;
  };



  const validateStep2 = () => {
    if (!course) {
      addToast("Course Enrolled In is required.", "warning");
      return false;
    }
    if (!batch) {
      addToast("Batch Allocated is required.", "warning");
      return false;
    }
    if (!assignedTrainer) {
      addToast("Assigned Trainer is required.", "warning");
      return false;
    }
    return true;
  };

  const handleSaveAdmission = async () => {
    if (!validateAllSteps()) {
      return;
    }

    const isDupEmail = await checkEmailExists(email);
    const isDupPhone = await checkPhoneExists(phoneCode, phoneNumber);
    if (isDupEmail || isDupPhone) {
      const newDups: any = {};
      if (isDupEmail) newDups.email = "This email address already exists.";
      if (isDupPhone) newDups.phone = "This phone number already exists.";
      setDuplicateErrors(newDups);
      addToast("Please correct duplicate values.", "warning");
      setFormStep(1);
      return;
    }


    // Double check that phone number does not exceed varchar(20) limit
    const primaryPhone = `${phoneCode} ${phoneNumber}`;
    if (primaryPhone.length > 20) {
      addToast("Phone number value exceeds database character limit.", "warning");
      return;
    }

    try {
      let uploadedAvatarUrl = null;
      if (profileImage) {
        try {
          const fileExt = profileImage.name.split('.').pop() || 'png';
          const filePath = `student-avatars/${studentId}_${Date.now()}.${fileExt}`;
          const { error: uploadError } = await supabase.storage
            .from("trainer-profile-images")
            .upload(filePath, profileImage, { upsert: true });

          if (uploadError) throw uploadError;

          const { data: urlData } = supabase.storage
            .from("trainer-profile-images")
            .getPublicUrl(filePath);

          uploadedAvatarUrl = urlData.publicUrl;
        } catch (uploadExc: any) {
          console.error("Error uploading avatar:", uploadExc);
          addToast("Failed to upload profile picture, enrolling student without avatar.", "warning");
        }
      }

      // 1. Initialize temporary Supabase client with persistSession: false to avoid signing out the manager
      const tempClient = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL || "",
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
        {
          auth: {
            persistSession: false,
            autoRefreshToken: false,
            detectSessionInUrl: false
          }
        }
      );

      // 2. Register the student in Supabase Auth
      let authUserId = `USR-STUDENT-${Math.floor(1000 + Math.random() * 9000)}`;
      if (email && password) {
        try {
          const { data: authData, error: authError } = await tempClient.auth.signUp({
            email: email,
            password: password,
            options: {
              data: {
                name: fullName,
                phone: `${phoneCode} ${phoneNumber}`,
                role: "Student"
              }
            }
          });

          if (authError) {
            console.warn("Supabase Auth sign-up failed for student:", authError.message);
          } else if (authData.user) {
            authUserId = authData.user.id;
          }
        } catch (authExc) {
          console.warn("Auth signup exception:", authExc);
        }
      }

      // 3. Sync to public.users table
      try {
        const { data: { user: authUser } } = await supabase.auth.getUser();
        const currentUserId = authUser?.id || "USR-AM-01";

        await supabase.from("users").insert([{
          id: authUserId,
          name: fullName,
          email: email,
          phone: `${phoneCode} ${phoneNumber}`,
          role: "Student",
          status: status,
          last_login: "Never",
          created_by_id: currentUserId,
          reporting_to_id: currentUserId,
          date_of_joining: new Date().toISOString().split("T")[0]
        }]);
      } catch (dbUserErr) {
        console.warn("Failed to sync student to users table:", dbUserErr);
      }

      // 4. Enroll in public.students table (using studentId as the unique username)
      const { error } = await supabase.from("students").insert({
        name: fullName,
        username: studentId,
        course: course,
        batch: batch,
        status: status,
        phone: `${phoneCode} ${phoneNumber}`,
        avatar_url: uploadedAvatarUrl,
        email: email,
        dob: dob,
        gender: gender,
        city: city,
        pincode: pincode,
        state: state,
        country: country,
        address: address,
        fees_progress: feesProgress,
        referral_source: referralSource,
        contact_time: contactTime,
        admission_date: getFormattedAdmissionDate(followUpDate),
        notes: notes,
      });

      if (error) throw error;

      addToast("Student enrolled successfully! Redirecting...", "success");
      setTimeout(() => {
        router.push("/admission-manager/admissions");
      }, 1500);
    } catch (err: any) {
      addToast(`Error enrolling student: ${err.message}`, "warning");
    }
  };

  // Preview helper values
  const previewName = fullName || "Student Name";
  const previewEmail = email || "student@gmail.com";
  const previewPhone = phoneNumber ? `${phoneCode} ${phoneNumber}` : "Not Entered";
  const previewLetter = fullName ? fullName.charAt(0).toUpperCase() : "S";

  return (
    <div className="flex-1 bg-slate-50/40 flex flex-col relative font-sans min-h-screen">
      {/* Toast Alert Popups */}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-md text-white font-medium border text-[13px] animate-slide-in ${
              toast.type === "success"
                ? "bg-emerald-600 border-emerald-500"
                : toast.type === "warning"
                ? "bg-rose-500 border-rose-400"
                : "bg-blue-600 border-blue-500"
            }`}
          >
            {toast.type === "success" && <Check className="w-4 h-4 flex-shrink-0" />}
            <span>{toast.message}</span>
          </div>
        ))}
      </div>

      {/* Centered Workspace Container */}
      <div className="max-w-4xl mx-auto w-full flex flex-col gap-4 p-4 lg:p-6 text-[13px] text-slate-700">
        
        {/* HEADER ACTION BAR */}
        <div className="flex justify-between items-center flex-shrink-0 mb-2">
          <div>
            <div className="flex items-center gap-1.5 text-slate-400 font-bold text-[9px] uppercase tracking-wider text-left">
              <Link
                href="/admission-manager/admissions"
                className="hover:text-[#613AF5] cursor-pointer transition-colors"
              >
                Admissions
              </Link>
              <span>&gt;</span>
              <span className="text-slate-500 font-extrabold">Add Admission</span>
            </div>
            <h1 className="text-[20px] font-bold text-slate-800 leading-none mt-1 text-left">Add New Admission</h1>
            <p className="text-[12px] text-slate-400 font-semibold mt-1 tracking-wide text-left">
              {formStep === 4
                ? "Review the student admission details before saving."
                : "Fill in the details below to create a new student admission profile."}
            </p>
          </div>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center justify-between w-full mb-2 bg-white border border-slate-200/60 p-4 rounded-xl shadow-xs">
          {[
            { num: 1, label: "Personal Info", isCompleted: completedSteps[1] && validateStep1Silent() },
            { num: 2, label: "Admission Details", isCompleted: completedSteps[2] && validateStep2Silent() },
            { num: 3, label: "Additional Info", isCompleted: completedSteps[3] && validateStep3Silent() },
            { num: 4, label: "Preview", isCompleted: false }
          ].map((s, idx, arr) => {
            const isCompleted = s.isCompleted;
            return (
              <React.Fragment key={s.num}>
                <div 
                  onClick={() => {
                    if (s.num <= formStep) {
                      setFormStep(s.num);
                    }
                  }}
                  className={`flex items-center gap-2 text-left ${s.num <= formStep ? "cursor-pointer hover:opacity-80" : ""}`}
                >
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-[12px] font-bold border transition-colors ${
                    formStep === s.num
                      ? "bg-[#613AF5] text-white border-[#613AF5]"
                      : isCompleted
                      ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                      : "bg-slate-50 text-slate-400 border-slate-200"
                  }`}>
                    {isCompleted ? "✓" : s.num}
                  </div>
                  <span className={`text-[13px] font-semibold hidden sm:inline ${
                    formStep === s.num
                      ? "text-slate-800"
                      : isCompleted
                      ? "text-emerald-600"
                      : "text-slate-400"
                  }`}>
                    {s.label}
                  </span>
                </div>
                {idx < arr.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-2 md:mx-4 ${
                    isCompleted ? "bg-emerald-200" : "bg-slate-100"
                  }`} />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Form Card Body */}
        <div className="bg-white border border-slate-200/60 rounded-2xl p-6 flex flex-col shadow-sm text-[12px] font-bold text-slate-500">

          {/* STEP 1: PERSONAL INFORMATION */}
          {formStep === 1 && (
            <div className="space-y-6 text-left">
              <div>
                <h3 className="text-[16px] font-bold text-slate-800">1. Personal Information</h3>
                <p className="text-[12px] text-slate-500 mt-1 font-semibold">Provide student identity, contact credentials, and credentials.</p>
              </div>

              {/* PROFILE IMAGE UPLOAD */}
              <div className="flex items-center gap-4 bg-slate-50/50 p-3 rounded-xl border border-slate-150 mb-4">
                <div className="relative w-16 h-16 rounded-full overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center flex-shrink-0 cursor-pointer group">
                  {profileImagePreview ? (
                    <img src={profileImagePreview} alt="Uploaded Avatar" className="w-full h-full object-cover rounded-full" />
                  ) : (
                    <Upload className="w-5 h-5 text-slate-400" />
                  )}
                  <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-[9px] font-bold">
                    Upload
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                </div>
                <div className="leading-tight">
                  <p className="text-slate-800 font-extrabold text-[12px]">Profile Picture</p>
                  <p className="text-slate-400 font-semibold text-[10px] mt-0.5">PNG, JPG up to 5MB. Click to upload.</p>
                  {profileImagePreview && (
                    <button
                      type="button"
                      onClick={() => {
                        if (profileImagePreview) {
                          URL.revokeObjectURL(profileImagePreview);
                        }
                        setProfileImagePreview(null);
                        setProfileImage(null);
                        addToast("Profile picture removed.", "info");
                      }}
                      className="text-rose-500 font-bold text-[9px] hover:underline mt-1 block"
                    >
                      Remove Photo
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold text-slate-700">Full Name <span className="text-rose-500">*</span></label>
                  <input
                    ref={nameRef}
                    type="text"
                    required
                    placeholder="Enter full name"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (formErrors.fullName) {
                        setFormErrors(prev => { const copy = { ...prev }; delete copy.fullName; return copy; });
                      }
                    }}
                    className={cn(
                      "w-full h-[42px] bg-white border rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-colors",
                      formErrors.fullName
                        ? "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500"
                        : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                    )}
                  />
                  {formErrors.fullName && (
                    <span className="text-rose-500 text-[10px] block mt-1 font-bold">{formErrors.fullName}</span>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold text-slate-700">Email Address</label>
                  <input
                    ref={emailRef}
                    type="email"
                    placeholder="Enter email address"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (formErrors.email) {
                        setFormErrors(prev => { const copy = { ...prev }; delete copy.email; return copy; });
                      }
                      if (duplicateErrors.email) {
                        setDuplicateErrors(prev => ({ ...prev, email: undefined }));
                      }
                    }}
                    onBlur={async () => {
                      const isDup = await checkEmailExists(email);
                      if (isDup) {
                        setDuplicateErrors(prev => ({ ...prev, email: "This email address already exists." }));
                      } else {
                        setDuplicateErrors(prev => ({ ...prev, email: undefined }));
                      }
                    }}
                    className={cn(
                      "w-full h-[42px] bg-white border rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-colors",
                      (formErrors.email || duplicateErrors.email)
                        ? "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500"
                        : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                    )}
                  />
                  {formErrors.email && (
                    <span className="text-rose-500 text-[10px] block mt-1 font-bold">{formErrors.email}</span>
                  )}
                  {duplicateErrors.email && !formErrors.email && (
                    <span className="text-rose-500 text-[10px] block mt-1 font-bold">{duplicateErrors.email}</span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold text-slate-700">Phone Number <span className="text-rose-500">*</span></label>
                  <div className="flex gap-2 items-start">
                    <div className="w-[100px] flex-shrink-0">
                      <EduSelect
                        placeholder="+91"
                        value={phoneCode}
                        options={[
                          { value: "+91", label: "+91" },
                          { value: "+1", label: "+1" },
                          { value: "+44", label: "+44" },
                          { value: "+971", label: "+971" }
                        ]}
                        onChange={(val) => {
                          setPhoneCode(val);
                          if (formErrors.phone) {
                            setFormErrors(prev => { const copy = { ...prev }; delete copy.phone; return copy; });
                          }
                        }}
                        error={formErrors.phone ? " " : null}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <input
                        ref={phoneRef}
                        type="tel"
                        required
                        placeholder="Phone number"
                        value={phoneNumber}
                        maxLength={10}
                        onChange={(e) => {
                          setPhoneNumber(e.target.value.replace(/\D/g, "").slice(0, 10));
                          if (formErrors.phone) {
                            setFormErrors(prev => { const copy = { ...prev }; delete copy.phone; return copy; });
                          }
                          if (duplicateErrors.phone) {
                            setDuplicateErrors(prev => ({ ...prev, phone: undefined }));
                          }
                        }}
                        onBlur={async () => {
                          const isDup = await checkPhoneExists(phoneCode, phoneNumber);
                          if (isDup) {
                            setDuplicateErrors(prev => ({ ...prev, phone: "This phone number already exists." }));
                          } else {
                            setDuplicateErrors(prev => ({ ...prev, phone: undefined }));
                          }
                        }}
                        className={cn(
                          "w-full h-10 bg-white border rounded-xl px-3.5 text-[11px] font-semibold focus:outline-none focus:ring-2 transition-colors",
                          (formErrors.phone || duplicateErrors.phone)
                            ? "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500"
                            : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                        )}
                      />
                    </div>
                  </div>
                  {formErrors.phone && (
                    <span className="text-rose-500 text-[10px] block mt-1 font-bold">{formErrors.phone}</span>
                  )}
                  {duplicateErrors.phone && !formErrors.phone && (
                    <span className="text-rose-500 text-[10px] block mt-1 font-bold">{duplicateErrors.phone}</span>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold text-slate-700">Alternate Number</label>
                  <div className="flex gap-2 items-start">
                    <div className="w-[100px] flex-shrink-0">
                      <EduSelect
                        placeholder="+91"
                        value={altPhoneCode}
                        options={[
                          { value: "+91", label: "+91" },
                          { value: "+1", label: "+1" },
                          { value: "+44", label: "+44" },
                          { value: "+971", label: "+971" }
                        ]}
                        onChange={(val) => {
                          setAltPhoneCode(val);
                          if (formErrors.altPhone) {
                            setFormErrors(prev => { const copy = { ...prev }; delete copy.altPhone; return copy; });
                          }
                        }}
                        error={formErrors.altPhone ? " " : null}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <input
                        ref={altPhoneRef}
                        type="tel"
                        placeholder="Alternate number"
                        value={altPhoneNumber}
                        maxLength={10}
                        onChange={(e) => {
                          setAltPhoneNumber(e.target.value.replace(/\D/g, "").slice(0, 10));
                          if (formErrors.altPhone) {
                            setFormErrors(prev => { const copy = { ...prev }; delete copy.altPhone; return copy; });
                          }
                        }}
                        className={cn(
                          "w-full h-10 bg-white border rounded-xl px-3.5 text-[11px] font-semibold focus:outline-none focus:ring-2 transition-colors",
                          formErrors.altPhone
                            ? "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500"
                            : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                        )}
                      />
                    </div>
                  </div>
                  {formErrors.altPhone && (
                    <span className="text-rose-500 text-[10px] block mt-1 font-bold">{formErrors.altPhone}</span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold text-slate-700">Date of Birth <span className="text-rose-500">*</span></label>
                  <input
                    ref={dobRef}
                    type="date"
                    value={dob}
                    onChange={(e) => {
                      setDob(e.target.value);
                      if (formErrors.dob) {
                        setFormErrors(prev => { const copy = { ...prev }; delete copy.dob; return copy; });
                      }
                    }}
                    className={cn(
                      "w-full h-[42px] bg-white border rounded-xl px-3.5 text-[14px] text-slate-800 focus:outline-none focus:ring-2 transition-colors cursor-pointer",
                      formErrors.dob
                        ? "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500"
                        : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                    )}
                  />
                  {formErrors.dob && (
                    <span className="text-rose-500 text-[10px] block mt-1 font-bold">{formErrors.dob}</span>
                  )}
                </div>

                <div ref={genderRef} className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold text-slate-700">Gender <span className="text-rose-500">*</span></label>
                  <EduSelect
                    placeholder="Select gender"
                    value={gender}
                    options={[
                      { value: "Male", label: "Male" },
                      { value: "Female", label: "Female" },
                      { value: "Other", label: "Other" }
                    ]}
                    onChange={(val) => {
                      setGender(val);
                      if (formErrors.gender) {
                        setFormErrors(prev => { const copy = { ...prev }; delete copy.gender; return copy; });
                      }
                    }}
                    error={formErrors.gender}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold text-slate-700">Pincode <span className="text-rose-500">*</span></label>
                  <input
                    ref={pincodeRef}
                    type="text"
                    placeholder="Pincode"
                    value={pincode}
                    maxLength={country === "India" ? 6 : undefined}
                    onChange={(e) => {
                      const sanitized = country === "India"
                        ? e.target.value.replace(/\D/g, "").slice(0, 6)
                        : e.target.value;
                      setPincode(sanitized);
                      if (formErrors.pincode) {
                        setFormErrors(prev => { const copy = { ...prev }; delete copy.pincode; return copy; });
                      }
                    }}
                    className={cn(
                      "w-full h-[42px] bg-white border rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-colors",
                      formErrors.pincode
                        ? "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500"
                        : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                    )}
                  />
                  {formErrors.pincode && (
                    <span className="text-rose-500 text-[11px] block mt-0.5 font-bold">{formErrors.pincode}</span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div ref={countryRef} className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold text-slate-700">Country <span className="text-rose-500">*</span></label>
                  <EduSelect
                    placeholder="Select country"
                    value={country}
                    options={[
                      { value: "India", label: "India" },
                      { value: "United States", label: "United States" }
                    ]}
                    onChange={(val) => {
                      setCountry(val);
                      setState("");
                      setCity("");
                      setFormErrors(prev => {
                        const copy = { ...prev };
                        delete copy.country;
                        delete copy.state;
                        delete copy.district;
                        return copy;
                      });
                    }}
                    error={formErrors.country}
                  />
                </div>

                <div ref={stateRef} className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold text-slate-700">State <span className="text-rose-500">*</span></label>
                  <EduSelect
                    placeholder={country ? "Select state" : "Select country first"}
                    value={state}
                    options={(country === "United States" ? usStatesList : indiaStatesList).map(s => ({ value: s, label: s }))}
                    onChange={(val) => {
                      setState(val);
                      setCity("");
                      setFormErrors(prev => {
                        const copy = { ...prev };
                        delete copy.state;
                        delete copy.district;
                        return copy;
                      });
                    }}
                    disabled={!country}
                    searchable={true}
                    error={formErrors.state}
                  />
                </div>

                <div ref={districtRef} className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold text-slate-700">District <span className="text-rose-500">*</span></label>
                  <EduSelect
                    placeholder={state ? "Select district" : "Select state first"}
                    value={city}
                    options={(state ? (country === "United States" ? (usStateDistrictsMap[state] || []) : (indiaStateDistrictsMap[state] || [])) : []).map(d => ({ value: d, label: d }))}
                    onChange={(val) => {
                      setCity(val);
                      setFormErrors(prev => {
                        const copy = { ...prev };
                        delete copy.district;
                        return copy;
                      });
                    }}
                    disabled={!state}
                    searchable={true}
                    emptyMessage={state ? "District data unavailable" : "Select a state first"}
                    error={formErrors.district}
                  />
                </div>
              </div>


              <div className="flex flex-col gap-1.5">
                <label className="text-[13px] font-semibold text-slate-700">Address <span className="text-rose-500">*</span></label>

                <textarea
                  ref={addressRef}
                  placeholder="Enter full address"
                  value={address}
                  rows={2}
                  onChange={(e) => {
                    const val = e.target.value;
                    setAddress(val);
                    if (val.length <= 100) {
                      setFormErrors((prev) => {
                        const copy = { ...prev };
                        delete copy.address;
                        return copy;
                      });
                    } else {
                      setFormErrors((prev) => ({
                        ...prev,
                        address: "Address cannot exceed 100 characters.",
                      }));
                    }
                  }}
                  maxLength={100}
                  className={cn(
                    "w-full bg-white border rounded-xl px-3.5 py-2 text-[14px] text-slate-850 placeholder-slate-400 focus:outline-none focus:ring-2 transition-colors resize-none",
                    formErrors.address
                      ? "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500"
                      : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                  )}
                />
                <div className="flex justify-between items-center mt-0.5">
                  {formErrors.address ? (
                    <span className="text-rose-500 text-[10px] font-bold">{formErrors.address}</span>
                  ) : (
                    <span />
                  )}
                  <span className="text-[10px] text-slate-400 font-semibold">{address.length}/100</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold text-slate-700">Create Password <span className="text-rose-500">*</span></label>
                  <div className="relative">
                    <input
                      ref={passwordRef}
                      type={showPassword ? "text" : "password"}
                      required
                      placeholder="Min. 8 characters"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (formErrors.password) {
                          setFormErrors(prev => { const copy = { ...prev }; delete copy.password; return copy; });
                        }
                      }}
                      className={cn(
                        "w-full h-[42px] bg-white border rounded-xl pl-3.5 pr-10 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-colors font-semibold",
                        formErrors.password
                          ? "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500"
                          : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                      )}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {formErrors.password && (
                    <span className="text-rose-500 text-[10px] block mt-1 font-bold">{formErrors.password}</span>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold text-slate-700">Confirm Password <span className="text-rose-500">*</span></label>
                  <input
                    ref={confirmPasswordRef}
                    type="password"
                    required
                    placeholder="Confirm password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (formErrors.confirmPassword) {
                        setFormErrors(prev => { const copy = { ...prev }; delete copy.confirmPassword; return copy; });
                      }
                    }}
                    className={cn(
                      "w-full h-[42px] bg-white border rounded-xl px-3.5 text-[14px] text-slate-800 focus:outline-none transition-colors",
                      formErrors.confirmPassword
                        ? "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500"
                        : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                    )}
                  />
                  {formErrors.confirmPassword && (
                    <span className="text-rose-505 text-[11px] block mt-0.5 font-bold">{formErrors.confirmPassword}</span>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-5 border-t border-slate-100 mt-6">
                <Link
                  href="/admission-manager/admissions"
                  className="h-10 px-5 border border-slate-200 bg-white hover:bg-slate-55 text-slate-700 font-semibold rounded-xl text-[13px] shadow-xs cursor-pointer transition-all active:scale-95 flex items-center justify-center"
                >
                  Cancel
                </Link>
                <button
                  type="button"
                  onClick={async () => {
                    const isDupEmail = await checkEmailExists(email);
                    const isDupPhone = await checkPhoneExists(phoneCode, phoneNumber);
                    if (isDupEmail || isDupPhone) {
                      const newDups: any = {};
                      if (isDupEmail) newDups.email = "This email address already exists.";
                      if (isDupPhone) newDups.phone = "This phone number already exists.";
                      setDuplicateErrors(newDups);
                      addToast("Please correct duplicate values.", "warning");
                      return;
                    }
                    if (validatePersonalInfo()) {
                      setCompletedSteps(prev => ({ ...prev, 1: true }));
                      setFormStep(2);
                    }
                  }}
                  className="h-10 px-6 bg-[#613AF5] hover:bg-[#4f2de8] text-white font-semibold rounded-xl text-[13px] shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center cursor-pointer"
                >
                  Next
                </button>

              </div>
            </div>
          )}

          {/* STEP 2: ADMISSION DETAILS */}
          {formStep === 2 && (
            <div className="space-y-6 text-left">
              <div>
                <h3 className="text-[16px] font-bold text-slate-800">2. Admission Details</h3>
                <p className="text-[12px] text-slate-500 mt-1 font-semibold">Assign course options, batches allocated, and select instructor status.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold text-slate-700">Course Enrolled In <span className="text-rose-500">*</span></label>
                  <EduSelect
                    placeholder="Select course"
                    value={course}
                    options={coursesList.map((c) => ({ value: c, label: c }))}
                    onChange={(val) => setCourse(val)}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold text-slate-700">Batch Allocated <span className="text-rose-500">*</span></label>
                  <EduSelect
                    placeholder="Select batch"
                    value={batch}
                    options={batchesList.map((b) => ({ value: b, label: b }))}
                    onChange={(val) => setBatch(val)}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold text-slate-700">Assign Trainer / Faculty <span className="text-rose-500">*</span></label>
                  <EduSelect
                    placeholder="Select trainer"
                    value={assignedTrainer}
                    options={trainersList.map((t) => ({ value: t, label: t }))}
                    onChange={(val) => setAssignedTrainer(val)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold text-slate-700">Admission Status <span className="text-rose-500">*</span></label>
                  <EduSelect
                    placeholder="Select status"
                    value={status}
                    options={[
                      { value: "Active", label: "Active" },
                      { value: "Inactive", label: "Inactive" }
                    ]}
                    onChange={(val) => setStatus(val as "Active" | "Inactive")}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold text-slate-700">Fees Paid Progress</label>
                  <EduSelect
                    placeholder="Select fees progress"
                    value={feesProgress}
                    options={[
                      { value: "Fully Paid ($3,500)", label: "Fully Paid ($3,500)" },
                      { value: "Installment 1 ($1,200)", label: "Installment 1 ($1,200)" },
                      { value: "Installment 2 ($1,200)", label: "Installment 2 ($1,200)" },
                      { value: "Pending", label: "Pending" }
                    ]}
                    onChange={(val) => setFeesProgress(val)}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold text-slate-700">Enrollment ID</label>
                  <input
                    type="text"
                    disabled
                    value={studentId}
                    className="w-full h-[42px] bg-slate-50 border border-slate-200 rounded-xl px-3.5 text-[14px] text-slate-400 font-semibold cursor-not-allowed"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-5 border-t border-slate-100 mt-6">
                <button
                  type="button"
                  onClick={() => setFormStep(1)}
                  className="h-10 px-5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-xl text-[13px] shadow-xs cursor-pointer transition-all active:scale-95 flex items-center justify-center"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (validateAdmissionDetails()) {
                      setCompletedSteps(prev => ({ ...prev, 2: true }));
                      setFormStep(3);
                    }
                  }}
                  className="h-10 px-6 bg-[#613AF5] hover:bg-[#4f2de8] text-white font-semibold rounded-xl text-[13px] shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center cursor-pointer"
                >
                  Next
                </button>

              </div>
            </div>
          )}

          {/* STEP 3: ADDITIONAL INFORMATION */}
          {formStep === 3 && (
            <div className="space-y-6 text-left">
              <div>
                <h3 className="text-[16px] font-bold text-slate-800">3. Additional Information</h3>
                <p className="text-[12px] text-slate-500 mt-1 font-semibold">Select referrals, preferred time zones, and key notes.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold text-slate-700">Referral / How did you hear about us?</label>
                  <EduSelect
                    placeholder="Select referral source"
                    value={referralSource}
                    options={[
                      { value: "Website", label: "Website" },
                      { value: "Counsellor", label: "Counsellor" },
                      { value: "Referral", label: "Referral" },
                      { value: "Walk-in", label: "Walk-in" },
                      { value: "Social Media", label: "Social Media" },
                      { value: "Others", label: "Others" }
                    ]}
                    onChange={(val) => setReferralSource(val)}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold text-slate-700">Preferred Contact Time</label>
                  <EduSelect
                    placeholder="Select preferred time"
                    value={contactTime}
                    options={[
                      { value: "Anytime", label: "Anytime" },
                      { value: "Morning (9 AM - 12 PM)", label: "Morning (9 AM - 12 PM)" },
                      { value: "Afternoon (12 PM - 4 PM)", label: "Afternoon (12 PM - 4 PM)" },
                      { value: "Evening (4 PM - 7 PM)", label: "Evening (4 PM - 7 PM)" }
                    ]}
                    onChange={(val) => setContactTime(val)}
                  />
                </div>
              </div>              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold text-slate-700">
                    Admission Date <span className="text-rose-500">*</span>
                  </label>
                  <input
                    ref={admissionDateRef}
                    type="date"
                    max={localTodayStr}
                    value={followUpDate}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFollowUpDate(val);
                      if (val) {
                        const dateVal = new Date(val);
                        if (!isNaN(dateVal.getTime())) {
                          if (val <= localTodayStr) {
                            setFormErrors((prev) => {
                              const copy = { ...prev };
                              delete copy.admissionDate;
                              return copy;
                            });
                          } else {
                            setFormErrors((prev) => ({
                              ...prev,
                              admissionDate: "Admission date cannot be in the future.",
                            }));
                          }
                        } else {
                          setFormErrors((prev) => ({
                            ...prev,
                            admissionDate: "Enter a valid admission date.",
                          }));
                        }
                      } else {
                        setFormErrors((prev) => ({
                          ...prev,
                          admissionDate: "Admission date is required.",
                        }));
                      }
                    }}
                    className={cn(
                      "w-full h-[42px] bg-white border rounded-xl px-3.5 text-[14px] text-slate-800 focus:outline-none focus:ring-2 transition-colors cursor-pointer",
                      formErrors.admissionDate
                        ? "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500"
                        : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                    )}
                  />
                  {formErrors.admissionDate && (
                    <span className="text-rose-500 text-[10px] block mt-1 font-bold">
                      {formErrors.admissionDate}
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold text-slate-700">Remarks / Notes</label>
                  <textarea
                    ref={notesRef}
                    placeholder="Enter notes..."
                    value={notes}
                    rows={2}
                    onChange={(e) => {
                      const val = e.target.value;
                      setNotes(val);
                      if (val.length <= 200) {
                        setFormErrors((prev) => {
                          const copy = { ...prev };
                          delete copy.notes;
                          return copy;
                        });
                      } else {
                        setFormErrors((prev) => ({
                          ...prev,
                          notes: "Notes cannot exceed 200 characters.",
                        }));
                      }
                    }}
                    maxLength={200}
                    className={cn(
                      "w-full bg-white border rounded-xl px-3.5 py-2 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-colors resize-none font-semibold text-slate-700",
                      formErrors.notes
                        ? "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500"
                        : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                    )}
                  />
                  <div className="flex justify-between items-center mt-0.5">
                    {formErrors.notes ? (
                      <span className="text-rose-500 text-[10px] font-bold">
                        {formErrors.notes}
                      </span>
                    ) : (
                      <span />
                    )}
                    <span className="text-[10px] text-slate-400 font-semibold">{notes.length}/200</span>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-5 border-t border-slate-100 mt-6">
                <button
                  type="button"
                  onClick={() => setFormStep(2)}
                  className="h-10 px-5 border border-slate-200 bg-white hover:bg-slate-55 text-slate-700 font-semibold rounded-xl text-[13px] shadow-xs cursor-pointer transition-all active:scale-95 flex items-center justify-center"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (validateAdditionalInfo()) {
                      setCompletedSteps(prev => ({ ...prev, 3: true }));
                      setFormStep(4);
                    }
                  }}
                  className="h-10 px-6 bg-[#613AF5] hover:bg-[#4f2de8] text-white font-semibold rounded-xl text-[13px] shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          )}



          {/* STEP 4: PREVIEW & REVIEW */}
          {formStep === 4 && (
            <div className="space-y-6 text-left">
              <div>
                <h3 className="text-[16px] font-bold text-slate-800 font-extrabold">4. Preview &amp; Review</h3>
                <p className="text-[12px] text-slate-500 mt-1 font-semibold">Review entered data before saving admission credentials.</p>
              </div>

              <div className="flex flex-col items-center py-4 bg-slate-50/50 border border-slate-100 rounded-2xl mb-4">
                <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-violet-600 to-indigo-600 text-white font-extrabold flex items-center justify-center text-3xl shadow-md shadow-violet-200 overflow-hidden">
                  {profileImagePreview ? (
                    <img src={profileImagePreview} alt="Preview Avatar" className="w-full h-full object-cover" />
                  ) : (
                    previewLetter
                  )}
                </div>
                <h4 className="text-[16px] font-extrabold text-slate-800 mt-3">
                  {previewName}
                </h4>
                <p className="text-[12px] text-slate-500 mt-0.5">
                  {previewEmail}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-[13px] font-semibold text-slate-655">
                {/* Personal Info Review */}
                <div className="bg-slate-50/50 border border-slate-150 rounded-2xl p-5 space-y-3">
                  <h4 className="text-[12px] font-extrabold text-[#613AF5] uppercase tracking-wider border-b border-slate-200 pb-1.5">
                    Personal Information
                  </h4>
                  <div className="space-y-2">
                    <div className="flex justify-between border-b border-slate-100 pb-1">
                      <span className="text-slate-400">Phone</span>
                      <span className="text-slate-800 font-bold">{previewPhone}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-100 pb-1">
                      <span className="text-slate-400">Alternate Phone</span>
                      <span className="text-slate-800 font-bold">{altPhoneNumber ? `${altPhoneCode} ${altPhoneNumber}` : "Not Entered"}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-100 pb-1">
                      <span className="text-slate-400">Date of Birth</span>
                      <span className="text-slate-800 font-bold">{dob || "Not Entered"}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-100 pb-1">
                      <span className="text-slate-400">Gender</span>
                      <span className="text-slate-800 font-bold">{gender || "Not Selected"}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-100 pb-1">
                      <span className="text-slate-400">Location</span>
                      <span className="text-slate-800 font-bold">
                        {[city, state, country].filter(Boolean).join(", ") || "Not Entered"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Pincode</span>
                      <span className="text-slate-800 font-bold">{pincode || "Not Entered"}</span>
                    </div>
                    <div className="flex justify-between pt-1 border-t border-slate-100">
                      <span className="text-slate-400">Address</span>
                      <span className="text-slate-800 font-bold truncate max-w-[200px]" title={address}>
                        {address || "Not Entered"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Admission Details Review */}
                <div className="bg-slate-50/50 border border-slate-150 rounded-2xl p-5 space-y-3">
                  <h4 className="text-[12px] font-extrabold text-[#613AF5] uppercase tracking-wider border-b border-slate-200 pb-1.5">
                    Admission Details
                  </h4>
                  <div className="space-y-2">
                    <div className="flex justify-between border-b border-slate-100 pb-1">
                      <span className="text-slate-400">Course Enrolled</span>
                      <span className="text-slate-800 font-bold">{course}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-100 pb-1">
                      <span className="text-slate-400">Batch Allocated</span>
                      <span className="text-slate-800 font-bold">{batch || "Not Selected"}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-100 pb-1">
                      <span className="text-slate-400">Assigned Trainer</span>
                      <span className="text-slate-800 font-bold">{assignedTrainer || "Not Selected"}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-100 pb-1">
                      <span className="text-slate-400">Admission Status</span>
                      <span className={`px-2 py-0.5 rounded-[4px] text-[10px] font-bold border ${status === "Active" ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-rose-50 text-rose-700 border-rose-100"}`}>
                        {status}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-slate-100 pb-1">
                      <span className="text-slate-400">Fees Paid Progress</span>
                      <span className="text-slate-800 font-bold">{feesProgress}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Enrollment ID</span>
                      <span className="text-slate-800 font-bold font-mono">{studentId}</span>
                    </div>
                  </div>
                </div>

                {/* Additional Information Review */}
                <div className="bg-slate-50/50 border border-slate-150 rounded-2xl p-5 col-span-full space-y-3">
                  <h4 className="text-[12px] font-extrabold text-[#613AF5] uppercase tracking-wider border-b border-slate-200 pb-1.5">
                    Additional Information
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex justify-between border-b border-slate-100 pb-1">
                      <span className="text-slate-400">Referral Source</span>
                      <span className="text-slate-800 font-bold">{referralSource || "Not Entered"}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-100 pb-1">
                      <span className="text-slate-400">Preferred Contact Time</span>
                      <span className="text-slate-800 font-bold">{contactTime || "Not Entered"}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-100 pb-1">
                      <span className="text-slate-400">Admission Date</span>
                      <span className="text-slate-800 font-bold">{getFormattedAdmissionDate(followUpDate) || "Not Entered"}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-100 pb-1">
                      <span className="text-slate-400">Notes / Remarks</span>
                      <span className="text-slate-800 font-bold truncate max-w-[200px]" title={notes}>{notes || "Not Entered"}</span>
                    </div>

                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-5 border-t border-slate-100 mt-6">
                <button
                  type="button"
                  onClick={() => setFormStep(3)}
                  className="h-10 px-5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-xl text-[13px] shadow-xs cursor-pointer transition-all active:scale-95 flex items-center justify-center"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleSaveAdmission}
                  className="h-10 px-6 bg-[#613AF5] hover:bg-[#4f2de8] text-white font-semibold rounded-xl text-[13px] shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center cursor-pointer"
                >
                  Save Admission
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
