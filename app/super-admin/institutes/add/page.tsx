"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import styles from "./page.module.css";
import { Calendar, ChevronDown, ChevronLeft, Save, UploadCloud, X } from "lucide-react";

export default function AddInstitutePage() {
  const [form, setForm] = useState({
    name: "",
    code: "",
    owner: "",
    plan: "",
    shortName: "",
    email: "",
    phone: "",
    website: "",
    address1: "",
    address2: "",
    city: "",
    state: "",
    country: "India",
    pincode: "",
    instituteType: "",
    establishedOn: "",
    studentCapacity: "",
    description: "",
    statusActive: true,
    allowLogin: true,
    sendWelcomeEmail: true
  });

  const router = useRouter();

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const target = event.target as HTMLInputElement;
    const next = target.type === "checkbox" ? target.checked : target.value;
    setForm((current) => ({ ...current, [target.name]: next }));
  };

  const handleSave = async () => {
    if (!form.name || !form.code || !form.owner || !form.plan) {
      alert("Please fill in all required fields (Name, Code, Owner, Plan).");
      return;
    }

    try {
      const addressString = [
        form.address1,
        form.address2,
        form.city,
        form.state,
        form.country,
        form.pincode
      ].filter(Boolean).join(", ");

      const ownerEmail = form.email || `${form.code.toLowerCase()}@example.com`;
      const ownerId = `USR-OWNER-${Math.floor(100 + Math.random() * 900)}`;

      const { data, error } = await supabase
        .from("institutes")
        .insert([{
          name: form.name,
          code: form.code,
          contact_person: form.owner,
          plan_name: form.plan,
          email: ownerEmail,
          phone: form.phone || null,
          status: form.statusActive ? "Active" : "Pending",
          address: addressString || null
        }]);

      if (error) {
        console.warn("Error inserting institute:", error);
        alert(`Error: ${error.message}`);
      } else {
        try {
          // Sync new Institute Owner to users table
          await supabase.from("users").insert([{
            id: ownerId,
            name: form.owner,
            email: ownerEmail,
            phone: form.phone || null,
            role: "Institute Owner",
            department: "Management",
            status: "Active",
            created_by_id: "USR-SUPER-ADMIN-01",
            reporting_to_id: "USR-SUPER-ADMIN-01",
            date_of_joining: new Date().toISOString().split("T")[0]
          }]);
        } catch (syncErr) {
          console.warn("Failed to create Institute Owner user:", syncErr);
        }
        try {
          await supabase.from("system_logs").insert([{
            timestamp: new Date().toISOString(),
            user_name: "Super Admin",
            user_email: "admin@educrm.ai",
            module: "Institutes",
            action: "Created",
            action_status: "success",
            details: `Created new institute: ${form.name}`,
            ip_address: "127.0.0.1",
            log_level: "Info"
          }]);
        } catch (logErr) {
          console.warn("Could not write to system_logs:", logErr);
        }
        alert("Institute saved successfully!");
        router.push("/super-admin/institutes");
      }
    } catch (err) {
      console.warn("Unexpected error:", err);
      alert("An unexpected error occurred.");
    }
  };

  return (
    <div className={styles.pageContainer}>
      <header className={styles.headerContainer}>
        <div className={styles.headerLeft}>
          <Link href="/super-admin/institutes" className={styles.backButton} aria-label="Back to institutes">
            <ChevronLeft />
          </Link>
          <div>
            <div className={styles.breadcrumb}>Institutes &gt; Add New Institute</div>
            <h1 className="page-title">Add New Institute</h1>
            <p className="page-subtitle">Create a new institute and configure basic information.</p>
          </div>
        </div>
        <div className={styles.pageActions}>
          <Link href="/super-admin/institutes" className="btn-outline">
            <X className="h-4 w-4" />
            Cancel
          </Link>
          <button type="button" className="btn-primary" onClick={handleSave}>
            <Save className="h-4 w-4" />
            Save Institute
          </button>
        </div>
      </header>

      <form className={styles.formPanel}>
        <section className={styles.section}>
          <SectionTitle number="1" title="Basic Information" subtitle="Enter basic details about the institute." />
          <div className={styles.gridFour}>
            <Field label="Institute Name" required>
              <input name="name" value={form.name} onChange={handleChange} placeholder="Enter institute name" />
            </Field>
            <Field label="Institute Code" required>
              <input name="code" value={form.code} onChange={handleChange} placeholder="Enter unique code" />
            </Field>
            <Field label="Owner" required>
              <input name="owner" value={form.owner} onChange={handleChange} placeholder="Enter owner name" />
            </Field>
            <Field label="Plan" required icon>
              <select name="plan" value={form.plan} onChange={handleChange}>
                <option value="">Select plan</option>
                <option>Basic</option>
                <option>Professional</option>
                <option>Enterprise</option>
                <option>Trial</option>
              </select>
            </Field>
            <Field label="Short Name">
              <input name="shortName" value={form.shortName} onChange={handleChange} placeholder="Enter short name (optional)" />
            </Field>
            <Field label="Email">
              <input name="email" value={form.email} onChange={handleChange} placeholder="Enter email address" />
            </Field>
            <Field label="Phone">
              <div className={styles.phoneInput}>
                <span>+91</span>
                <ChevronDown />
                <input name="phone" value={form.phone} onChange={handleChange} placeholder="Enter phone number" />
              </div>
            </Field>
            <Field label="Website">
              <input name="website" value={form.website} onChange={handleChange} placeholder="Enter website URL (optional)" />
            </Field>
          </div>
        </section>

        <section className={styles.section}>
          <SectionTitle number="2" title="Address Information" subtitle="Enter the institute's address details." />
          <div className={styles.gridFour}>
            <Field label="Address Line 1" required>
              <input name="address1" value={form.address1} onChange={handleChange} placeholder="Enter address line 1" />
            </Field>
            <Field label="Address Line 2">
              <input name="address2" value={form.address2} onChange={handleChange} placeholder="Enter address line 2 (optional)" />
            </Field>
            <Field label="City" required>
              <input name="city" value={form.city} onChange={handleChange} placeholder="Enter city" />
            </Field>
            <Field label="State" required>
              <input name="state" value={form.state} onChange={handleChange} placeholder="Enter state" />
            </Field>
            <Field label="Country" required icon>
              <select name="country" value={form.country} onChange={handleChange}>
                <option>India</option>
              </select>
            </Field>
            <Field label="Pincode" required>
              <input name="pincode" value={form.pincode} onChange={handleChange} placeholder="Enter pincode" />
            </Field>
          </div>
        </section>

        <section className={styles.section}>
          <SectionTitle number="3" title="Additional Information" subtitle="Enter other relevant information about the institute." />
          <div className={styles.gridFour}>
            <Field label="Institute Type" icon>
              <select name="instituteType" value={form.instituteType} onChange={handleChange}>
                <option value="">Select type</option>
                <option>Coaching Center</option>
              </select>
            </Field>
            <Field label="Established On" suffix={<Calendar />}>
              <input name="establishedOn" value={form.establishedOn} onChange={handleChange} placeholder="Select date" />
            </Field>
            <Field label="Student Capacity">
              <input name="studentCapacity" value={form.studentCapacity} onChange={handleChange} placeholder="Enter capacity" />
            </Field>
            <Field label="Description">
              <textarea name="description" value={form.description} onChange={handleChange} placeholder="Enter description (optional)" />
            </Field>
          </div>
        </section>

        <section className={`${styles.section} ${styles.settingsSection}`}>
          <SectionTitle number="4" title="Settings" subtitle="Configure initial status and preferences." />
          <div className={styles.settingsGrid}>
            <Toggle label="Status" description="Active" name="statusActive" checked={form.statusActive} onChange={handleChange} />
            <Toggle label="Allow Login" description="Yes, allow users to login" name="allowLogin" checked={form.allowLogin} onChange={handleChange} />
            <Toggle label="Send Welcome Email" description="Yes, send welcome email to owner" name="sendWelcomeEmail" checked={form.sendWelcomeEmail} onChange={handleChange} />
            <div className={styles.logoField}>
              <span>Logo (Optional)</span>
              <button type="button" className={styles.logoUploadBox}>
                <span className={styles.logoUploadIconWrapper}><UploadCloud /></span>
                <span>
                  <strong>Click to upload or drag & drop</strong>
                  <em>PNG, JPG or JPEG (Max. 2MB)</em>
                </span>
              </button>
            </div>
          </div>
        </section>
      </form>
    </div>
  );
}

function SectionTitle({ number, title, subtitle }: { number: string; title: string; subtitle: string }) {
  return (
    <div className={styles.sectionTitle}>
      <span>{number}</span>
      <div>
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </div>
    </div>
  );
}

function Field({
  label,
  required,
  icon,
  suffix,
  children
}: {
  label: string;
  required?: boolean;
  icon?: boolean;
  suffix?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <label className={styles.formField}>
      <span>{label}{required && <em>*</em>}</span>
      <div className={styles.fieldControl}>
        {children}
        {icon && <ChevronDown className={styles.controlIcon} />}
        {suffix && <span className={styles.controlSuffix}>{suffix}</span>}
      </div>
    </label>
  );
}

function Toggle({
  label,
  description,
  name,
  checked,
  onChange
}: {
  label: string;
  description: string;
  name: string;
  checked: boolean;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <div className={styles.toggleFieldContainer}>
      <span className={styles.toggleLabel}>{label}</span>
      <div className={styles.toggleControl}>
        <label className={styles.switch}>
          <input type="checkbox" name={name} checked={checked} onChange={onChange} />
          <i />
        </label>
        <span className={styles.toggleDescription}>{description}</span>
      </div>
    </div>
  );
}
