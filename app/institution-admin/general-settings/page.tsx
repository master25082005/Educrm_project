"use client";

import React, { useState, useEffect } from "react";
import {
    Save,
    RefreshCw,
    Trash2,
    Plus,
    Upload,
    MapPin,
    Mail,
    Phone,
    Globe,
    Copy,
    Webhook,
    Key,
    Shield,
    FileText,
    Clock,
    Laptop,
    Lock,
    Bell,
    Calendar,
    Gauge,
    CheckCircle,
    AlertOctagon,
    Server,
    AlertTriangle,
    Play,
    Share2,
    CheckSquare,
    MoreVertical,
    Download,
    Eye,
    EyeOff,
    Database,
    HardDrive,
    Cpu,
    Link as LinkIcon
} from "lucide-react";
import { cn } from "@/lib/utils/cn";

// Define Types for settings state
interface GradeItem {
    grade: string;
    point: string;
    minPercent: number;
    maxPercent: number;
}

interface TemplateItem {
    name: string;
    subject: string;
    lastUpdated: string;
}

interface NotificationPreference {
    email: boolean;
    sms: boolean;
    whatsapp: boolean;
}

interface NotificationMatrix {
    newLead: NotificationPreference;
    newApp: NotificationPreference;
    feePayment: NotificationPreference;
    dueReminders: NotificationPreference;
    attendanceAlerts: NotificationPreference;
    systemAlerts: NotificationPreference;
}

export default function GeneralSettingsPage() {
    // Tab Management
    const tabs = [
        "General",
        "Institute Profile",
        "Academic",
        "Finance",
        "Communication",
        "Integrations",
        "Security",
        "Backup & Restore",
        "System"
    ];
    const [activeTab, setActiveTab] = useState("General");
    const [showSavedToast, setShowSavedToast] = useState(false);

    // --- STATE FOR ALL CONFIGURATIONS ---

    // 1. General Tab States
    const [dateFormat, setDateFormat] = useState("31 May 2025 (DD MMM YYYY)");
    const [timeFormat, setTimeFormat] = useState("12 Hour (10:30 AM)");
    const [currency, setCurrency] = useState("INR (₹) - Indian Rupee");
    const [timezone, setTimezone] = useState("(GMT+05:30) Asia/Kolkata");
    const [language, setLanguage] = useState("English");
    const [itemsPerPage, setItemsPerPage] = useState("10");

    const [fromName, setFromName] = useState("EduCRM AI");
    const [fromEmail, setFromEmail] = useState("noreply@educrm.ai");
    const [replyToEmail, setReplyToEmail] = useState("support@educrm.ai");
    const [emailSignature, setEmailSignature] = useState("Thanks & Regards,\nEduCRM AI Team");

    const [emailNotifications, setEmailNotifications] = useState(true);
    const [smsNotifications, setSmsNotifications] = useState(true);
    const [appNotifications, setAppNotifications] = useState(true);
    const [marketingEmails, setMarketingEmails] = useState(false);
    const [dailySummary, setDailySummary] = useState(true);

    const [cacheDuration, setCacheDuration] = useState("1 Hour");
    const [imageQuality, setImageQuality] = useState("High");
    const [fileUploadLimit, setFileUploadLimit] = useState("10 MB");
    const [enableDataCompression, setEnableDataCompression] = useState(true);
    const [isOptimizing, setIsOptimizing] = useState(false);

    const [sessionTimeout, setSessionTimeout] = useState("30 Minutes");
    const [passwordExpiry, setPasswordExpiry] = useState("90 Days");
    const [twoFactorAuth, setTwoFactorAuth] = useState(true);
    const [loginAlerts, setLoginAlerts] = useState(true);
    const [ipRestriction, setIpRestriction] = useState(false);

    const [defaultLandingPage, setDefaultLandingPage] = useState("Dashboard");
    const [systemTheme, setSystemTheme] = useState("Light");
    const [sidebarMenuStyle, setSidebarMenuStyle] = useState("Compact");
    const [enableBetaFeatures, setEnableBetaFeatures] = useState(false);
    const [showTips, setShowTips] = useState(true);

    // 2. Institute Profile States
    const [instituteName, setInstituteName] = useState("EduCRM AI Institute");
    const [instituteCode, setInstituteCode] = useState("ECI001");
    const [instituteType, setInstituteType] = useState("Private");
    const [regNumber, setRegNumber] = useState("U80900DL2020PTC123456");
    const [estYear, setEstYear] = useState("2020");
    const [affiliatedTo, setAffiliatedTo] = useState("University of Delhi");
    const [shortName, setShortName] = useState("ECI");
    const [gstNumber, setGstNumber] = useState("07ABCDE1234F1Z5");
    const [website, setWebsite] = useState("https://educrm.ai");

    const [address, setAddress] = useState("123, Education Street, Knowledge Park, New Delhi - 110001, India");
    const [email, setEmail] = useState("info@educrm.ai");
    const [phone, setPhone] = useState("+91 98765 43210");
    const [altPhone, setAltPhone] = useState("+91 91234 56789");
    const [city, setCity] = useState("New Delhi");
    const [profileState, setProfileState] = useState("Delhi");
    const [country, setCountry] = useState("India");
    const [pincode, setPincode] = useState("110001");

    const [logoUrl, setLogoUrl] = useState("");
    const [faviconUrl, setFaviconUrl] = useState("");
    const [primaryColor, setPrimaryColor] = useState("#6C3AFF");
    const [secondaryColor, setSecondaryColor] = useState("#1E293B");
    const [aboutInstitute, setAboutInstitute] = useState(
        "EduCRM AI Institute is committed to providing quality education and holistic development through innovative teaching and learning methods."
    );

    // 3. Academic States
    const [academicYear, setAcademicYear] = useState("2025-2026");
    const [startMonth, setStartMonth] = useState("April");
    const [endMonth, setEndMonth] = useState("March");
    const [semesterSystem, setSemesterSystem] = useState("Semester");
    const [numSemesters, setNumSemesters] = useState("2");

    const [gradingSystem, setGradingSystem] = useState("Letter Grade");
    const [passingGrade, setPassingGrade] = useState("C");
    const [gradePointType, setGradePointType] = useState("4.0 Scale");
    const [enableGradePoints, setEnableGradePoints] = useState(true);

    const [minAttendance, setMinAttendance] = useState("75");
    const [attendanceType, setAttendanceType] = useState("Daily");
    const [allowAttendanceEdit, setAllowAttendanceEdit] = useState("Up to 3 Days");
    const [considerHolidays, setConsiderHolidays] = useState(true);

    const [subjectPrefix, setSubjectPrefix] = useState("SUB");
    const [subjectLength, setSubjectLength] = useState("3");

    const [defaultExamType, setDefaultExamType] = useState("Internal");
    const [defaultExamPublish, setDefaultExamPublish] = useState("Publish Immediately");
    const [allowRevaluation, setAllowRevaluation] = useState(true);

    const [subjectElectives, setSubjectElectives] = useState(true);
    const [academicAdvising, setAcademicAdvising] = useState(true);
    const [classTimetable, setClassTimetable] = useState(true);
    const [prerequisites, setPrerequisites] = useState(true);
    const [backlogs, setBacklogs] = useState(true);
    const [autoPromote, setAutoPromote] = useState(false);

    const [grades, setGrades] = useState<GradeItem[]>([
        { grade: "A+", point: "4.0", minPercent: 90, maxPercent: 100 },
        { grade: "A", point: "3.6", minPercent: 80, maxPercent: 89 },
        { grade: "B+", point: "3.2", minPercent: 70, maxPercent: 79 },
        { grade: "B", point: "2.8", minPercent: 60, maxPercent: 69 },
        { grade: "C", point: "2.0", minPercent: 50, maxPercent: 59 },
        { grade: "D", point: "1.0", minPercent: 40, maxPercent: 49 },
        { grade: "F", point: "0.0", minPercent: 0, maxPercent: 39 }
    ]);

    // 4. Finance States
    const [finCurrency, setFinCurrency] = useState("INR (₹) - Indian Rupee");
    const [currencyPosition, setCurrencyPosition] = useState("Before Amount (₹100.00)");
    const [finStartMonth, setFinStartMonth] = useState("April");
    const [finStartDate, setFinStartDate] = useState("2025-04-01");
    const [finEndDate, setFinEndDate] = useState("2026-03-31");

    const [onlinePayment, setOnlinePayment] = useState(true);
    const [acceptedPaymentMethods, setAcceptedPaymentMethods] = useState<string[]>(["Net Banking", "UPI", "Cards", "Wallets"]);
    const [paymentGateway, setPaymentGateway] = useState("Razorpay");
    const [autoReceiptGen, setAutoReceiptGen] = useState(true);
    const [receiptPrefix, setReceiptPrefix] = useState("RCPT");
    const [nextReceiptNum, setNextReceiptNum] = useState("1001");

    const [discountAllowed, setDiscountAllowed] = useState(true);
    const [concessionAllowed, setConcessionAllowed] = useState(true);
    const [maxDiscount, setMaxDiscount] = useState("20");
    const [maxConcession, setMaxConcession] = useState("30");
    const [discountApprovalRequired, setDiscountApprovalRequired] = useState(true);

    const [lateFeeApplicable, setLateFeeApplicable] = useState(true);
    const [lateFeeType, setLateFeeType] = useState("By Flat Amount");
    const [lateFeeGrace, setLateFeeGrace] = useState("5");
    const [reminderBeforeDue, setReminderBeforeDue] = useState("3");
    const [maxInstallments, setMaxInstallments] = useState("6");

    const [gstApplicable, setGstApplicable] = useState(true);
    const [gstType, setGstType] = useState("Inclusive");
    const [finGstNumber, setFinGstNumber] = useState("07ABCDE1234F1Z5");
    const [gstPercentage, setGstPercentage] = useState("18");
    const [tdsApplicable, setTdsApplicable] = useState(false);
    const [tdsPercentage, setTdsPercentage] = useState("10");

    const [autoReconcile, setAutoReconcile] = useState(true);
    const [lockFinancialYear, setLockFinancialYear] = useState(false);
    const [showTaxBreakdown, setShowTaxBreakdown] = useState("Round off to nearest value");
    const [taxRoundoffValue, setTaxRoundoffValue] = useState("0.01");

    // 5. Communication States
    const [smtpHost, setSmtpHost] = useState("smtp.sendgrid.net");
    const [smtpPort, setSmtpPort] = useState("587");
    const [smtpUsername, setSmtpUsername] = useState("apikey");
    const [smtpPassword, setSmtpPassword] = useState("SG.x8239sd832jhsd832jh.9382jshd9283jhsd9823");
    const [showSmtpPass, setShowSmtpPass] = useState(false);
    const [commFromEmail, setCommFromEmail] = useState("no-reply@educrm.ai");
    const [commFromName, setCommFromName] = useState("EduCRM AI");
    const [smtpUseSSL, setSmtpUseSSL] = useState(true);
    const [smtpUseAuth, setSmtpUseAuth] = useState(true);

    const [smsProvider, setSmsProvider] = useState("Twilio");
    const [smsAccountSid, setSmsAccountSid] = useState("ACb1234567890abcdeft1234567890");
    const [smsAuthToken, setSmsAuthToken] = useState("2098dsh8932jksdf8932");
    const [showSmsToken, setShowSmsToken] = useState(false);
    const [smsFromNumber, setSmsFromNumber] = useState("+91 98765 43210");
    const [smsTemplate, setSmsTemplate] = useState("Default Template");
    const [smsEnabled, setSmsEnabled] = useState(true);

    const [waEnabled, setWaEnabled] = useState(true);
    const [waPhoneId, setWaPhoneId] = useState("123456789012345");
    const [waAccessToken, setWaAccessToken] = useState("EAAG3249jshd8329jshd8923");
    const [showWaToken, setShowWaToken] = useState(false);

    const [preferredChannel, setPreferredChannel] = useState("Email");
    const [timeSlot, setTimeSlot] = useState("09:00 AM - 06:00 PM");
    const [dndHolidays, setDndHolidays] = useState(true);

    const [isSendingEmailTest, setIsSendingEmailTest] = useState(false);
    const [isSendingSmsTest, setIsSendingSmsTest] = useState(false);

    const [notificationMatrix, setNotificationMatrix] = useState<NotificationMatrix>({
        newLead: { email: true, sms: true, whatsapp: true },
        newApp: { email: true, sms: true, whatsapp: true },
        feePayment: { email: true, sms: true, whatsapp: true },
        dueReminders: { email: true, sms: true, whatsapp: true },
        attendanceAlerts: { email: true, sms: true, whatsapp: true },
        systemAlerts: { email: true, sms: true, whatsapp: true }
    });

    const [templates, setTemplates] = useState<TemplateItem[]>([
        { name: "New Application", subject: "Your application has been received", lastUpdated: "31 May 2025" },
        { name: "Welcome Email", subject: "Welcome to {{institute_name}}", lastUpdated: "31 May 2025" },
        { name: "Fee Receipt", subject: "Fee receipt for {{receipt_no}}", lastUpdated: "31 May 2025" },
        { name: "Password Reset", subject: "Reset your password", lastUpdated: "31 May 2025" },
        { name: "Admission Confirmation", subject: "Admission confirmation", lastUpdated: "31 May 2025" }
    ]);

    // 6. Integrations States
    const [integrations, setIntegrations] = useState([
        { id: "gworkspace", name: "Google Workspace", description: "Sync users, calendar events, and contacts.", connected: true },
        { id: "m365", name: "Microsoft 365", description: "Sync users, calendar events, and OneDrive files.", connected: true },
        { id: "twilio", name: "Twilio SMS", description: "Send SMS notifications to students and parents.", connected: true },
        { id: "sendgrid", name: "SendGrid Email", description: "Reliable email delivery for bulk emails.", connected: true },
        { id: "razorpay", name: "Razorpay", description: "Accept online payments and manage transactions.", connected: true },
        { id: "payu", name: "PayU", description: "Accept online payments and manage transactions.", connected: false },
        { id: "whatsapp", name: "WhatsApp Business", description: "Send WhatsApp messages and notifications.", connected: true },
        { id: "zoom", name: "Zoom", description: "Integrate for online classes and meetings.", connected: false },
        { id: "ganalytics", name: "Google Analytics 4", description: "Track website and application analytics.", connected: true },
        { id: "meta", name: "Meta (Facebook) Lead Ads", description: "Capture leads from Facebook Lead Ads.", connected: false },
        { id: "slack", name: "Slack", description: "Receive important alerts and notifications.", connected: false },
        { id: "aws", name: "Cloud Storage (AWS S3)", description: "Store and manage files securely.", connected: false }
    ]);
    const [enableWebhooks, setEnableWebhooks] = useState(true);
    const [webhookUrl, setWebhookUrl] = useState("https://api.yourdomain.com/webhook/educrm");
    const [webhookEvents, setWebhookEvents] = useState([
        "New Lead",
        "New Application",
        "Fee Payment",
        "Admission Confirmed",
        "Attendance Alert"
    ]);
    const [webhookSecretKey, setWebhookSecretKey] = useState("whsec_72834d9823jhsd9823jhsd8923");
    const [showWebhookSecret, setShowWebhookSecret] = useState(false);

    const [enableApiAccess, setEnableApiAccess] = useState(true);
    const [apiBaseUrl, setApiBaseUrl] = useState("https://api.educrm.ai/v1");
    const [apiKey, setApiKey] = useState("api_key_8239sd832jhsd832jh9382jshd9283");
    const [showApiKey, setShowApiKey] = useState(false);
    const [apiRateLimit, setApiRateLimit] = useState("1000 requests per hour");

    const [integrationLogs, setIntegrationLogs] = useState([
        { service: "Twilio SMS", event: "Send SMS", status: "Success", message: "SMS sent successfully to +91 98765 43210", dateTime: "31 May 2025, 10:20 AM" },
        { service: "SendGrid Email", event: "Send Email", status: "Success", message: "Email sent to john.doe@example.com", dateTime: "31 May 2025, 10:15 AM" },
        { service: "Razorpay", event: "Payment Received", status: "Success", message: "Payment of ₹15,000 received. Payment ID: pay_Qwerty123", dateTime: "31 May 2025, 10:10 AM" },
        { service: "WhatsApp Business", event: "Send Message", status: "Failed", message: "Failed to send message. Invalid phone number.", dateTime: "31 May 2025, 10:05 AM" }
    ]);

    // 7. Security Tab States
    const [minPasswordLength, setMinPasswordLength] = useState("8");
    const [reqUppercase, setReqUppercase] = useState(true);
    const [reqLowercase, setReqLowercase] = useState(true);
    const [reqNumbers, setReqNumbers] = useState(true);
    const [reqSpecialChar, setReqSpecialChar] = useState(true);
    const [passwordExpirySec, setPasswordExpirySec] = useState("90");
    const [preventPasswordReuse, setPreventPasswordReuse] = useState("5");

    const [enable2FA, setEnable2FA] = useState(true);
    const [enable2FAAdmin, setEnable2FAAdmin] = useState(true);
    const [enable2FAStaff, setEnable2FAStaff] = useState(true);
    const [methods2FATOTP, setMethods2FATOTP] = useState(true);
    const [methods2FASMS, setMethods2FASMS] = useState(true);
    const [methods2FAEmail, setMethods2FAEmail] = useState(true);

    const [maxLoginAttempts, setMaxLoginAttempts] = useState("5");
    const [lockoutDuration, setLockoutDuration] = useState("30");
    const [sessionTimeoutSec, setSessionTimeoutSec] = useState("30");
    const [rememberMeDuration, setRememberMeDuration] = useState("7");
    const [allowMultipleDevices, setAllowMultipleDevices] = useState(true);

    const [forceLogoutOnPassChange, setForceLogoutOnPassChange] = useState(true);
    const [limitActiveSessions, setLimitActiveSessions] = useState(true);
    const [maxActiveSessions, setMaxActiveSessions] = useState("3");

    const [enableIpRestrictions, setEnableIpRestrictions] = useState(true);
    const [allowedIPs, setAllowedIPs] = useState("192.168.1.1\n192.168.1.0/24\n103.21.244.0/22");

    const [newDeviceLoginAlert, setNewDeviceLoginAlert] = useState(true);
    const [loginAttemptFailuresAlert, setLoginAttemptFailuresAlert] = useState(true);
    const [passwordChangeAlert, setPasswordChangeAlert] = useState(true);
    const [suspiciousActivitiesAlert, setSuspiciousActivitiesAlert] = useState(true);
    const [securityAlertEmail, setSecurityAlertEmail] = useState("security@educrm.ai");

    const [encryptSensitiveData, setEncryptSensitiveData] = useState(true);
    const [maskStudentData, setMaskStudentData] = useState(true);
    const [restrictDataExport, setRestrictDataExport] = useState("Admins Only");
    const [auditLogRetention, setAuditLogRetention] = useState("365");

    // 8. Backup & Restore States
    const [backupFrequency, setBackupFrequency] = useState("Daily");
    const [backupTime, setBackupTime] = useState("10:30 AM");
    const [keepBackupsCount, setKeepBackupsCount] = useState("30 Days");
    const [enableScheduledBackups, setEnableScheduledBackups] = useState(true);
    const [backupToRestore, setBackupToRestore] = useState("Choose a backup to restore");

    const [backups, setBackups] = useState([
        { id: "BK-983", name: "Backup_31_May_2025", size: "512.45 MB", type: "Manual", status: "Completed", date: "31 May 2025, 10:30 AM", createdBy: "Rajesh Sharma" },
        { id: "BK-982", name: "Backup_24_May_2025", size: "498.21 MB", type: "Scheduled", status: "Completed", date: "24 May 2025, 10:30 AM", createdBy: "System" },
        { id: "BK-981", name: "Backup_17_May_2025", size: "485.73 MB", type: "Scheduled", status: "Completed", date: "17 May 2025, 10:30 AM", createdBy: "System" },
        { id: "BK-980", name: "Backup_10_May_2025", size: "472.18 MB", type: "Scheduled", status: "Completed", date: "10 May 2025, 10:30 AM", createdBy: "System" },
        { id: "BK-979", name: "Backup_03_May_2025", size: "465.90 MB", type: "Scheduled", status: "Completed", date: "03 May 2025, 10:30 AM", createdBy: "System" }
    ]);
    const [isBackingUp, setIsBackingUp] = useState(false);

    // 9. System Tab States
    const [systemName, setSystemName] = useState("EduCRM AI");
    const [systemLanguage, setSystemLanguage] = useState("English");
    const [systemTimezone, setSystemTimezone] = useState("(GMT+05:30) Asia/Kolkata");
    const [systemDateFormat, setSystemDateFormat] = useState("DD MMM YYYY (31 May 2025)");
    const [systemTimeFormat, setSystemTimeFormat] = useState("12 Hours (10:30 AM)");
    const [allowPublicAccess, setAllowPublicAccess] = useState(true);
    const [enableMaintenanceMode, setEnableMaintenanceMode] = useState(false);
    const [showPoweredBy, setShowPoweredBy] = useState(true);
    const [enableMagicLinkLogin, setEnableMagicLinkLogin] = useState(true);

    const [updateChannel, setUpdateChannel] = useState("Stable");
    const [autoUpdate, setAutoUpdate] = useState(true);

    const [perfItemsPerPage, setPerfItemsPerPage] = useState("20");
    const [perfMaxFileUploadSize, setPerfMaxFileUploadSize] = useState("50");
    const [perfMaxSessionLifetime, setPerfMaxSessionLifetime] = useState("30 Minutes");
    const [perfMemoryLimit, setPerfMemoryLimit] = useState("512");
    const [perfMaxExecutionTime, setPerfMaxExecutionTime] = useState("120");
    const [perfMaxInputTime, setPerfMaxInputTime] = useState("120");

    const [storageDriver, setStorageDriver] = useState("Local Storage");
    const [storageUploadPath, setStorageUploadPath] = useState("storage/uploads");
    const [storageAllowedExtensions, setStorageAllowedExtensions] = useState([
        "jpg", "jpeg", "png", "pdf", "docx", "xls", "xlsx", "csv"
    ]);
    const [storageImageQuality, setStorageImageQuality] = useState("High (80%)");
    const [storageThumbnailSize, setStorageThumbnailSize] = useState("300");
    const [storageMaxFilesPerUpload, setStorageMaxFilesPerUpload] = useState("10");

    const [sysEmailDefaultFromEmail, setSysEmailDefaultFromEmail] = useState("no-reply@educrm.ai");
    const [sysEmailDefaultFromName, setSysEmailDefaultFromName] = useState("EduCRM AI");
    const [sysEmailDriver, setSysEmailDriver] = useState("SMTP");
    const [sysEmailTestEmail, setSysEmailTestEmail] = useState("test@educrm.ai");

    const [cleanupPruneLogs, setCleanupPruneLogs] = useState("90 Days");
    const [cleanupPruneTempFiles, setCleanupPruneTempFiles] = useState("30 Days");

    const [resetSysPreferences, setResetSysPreferences] = useState(false);
    const [resetEmailSettings, setResetEmailSettings] = useState(false);
    const [resetAllSettings, setResetAllSettings] = useState(false);

    // --- INITIALIZE CONFIGURATIONS ---
    useEffect(() => {
        // Load configs from local storage if existing
        const stored = localStorage.getItem("educrm_general_settings");
        if (stored) {
            try {
                const data = JSON.parse(stored);
                if (data.dateFormat) setDateFormat(data.dateFormat);
                if (data.timeFormat) setTimeFormat(data.timeFormat);
                if (data.currency) setCurrency(data.currency);
                if (data.timezone) setTimezone(data.timezone);
                if (data.language) setLanguage(data.language);
                if (data.itemsPerPage) setItemsPerPage(data.itemsPerPage);
                if (data.fromName) setFromName(data.fromName);
                if (data.fromEmail) setFromEmail(data.fromEmail);
                if (data.replyToEmail) setReplyToEmail(data.replyToEmail);
                if (data.emailSignature) setEmailSignature(data.emailSignature);
                if (data.emailNotifications !== undefined) setEmailNotifications(data.emailNotifications);
                if (data.smsNotifications !== undefined) setSmsNotifications(data.smsNotifications);
                if (data.appNotifications !== undefined) setAppNotifications(data.appNotifications);
                if (data.marketingEmails !== undefined) setMarketingEmails(data.marketingEmails);
                if (data.dailySummary !== undefined) setDailySummary(data.dailySummary);
                if (data.cacheDuration) setCacheDuration(data.cacheDuration);
                if (data.imageQuality) setImageQuality(data.imageQuality);
                if (data.fileUploadLimit) setFileUploadLimit(data.fileUploadLimit);
                if (data.enableDataCompression !== undefined) setEnableDataCompression(data.enableDataCompression);
                if (data.sessionTimeout) setSessionTimeout(data.sessionTimeout);
                if (data.passwordExpiry) setPasswordExpiry(data.passwordExpiry);
                if (data.twoFactorAuth !== undefined) setTwoFactorAuth(data.twoFactorAuth);
                if (data.loginAlerts !== undefined) setLoginAlerts(data.loginAlerts);
                if (data.ipRestriction !== undefined) setIpRestriction(data.ipRestriction);
                if (data.defaultLandingPage) setDefaultLandingPage(data.defaultLandingPage);
                if (data.systemTheme) setSystemTheme(data.systemTheme);
                if (data.sidebarMenuStyle) setSidebarMenuStyle(data.sidebarMenuStyle);
                if (data.enableBetaFeatures !== undefined) setEnableBetaFeatures(data.enableBetaFeatures);
                if (data.showTips !== undefined) setShowTips(data.showTips);

                if (data.instituteName) setInstituteName(data.instituteName);
                if (data.instituteCode) setInstituteCode(data.instituteCode);
                if (data.instituteType) setInstituteType(data.instituteType);
                if (data.regNumber) setRegNumber(data.regNumber);
                if (data.estYear) setEstYear(data.estYear);
                if (data.affiliatedTo) setAffiliatedTo(data.affiliatedTo);
                if (data.shortName) setShortName(data.shortName);
                if (data.gstNumber) setGstNumber(data.gstNumber);
                if (data.website) setWebsite(data.website);
                if (data.address) setAddress(data.address);
                if (data.email) setEmail(data.email);
                if (data.phone) setPhone(data.phone);
                if (data.altPhone) setAltPhone(data.altPhone);
                if (data.city) setCity(data.city);
                if (data.profileState) setProfileState(data.profileState);
                if (data.country) setCountry(data.country);
                if (data.pincode) setPincode(data.pincode);
                if (data.logoUrl) setLogoUrl(data.logoUrl);
                if (data.faviconUrl) setFaviconUrl(data.faviconUrl);
                if (data.primaryColor) setPrimaryColor(data.primaryColor);
                if (data.secondaryColor) setSecondaryColor(data.secondaryColor);
                if (data.aboutInstitute) setAboutInstitute(data.aboutInstitute);

                if (data.academicYear) setAcademicYear(data.academicYear);
                if (data.startMonth) setStartMonth(data.startMonth);
                if (data.endMonth) setEndMonth(data.endMonth);
                if (data.semesterSystem) setSemesterSystem(data.semesterSystem);
                if (data.numSemesters) setNumSemesters(data.numSemesters);
                if (data.gradingSystem) setGradingSystem(data.gradingSystem);
                if (data.passingGrade) setPassingGrade(data.passingGrade);
                if (data.gradePointType) setGradePointType(data.gradePointType);
                if (data.enableGradePoints !== undefined) setEnableGradePoints(data.enableGradePoints);
                if (data.minAttendance) setMinAttendance(data.minAttendance);
                if (data.attendanceType) setAttendanceType(data.attendanceType);
                if (data.allowAttendanceEdit) setAllowAttendanceEdit(data.allowAttendanceEdit);
                if (data.considerHolidays !== undefined) setConsiderHolidays(data.considerHolidays);
                if (data.subjectPrefix) setSubjectPrefix(data.subjectPrefix);
                if (data.subjectLength) setSubjectLength(data.subjectLength);
                if (data.defaultExamType) setDefaultExamType(data.defaultExamType);
                if (data.defaultExamPublish) setDefaultExamPublish(data.defaultExamPublish);
                if (data.allowRevaluation !== undefined) setAllowRevaluation(data.allowRevaluation);
                if (data.subjectElectives !== undefined) setSubjectElectives(data.subjectElectives);
                if (data.academicAdvising !== undefined) setAcademicAdvising(data.academicAdvising);
                if (data.classTimetable !== undefined) setClassTimetable(data.classTimetable);
                if (data.prerequisites !== undefined) setPrerequisites(data.prerequisites);
                if (data.backlogs !== undefined) setBacklogs(data.backlogs);
                if (data.autoPromote !== undefined) setAutoPromote(data.autoPromote);
                if (data.grades) setGrades(data.grades);

                if (data.finCurrency) setFinCurrency(data.finCurrency);
                if (data.currencyPosition) setCurrencyPosition(data.currencyPosition);
                if (data.finStartMonth) setFinStartMonth(data.finStartMonth);
                if (data.finStartDate) setFinStartDate(data.finStartDate);
                if (data.finEndDate) setFinEndDate(data.finEndDate);
                if (data.onlinePayment !== undefined) setOnlinePayment(data.onlinePayment);
                if (data.acceptedPaymentMethods) setAcceptedPaymentMethods(data.acceptedPaymentMethods);
                if (data.paymentGateway) setPaymentGateway(data.paymentGateway);
                if (data.autoReceiptGen !== undefined) setAutoReceiptGen(data.autoReceiptGen);
                if (data.receiptPrefix) setReceiptPrefix(data.receiptPrefix);
                if (data.nextReceiptNum) setNextReceiptNum(data.nextReceiptNum);
                if (data.discountAllowed !== undefined) setDiscountAllowed(data.discountAllowed);
                if (data.concessionAllowed !== undefined) setConcessionAllowed(data.concessionAllowed);
                if (data.maxDiscount) setMaxDiscount(data.maxDiscount);
                if (data.maxConcession) setMaxConcession(data.maxConcession);
                if (data.discountApprovalRequired !== undefined) setDiscountApprovalRequired(data.discountApprovalRequired);
                if (data.lateFeeApplicable !== undefined) setLateFeeApplicable(data.lateFeeApplicable);
                if (data.lateFeeType) setLateFeeType(data.lateFeeType);
                if (data.lateFeeGrace) setLateFeeGrace(data.lateFeeGrace);
                if (data.reminderBeforeDue) setReminderBeforeDue(data.reminderBeforeDue);
                if (data.maxInstallments) setMaxInstallments(data.maxInstallments);
                if (data.gstApplicable !== undefined) setGstApplicable(data.gstApplicable);
                if (data.gstType) setGstType(data.gstType);
                if (data.finGstNumber) setFinGstNumber(data.finGstNumber);
                if (data.gstPercentage) setGstPercentage(data.gstPercentage);
                if (data.tdsApplicable !== undefined) setTdsApplicable(data.tdsApplicable);
                if (data.tdsPercentage) setTdsPercentage(data.tdsPercentage);
                if (data.autoReconcile !== undefined) setAutoReconcile(data.autoReconcile);
                if (data.lockFinancialYear !== undefined) setLockFinancialYear(data.lockFinancialYear);
                if (data.showTaxBreakdown) setShowTaxBreakdown(data.showTaxBreakdown);
                if (data.taxRoundoffValue) setTaxRoundoffValue(data.taxRoundoffValue);

                if (data.smtpHost) setSmtpHost(data.smtpHost);
                if (data.smtpPort) setSmtpPort(data.smtpPort);
                if (data.smtpUsername) setSmtpUsername(data.smtpUsername);
                if (data.smtpPassword) setSmtpPassword(data.smtpPassword);
                if (data.commFromEmail) setCommFromEmail(data.commFromEmail);
                if (data.commFromName) setCommFromName(data.commFromName);
                if (data.smtpUseSSL !== undefined) setSmtpUseSSL(data.smtpUseSSL);
                if (data.smtpUseAuth !== undefined) setSmtpUseAuth(data.smtpUseAuth);
                if (data.smsProvider) setSmsProvider(data.smsProvider);
                if (data.smsAccountSid) setSmsAccountSid(data.smsAccountSid);
                if (data.smsAuthToken) setSmsAuthToken(data.smsAuthToken);
                if (data.smsFromNumber) setSmsFromNumber(data.smsFromNumber);
                if (data.smsTemplate) setSmsTemplate(data.smsTemplate);
                if (data.smsEnabled !== undefined) setSmsEnabled(data.smsEnabled);
                if (data.waEnabled !== undefined) setWaEnabled(data.waEnabled);
                if (data.waPhoneId) setWaPhoneId(data.waPhoneId);
                if (data.waAccessToken) setWaAccessToken(data.waAccessToken);
                if (data.preferredChannel) setPreferredChannel(data.preferredChannel);
                if (data.timeSlot) setTimeSlot(data.timeSlot);
                if (data.dndHolidays !== undefined) setDndHolidays(data.dndHolidays);
                if (data.notificationMatrix) setNotificationMatrix(data.notificationMatrix);
                if (data.templates) setTemplates(data.templates);

                if (data.integrations) setIntegrations(data.integrations);
                if (data.minPasswordLength) setMinPasswordLength(data.minPasswordLength);
                if (data.reqSpecialChar !== undefined) setReqSpecialChar(data.reqSpecialChar);
                if (data.reqNumbers !== undefined) setReqNumbers(data.reqNumbers);
                if (data.allowedIPs) setAllowedIPs(data.allowedIPs);
                if (data.backupFrequency) setBackupFrequency(data.backupFrequency);
                if (data.keepBackupsCount) setKeepBackupsCount(data.keepBackupsCount);
                if (data.backups) setBackups(data.backups);
                if (data.updateChannel) setUpdateChannel(data.updateChannel);
                if (data.autoUpdate !== undefined) setAutoUpdate(data.autoUpdate);
            } catch (e) {
                console.error("Error loading configs from localStorage", e);
            }
        }
    }, []);

    // --- SAVE ACTION ---
    const handleSave = () => {
        const dataToSave = {
            dateFormat, timeFormat, currency, timezone, language, itemsPerPage,
            fromName, fromEmail, replyToEmail, emailSignature,
            emailNotifications, smsNotifications, appNotifications, marketingEmails, dailySummary,
            cacheDuration, imageQuality, fileUploadLimit, enableDataCompression,
            sessionTimeout, passwordExpiry, twoFactorAuth, loginAlerts, ipRestriction,
            defaultLandingPage, systemTheme, sidebarMenuStyle, enableBetaFeatures, showTips,

            instituteName, instituteCode, instituteType, regNumber, estYear, affiliatedTo,
            shortName, gstNumber, website, address, email, phone, altPhone, city,
            profileState, country, pincode, logoUrl, faviconUrl, primaryColor, secondaryColor,
            aboutInstitute,

            academicYear, startMonth, endMonth, semesterSystem, numSemesters,
            gradingSystem, passingGrade, gradePointType, enableGradePoints,
            minAttendance, attendanceType, allowAttendanceEdit, considerHolidays,
            subjectPrefix, subjectLength, defaultExamType, defaultExamPublish, allowRevaluation,
            subjectElectives, academicAdvising, classTimetable, prerequisites, backlogs, autoPromote,
            grades,

            finCurrency, currencyPosition, finStartMonth, finStartDate, finEndDate,
            onlinePayment, acceptedPaymentMethods, paymentGateway, autoReceiptGen,
            receiptPrefix, nextReceiptNum, discountAllowed, concessionAllowed, maxDiscount,
            maxConcession, discountApprovalRequired, lateFeeApplicable, lateFeeType, lateFeeGrace,
            reminderBeforeDue, maxInstallments, gstApplicable, gstType, finGstNumber, gstPercentage,
            tdsApplicable, tdsPercentage, autoReconcile, lockFinancialYear, showTaxBreakdown,
            taxRoundoffValue,

            smtpHost, smtpPort, smtpUsername, smtpPassword, commFromEmail, commFromName,
            smtpUseSSL, smtpUseAuth, smsProvider, smsAccountSid, smsAuthToken, smsFromNumber,
            smsTemplate, smsEnabled, waEnabled, waPhoneId, waAccessToken, preferredChannel,
            timeSlot, dndHolidays, notificationMatrix, templates,

            integrations, minPasswordLength, reqSpecialChar, reqNumbers, allowedIPs,
            backupFrequency, keepBackupsCount, backups, updateChannel, autoUpdate
        };

        localStorage.setItem("educrm_general_settings", JSON.stringify(dataToSave));
        setShowSavedToast(true);
        setTimeout(() => {
            setShowSavedToast(false);
        }, 3000);
    };

    // File Upload Handlers (Reading as base64 Data URI)
    const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 2 * 1024 * 1024) {
                alert("File size exceeds 2MB limit.");
                return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
                setLogoUrl(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleFaviconUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 1 * 1024 * 1024) {
                alert("File size exceeds 1MB limit.");
                return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
                setFaviconUrl(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    // Optimization Trigger
    const triggerOptimize = () => {
        setIsOptimizing(true);
        setTimeout(() => {
            setIsOptimizing(false);
            alert("Database optimization completed successfully! 8 system tables defragmented and cache cleared.");
        }, 1500);
    };

    // Grade Scale List triggers
    const handleAddGradeRow = () => {
        const newGrades = [...grades, { grade: "New", point: "3.0", minPercent: 70, maxPercent: 79 }];
        setGrades(newGrades);
    };

    const handleUpdateGrade = (index: number, field: keyof GradeItem, value: any) => {
        const updated = [...grades];
        if (field === "minPercent" || field === "maxPercent") {
            updated[index] = { ...updated[index], [field]: parseInt(value) || 0 };
        } else {
            updated[index] = { ...updated[index], [field]: value };
        }
        setGrades(updated);
    };

    const handleDeleteGradeRow = (index: number) => {
        if (grades.length <= 1) {
            alert("At least one grade row is required.");
            return;
        }
        setGrades(grades.filter((_, idx) => idx !== index));
    };

    // Subject code prefix helper
    const formatSubjectPreview = () => {
        const len = parseInt(subjectLength) || 3;
        const formatNumber = (num: number) => String(num).padStart(len, "0");
        return `${subjectPrefix}${formatNumber(1)}, ${subjectPrefix}${formatNumber(2)}, ${subjectPrefix}${formatNumber(3)}, ...`;
    };

    // Trigger test communication alerts
    const handleTestEmail = () => {
        setIsSendingEmailTest(true);
        setTimeout(() => {
            setIsSendingEmailTest(false);
            alert(`Test SMTP Email sent successfully from ${commFromEmail} to support@educrm.ai! Check your inbox.`);
        }, 1200);
    };

    const handleTestSms = () => {
        setIsSendingSmsTest(true);
        setTimeout(() => {
            setIsSendingSmsTest(false);
            alert(`Test Twilio SMS queued successfully to ${smsFromNumber}! SID: SM${Math.floor(Math.random() * 1000000000)}`);
        }, 1200);
    };

    // Integration Toggle
    const toggleIntegration = (id: string) => {
        setIntegrations(integrations.map(integ => {
            if (integ.id === id) {
                return { ...integ, connected: !integ.connected };
            }
            return integ;
        }));
    };

    // Create Manual Backup Trigger
    const triggerManualBackup = () => {
        setIsBackingUp(true);
        setTimeout(() => {
            const now = new Date();
            const pad = (n: number) => String(n).padStart(2, "0");
            const dateStr = `${now.getFullYear()}_${pad(now.getMonth() + 1)}_${pad(now.getDate())}`;
            const timeStr = `${pad(now.getHours())}:${pad(now.getMinutes())}`;

            const newBackup = {
                id: `BK-${Math.floor(Math.random() * 900) + 100}`,
                name: `Backup_manual_${dateStr}`,
                size: "48.6 MB",
                type: "Manual",
                status: "Completed",
                date: `${now.getDate()} Jun 2026, ${timeStr} PM`,
                createdBy: "Rajesh Sharma"
            };
            setBackups([newBackup, ...backups]);
            setIsBackingUp(false);
            alert("Backup completed successfully! Download path created.");
        }, 1800);
    };

    // Helper Custom Switch Switch Component
    const Switch = ({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) => {
        return (
            <button
                type="button"
                onClick={() => onChange(!checked)}
                className={cn(
                    "relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none",
                    checked ? "bg-[#6C3AFF]" : "bg-slate-200"
                )}
            >
                <span
                    className={cn(
                        "pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out",
                        checked ? "translate-x-4" : "translate-x-0"
                    )}
                />
            </button>
        );
    };

    return (
        <div className="flex flex-col gap-3 min-w-0 w-full text-slate-800 text-left text-[12.5px] font-sans">
            {/* Header Title & Action Row */}
            <div className="flex items-center justify-between shrink-0 bg-white p-4 rounded-2xl border border-slate-100 shadow-3xs">
                <div className="flex flex-col gap-0.5">
                    <h2 className="text-[20px] font-bold text-slate-900 tracking-tight leading-tight">General Settings</h2>
                    <p className="text-[12px] text-slate-500 font-medium">
                        Manage system preferences and configuration settings for your institute.
                    </p>
                </div>

                <button
                    onClick={handleSave}
                    className="flex items-center gap-1.5 px-4 h-9 rounded-xl bg-[#6C3AFF] hover:bg-[#5b31d6] text-white text-[12.5px] font-bold shadow-sm transition-all hover:shadow cursor-pointer select-none"
                >
                    <Save className="w-4 h-4" />
                    <span>Save Changes</span>
                </button>
            </div>

            {/* Horizontal Tabs Bar */}
            <div className="flex items-center bg-white border border-slate-100 rounded-xl px-2 h-11 shrink-0 overflow-x-auto scrollbar-none gap-1">
                {tabs.map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={cn(
                            "px-3.5 h-7.5 rounded-lg text-[12.5px] font-bold transition-all whitespace-nowrap cursor-pointer",
                            activeTab === tab
                                ? "text-[#6C3AFF] bg-indigo-50/50"
                                : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
                        )}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {/* Active Form Content Area Panels */}
            <div className="w-full">
                {/* TAB 1: GENERAL */}
                {activeTab === "General" && (
                    <div className="space-y-4 pb-4">
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 items-stretch">
                            {/* System Preferences Card */}
                            <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-3xs flex flex-col gap-4">
                                <h3 className="text-[13.5px] font-bold text-slate-800 border-b border-slate-50 pb-1.5 flex items-center gap-2">
                                    <span className="w-1.5 h-3 bg-[#6C3AFF] rounded-full" />
                                    <span>System Preferences</span>
                                </h3>

                                <div className="space-y-3.5">
                                    <div className="flex flex-col">
                                        <label className="text-slate-500 font-bold mb-1">Date Format</label>
                                        <select
                                            value={dateFormat}
                                            onChange={(e) => setDateFormat(e.target.value)}
                                            className="h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] focus:border-[#6C3AFF] font-bold cursor-pointer"
                                        >
                                            <option>31 May 2025 (DD MMM YYYY)</option>
                                            <option>31/05/2025 (DD/MM/YYYY)</option>
                                            <option>05/31/2025 (MM/DD/YYYY)</option>
                                            <option>2025-05-31 (YYYY-MM-DD)</option>
                                        </select>
                                    </div>

                                    <div className="flex flex-col">
                                        <label className="text-slate-500 font-bold mb-1">Time Format</label>
                                        <select
                                            value={timeFormat}
                                            onChange={(e) => setTimeFormat(e.target.value)}
                                            className="h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] focus:border-[#6C3AFF] font-bold cursor-pointer"
                                        >
                                            <option>12 Hour (10:30 AM)</option>
                                            <option>24 Hour (10:30)</option>
                                        </select>
                                    </div>

                                    <div className="flex flex-col">
                                        <label className="text-slate-500 font-bold mb-1">Currency</label>
                                        <select
                                            value={currency}
                                            onChange={(e) => setCurrency(e.target.value)}
                                            className="h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] focus:border-[#6C3AFF] font-bold cursor-pointer"
                                        >
                                            <option>INR (₹) - Indian Rupee</option>
                                            <option>USD ($) - US Dollar</option>
                                            <option>GBP (£) - British Pound</option>
                                            <option>EUR (€) - Euro</option>
                                        </select>
                                    </div>

                                    <div className="flex flex-col">
                                        <label className="text-slate-500 font-bold mb-1">Timezone</label>
                                        <select
                                            value={timezone}
                                            onChange={(e) => setTimezone(e.target.value)}
                                            className="h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] focus:border-[#6C3AFF] font-bold cursor-pointer"
                                        >
                                            <option>(GMT+05:30) Asia/Kolkata</option>
                                            <option>(GMT+00:00) UTC / London</option>
                                            <option>(GMT-05:00) America/New_York</option>
                                            <option>(GMT+08:00) Asia/Singapore</option>
                                        </select>
                                    </div>

                                    <div className="flex flex-col">
                                        <label className="text-slate-500 font-bold mb-1">Language</label>
                                        <select
                                            value={language}
                                            onChange={(e) => setLanguage(e.target.value)}
                                            className="h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] focus:border-[#6C3AFF] font-bold cursor-pointer"
                                        >
                                            <option>English</option>
                                            <option>Hindi</option>
                                            <option>Spanish</option>
                                            <option>French</option>
                                        </select>
                                    </div>

                                    <div className="flex flex-col">
                                        <label className="text-slate-500 font-bold mb-1">Items Per Page</label>
                                        <select
                                            value={itemsPerPage}
                                            onChange={(e) => setItemsPerPage(e.target.value)}
                                            className="h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] focus:border-[#6C3AFF] font-bold cursor-pointer"
                                        >
                                            <option>10</option>
                                            <option>25</option>
                                            <option>50</option>
                                            <option>100</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            {/* Notification Toggles & Performance Card */}
                            <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-3xs flex flex-col justify-between gap-4">
                                <div className="flex flex-col gap-3">
                                    <h3 className="text-[13.5px] font-bold text-slate-800 border-b border-slate-50 pb-1.5 flex items-center gap-2">
                                        <span className="w-1.5 h-3 bg-[#6C3AFF] rounded-full" />
                                        <span>Notification Preferences</span>
                                    </h3>

                                    <div className="space-y-3 mt-1.5">
                                        <div className="flex justify-between items-center">
                                            <div className="flex flex-col">
                                                <span className="font-bold text-slate-700">Email Notifications</span>
                                                <span className="text-[10.5px] text-slate-400 font-semibold">Receive email notifications for important activities</span>
                                            </div>
                                            <Switch checked={emailNotifications} onChange={setEmailNotifications} />
                                        </div>

                                        <div className="flex justify-between items-center">
                                            <div className="flex flex-col">
                                                <span className="font-bold text-slate-700">SMS Notifications</span>
                                                <span className="text-[10.5px] text-slate-400 font-semibold">Receive SMS alerts for critical updates</span>
                                            </div>
                                            <Switch checked={smsNotifications} onChange={setSmsNotifications} />
                                        </div>

                                        <div className="flex justify-between items-center">
                                            <div className="flex flex-col">
                                                <span className="font-bold text-slate-700">Application Notifications</span>
                                                <span className="text-[10.5px] text-slate-400 font-semibold">Receive in-app notifications</span>
                                            </div>
                                            <Switch checked={appNotifications} onChange={setAppNotifications} />
                                        </div>

                                        <div className="flex justify-between items-center">
                                            <div className="flex flex-col">
                                                <span className="font-bold text-slate-700">Marketing Emails</span>
                                                <span className="text-[10.5px] text-slate-400 font-semibold">Receive marketing and promotional emails</span>
                                            </div>
                                            <Switch checked={marketingEmails} onChange={setMarketingEmails} />
                                        </div>

                                        <div className="flex justify-between items-center">
                                            <div className="flex flex-col">
                                                <span className="font-bold text-slate-700">Daily Summary</span>
                                                <span className="text-[10.5px] text-slate-400 font-semibold">Receive daily summary of activities</span>
                                            </div>
                                            <Switch checked={dailySummary} onChange={setDailySummary} />
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-col gap-3 pt-2">
                                    <h3 className="text-[13.5px] font-bold text-slate-800 border-b border-slate-50 pb-1.5 flex items-center gap-2">
                                        <span className="w-1.5 h-3 bg-[#6C3AFF] rounded-full" />
                                        <span>Data & Performance</span>
                                    </h3>

                                    <div className="grid grid-cols-2 gap-2 mt-1">
                                        <div className="flex flex-col">
                                            <label className="text-slate-500 font-bold mb-1 text-[11px]">Cache Duration</label>
                                            <select
                                                value={cacheDuration}
                                                onChange={(e) => setCacheDuration(e.target.value)}
                                                className="h-8.5 px-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] focus:border-[#6C3AFF] font-bold cursor-pointer text-[12px]"
                                            >
                                                <option>30 Minutes</option>
                                                <option>1 Hour</option>
                                                <option>4 Hours</option>
                                                <option>1 Day</option>
                                            </select>
                                        </div>

                                        <div className="flex flex-col">
                                            <label className="text-slate-500 font-bold mb-1 text-[11px]">Image Quality</label>
                                            <select
                                                value={imageQuality}
                                                onChange={(e) => setImageQuality(e.target.value)}
                                                className="h-8.5 px-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] focus:border-[#6C3AFF] font-bold cursor-pointer text-[12px]"
                                            >
                                                <option>High</option>
                                                <option>Medium</option>
                                                <option>Low (Compressed)</option>
                                            </select>
                                        </div>

                                        <div className="flex flex-col">
                                            <label className="text-slate-500 font-bold mb-1 text-[11px]">File Upload Limit</label>
                                            <select
                                                value={fileUploadLimit}
                                                onChange={(e) => setFileUploadLimit(e.target.value)}
                                                className="h-8.5 px-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] focus:border-[#6C3AFF] font-bold cursor-pointer text-[12px]"
                                            >
                                                <option>2 MB</option>
                                                <option>5 MB</option>
                                                <option>10 MB</option>
                                                <option>20 MB</option>
                                            </select>
                                        </div>

                                        <div className="flex flex-col justify-end pb-0.5">
                                            <div className="flex items-center gap-1.5">
                                                <Switch checked={enableDataCompression} onChange={setEnableDataCompression} />
                                                <span className="text-[11.5px] font-bold text-slate-700">Compress Data</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between mt-2.5 p-2 bg-slate-50 rounded-xl border border-slate-100">
                                        <div className="flex flex-col text-left">
                                            <span className="font-bold text-slate-700 text-[11.5px]">Database Optimization</span>
                                            <span className="text-[9.5px] text-slate-400 font-semibold leading-tight">Defragment tables and clean temp logs</span>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={triggerOptimize}
                                            disabled={isOptimizing}
                                            className="h-7 px-3 bg-white hover:bg-slate-50 text-[#6C3AFF] border border-indigo-150 rounded-lg text-[11px] font-black cursor-pointer shadow-3xs flex items-center gap-1"
                                        >
                                            <RefreshCw className={cn("w-3 h-3", isOptimizing && "animate-spin")} />
                                            <span>{isOptimizing ? "Optimizing..." : "Optimize"}</span>
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Session Security & Other Settings Card */}
                            <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-3xs flex flex-col justify-between gap-4">
                                <div className="flex flex-col gap-3">
                                    <h3 className="text-[13.5px] font-bold text-slate-800 border-b border-slate-50 pb-1.5 flex items-center gap-2">
                                        <span className="w-1.5 h-3 bg-[#6C3AFF] rounded-full" />
                                        <span>Session & Security</span>
                                    </h3>

                                    <div className="space-y-3 mt-1">
                                        <div className="flex flex-col">
                                            <label className="text-slate-500 font-bold mb-1">Session Timeout</label>
                                            <select
                                                value={sessionTimeout}
                                                onChange={(e) => setSessionTimeout(e.target.value)}
                                                className="h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] focus:border-[#6C3AFF] font-bold"
                                            >
                                                <option>15 Minutes</option>
                                                <option>30 Minutes</option>
                                                <option>60 Minutes</option>
                                                <option>4 Hours</option>
                                            </select>
                                        </div>

                                        <div className="flex flex-col">
                                            <label className="text-slate-500 font-bold mb-1">Password Expiry</label>
                                            <select
                                                value={passwordExpiry}
                                                onChange={(e) => setPasswordExpiry(e.target.value)}
                                                className="h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] focus:border-[#6C3AFF] font-bold"
                                            >
                                                <option>30 Days</option>
                                                <option>90 Days</option>
                                                <option>180 Days</option>
                                                <option>Never Expire</option>
                                            </select>
                                        </div>

                                        <div className="flex justify-between items-center pt-1">
                                            <div className="flex flex-col">
                                                <span className="font-bold text-slate-700">Two-Factor Authentication</span>
                                                <span className="text-[10.5px] text-slate-400 font-semibold">Enable 2FA for enhanced security</span>
                                            </div>
                                            <Switch checked={twoFactorAuth} onChange={setTwoFactorAuth} />
                                        </div>

                                        <div className="flex justify-between items-center">
                                            <div className="flex flex-col">
                                                <span className="font-bold text-slate-700">Login Alerts</span>
                                                <span className="text-[10.5px] text-slate-400 font-semibold">Get alerted on new device logins</span>
                                            </div>
                                            <Switch checked={loginAlerts} onChange={setLoginAlerts} />
                                        </div>

                                        <div className="flex justify-between items-center">
                                            <div className="flex flex-col">
                                                <span className="font-bold text-slate-700">IP Restriction</span>
                                                <span className="text-[10.5px] text-slate-400 font-semibold">Restrict logins from specific IPs</span>
                                            </div>
                                            <Switch checked={ipRestriction} onChange={setIpRestriction} />
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-col gap-3 pt-2">
                                    <h3 className="text-[13.5px] font-bold text-slate-800 border-b border-slate-50 pb-1.5 flex items-center gap-2">
                                        <span className="w-1.5 h-3 bg-[#6C3AFF] rounded-full" />
                                        <span>Other Settings</span>
                                    </h3>

                                    <div className="grid grid-cols-2 gap-2 mt-1">
                                        <div className="flex flex-col">
                                            <label className="text-slate-500 font-bold mb-1 text-[11px]">Default Landing Page</label>
                                            <select
                                                value={defaultLandingPage}
                                                onChange={(e) => setDefaultLandingPage(e.target.value)}
                                                className="h-8.5 px-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] focus:border-[#6C3AFF] font-bold cursor-pointer text-[12px]"
                                            >
                                                <option>Dashboard</option>
                                                <option>Students List</option>
                                                <option>Admissions CRM</option>
                                                <option>Settings</option>
                                            </select>
                                        </div>

                                        <div className="flex flex-col">
                                            <label className="text-slate-500 font-bold mb-1 text-[11px]">Theme</label>
                                            <select
                                                value={systemTheme}
                                                onChange={(e) => setSystemTheme(e.target.value)}
                                                className="h-8.5 px-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] focus:border-[#6C3AFF] font-bold cursor-pointer text-[12px]"
                                            >
                                                <option>Light</option>
                                                <option>Dark</option>
                                                <option>System Sync</option>
                                            </select>
                                        </div>

                                        <div className="flex flex-col">
                                            <label className="text-slate-500 font-bold mb-1 text-[11px]">Sidebar Menu Style</label>
                                            <select
                                                value={sidebarMenuStyle}
                                                onChange={(e) => setSidebarMenuStyle(e.target.value)}
                                                className="h-8.5 px-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] focus:border-[#6C3AFF] font-bold cursor-pointer text-[12px]"
                                            >
                                                <option>Compact</option>
                                                <option>Expanded</option>
                                            </select>
                                        </div>

                                        <div className="flex flex-col justify-end pb-0.5">
                                            <div className="flex items-center gap-1.5">
                                                <Switch checked={showTips} onChange={setShowTips} />
                                                <span className="text-[11.5px] font-bold text-slate-700">Show tips/help</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex justify-between items-center mt-2.5">
                                        <div className="flex flex-col">
                                            <span className="font-bold text-slate-700 text-[11.5px]">Enable Beta Features</span>
                                            <span className="text-[9.5px] text-slate-400 font-semibold">Get early access to experimental UI features</span>
                                        </div>
                                        <Switch checked={enableBetaFeatures} onChange={setEnableBetaFeatures} />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Communication Settings Panel */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 items-stretch">
                            <div className="lg:col-span-2 bg-white border border-slate-100 rounded-2xl p-4 shadow-3xs flex flex-col gap-4">
                                <h3 className="text-[13.5px] font-bold text-slate-800 border-b border-slate-50 pb-1.5 flex items-center gap-2">
                                    <span className="w-1.5 h-3 bg-[#6C3AFF] rounded-full" />
                                    <span>Communication Settings (General)</span>
                                </h3>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-left">
                                    <div className="flex flex-col">
                                        <label className="text-slate-500 font-bold mb-1">From Name</label>
                                        <input
                                            type="text"
                                            value={fromName}
                                            onChange={(e) => setFromName(e.target.value)}
                                            className="h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] focus:border-[#6C3AFF] font-bold"
                                        />
                                    </div>

                                    <div className="flex flex-col">
                                        <label className="text-slate-500 font-bold mb-1">From Email Address</label>
                                        <input
                                            type="email"
                                            value={fromEmail}
                                            onChange={(e) => setFromEmail(e.target.value)}
                                            className="h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] focus:border-[#6C3AFF] font-bold"
                                        />
                                    </div>

                                    <div className="flex flex-col">
                                        <label className="text-slate-500 font-bold mb-1">Reply-To Email Address</label>
                                        <input
                                            type="email"
                                            value={replyToEmail}
                                            onChange={(e) => setReplyToEmail(e.target.value)}
                                            className="h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] focus:border-[#6C3AFF] font-bold"
                                        />
                                    </div>
                                </div>

                                <div className="flex flex-col">
                                    <label className="text-slate-500 font-bold mb-1">Email Signature</label>
                                    <textarea
                                        rows={3}
                                        value={emailSignature}
                                        onChange={(e) => setEmailSignature(e.target.value)}
                                        className="p-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] focus:border-[#6C3AFF] font-bold font-sans"
                                    />
                                </div>
                            </div>

                            {/* System Information Banner */}
                            <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-3xs flex flex-col justify-between">
                                <h3 className="text-[13.5px] font-bold text-slate-800 border-b border-slate-50 pb-1.5 flex items-center gap-2">
                                    <span className="w-1.5 h-3 bg-[#6C3AFF] rounded-full" />
                                    <span>System Information</span>
                                </h3>

                                <div className="flex-grow flex flex-col justify-center gap-2 font-bold text-[12px] text-slate-600 my-2">
                                    <div className="flex justify-between border-b border-slate-50 pb-1">
                                        <span className="text-slate-400 font-bold">Application Name</span>
                                        <span className="text-slate-850 font-black">EduCRM AI</span>
                                    </div>
                                    <div className="flex justify-between border-b border-slate-50 pb-1">
                                        <span className="text-slate-400 font-bold">Version</span>
                                        <span className="text-slate-850 font-black">2.5.1</span>
                                    </div>
                                    <div className="flex justify-between border-b border-slate-50 pb-1">
                                        <span className="text-slate-400 font-bold">Environment</span>
                                        <span className="text-slate-850 font-black">Production</span>
                                    </div>
                                    <div className="flex justify-between border-b border-slate-50 pb-1">
                                        <span className="text-slate-400 font-bold">License</span>
                                        <span className="text-slate-850 font-black">Enterprise</span>
                                    </div>
                                    <div className="flex justify-between pb-1">
                                        <span className="text-slate-400 font-bold">Last Updated</span>
                                        <span className="text-slate-800 font-bold text-[11px]">31 May 2025, 10:30 AM</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB 2: INSTITUTE PROFILE */}
                {activeTab === "Institute Profile" && (
                    <div className="flex flex-col lg:flex-row gap-3 items-stretch pb-4">
                        {/* Left Form Column */}
                        <div className="flex-grow bg-white border border-slate-100 rounded-2xl p-4 shadow-3xs space-y-5">
                            {/* Institute Information Details */}
                            <div className="space-y-3.5">
                                <h3 className="text-[13.5px] font-bold text-slate-800 border-b border-slate-50 pb-1.5 flex items-center gap-2">
                                    <span className="w-1.5 h-3 bg-[#6C3AFF] rounded-full" />
                                    <span>Institute Information</span>
                                </h3>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                    <div className="flex flex-col">
                                        <label className="text-slate-500 font-bold mb-1">Institute Name *</label>
                                        <input
                                            type="text"
                                            required
                                            value={instituteName}
                                            onChange={(e) => setInstituteName(e.target.value)}
                                            className="h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] font-bold"
                                        />
                                    </div>

                                    <div className="flex flex-col">
                                        <label className="text-slate-500 font-bold mb-1">Institute Code *</label>
                                        <input
                                            type="text"
                                            required
                                            value={instituteCode}
                                            onChange={(e) => setInstituteCode(e.target.value)}
                                            className="h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] font-bold"
                                        />
                                    </div>

                                    <div className="flex flex-col">
                                        <label className="text-slate-500 font-bold mb-1">Institute Type</label>
                                        <select
                                            value={instituteType}
                                            onChange={(e) => setInstituteType(e.target.value)}
                                            className="h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] font-bold cursor-pointer"
                                        >
                                            <option>Private</option>
                                            <option>Public / Government</option>
                                            <option>Semi-Government</option>
                                            <option>Trust / NGO</option>
                                        </select>
                                    </div>

                                    <div className="flex flex-col">
                                        <label className="text-slate-500 font-bold mb-1">Registration Number</label>
                                        <input
                                            type="text"
                                            value={regNumber}
                                            onChange={(e) => setRegNumber(e.target.value)}
                                            className="h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] font-bold"
                                        />
                                    </div>

                                    <div className="flex flex-col">
                                        <label className="text-slate-500 font-bold mb-1">Establishment Year</label>
                                        <input
                                            type="text"
                                            value={estYear}
                                            onChange={(e) => setEstYear(e.target.value)}
                                            className="h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] font-bold"
                                        />
                                    </div>

                                    <div className="flex flex-col">
                                        <label className="text-slate-500 font-bold mb-1">Affiliated To</label>
                                        <input
                                            type="text"
                                            value={affiliatedTo}
                                            onChange={(e) => setAffiliatedTo(e.target.value)}
                                            className="h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] font-bold"
                                        />
                                    </div>

                                    <div className="flex flex-col">
                                        <label className="text-slate-500 font-bold mb-1">Short Name</label>
                                        <input
                                            type="text"
                                            value={shortName}
                                            onChange={(e) => setShortName(e.target.value)}
                                            className="h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] font-bold"
                                        />
                                    </div>

                                    <div className="flex flex-col">
                                        <label className="text-slate-500 font-bold mb-1">GST Number</label>
                                        <input
                                            type="text"
                                            value={gstNumber}
                                            onChange={(e) => setGstNumber(e.target.value)}
                                            className="h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] font-bold"
                                        />
                                    </div>

                                    <div className="flex flex-col">
                                        <label className="text-slate-500 font-bold mb-1">Website</label>
                                        <input
                                            type="url"
                                            value={website}
                                            onChange={(e) => setWebsite(e.target.value)}
                                            className="h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] font-bold"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Contact Information Details */}
                            <div className="space-y-3.5">
                                <h3 className="text-[13.5px] font-bold text-slate-800 border-b border-slate-50 pb-1.5 flex items-center gap-2">
                                    <span className="w-1.5 h-3 bg-[#6C3AFF] rounded-full" />
                                    <span>Contact Information</span>
                                </h3>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                    <div className="md:col-span-2 flex flex-col">
                                        <label className="text-slate-500 font-bold mb-1">Address *</label>
                                        <input
                                            type="text"
                                            required
                                            value={address}
                                            onChange={(e) => setAddress(e.target.value)}
                                            className="h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] font-bold"
                                        />
                                    </div>

                                    <div className="flex flex-col">
                                        <label className="text-slate-500 font-bold mb-1">Email *</label>
                                        <input
                                            type="email"
                                            required
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            className="h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] font-bold"
                                        />
                                    </div>

                                    <div className="flex flex-col">
                                        <label className="text-slate-500 font-bold mb-1">Phone *</label>
                                        <input
                                            type="text"
                                            required
                                            value={phone}
                                            onChange={(e) => setPhone(e.target.value)}
                                            className="h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] font-bold"
                                        />
                                    </div>

                                    <div className="flex flex-col">
                                        <label className="text-slate-500 font-bold mb-1">Alternate Phone</label>
                                        <input
                                            type="text"
                                            value={altPhone}
                                            onChange={(e) => setAltPhone(e.target.value)}
                                            className="h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] font-bold"
                                        />
                                    </div>

                                    <div className="flex flex-col">
                                        <label className="text-slate-500 font-bold mb-1">City *</label>
                                        <input
                                            type="text"
                                            required
                                            value={city}
                                            onChange={(e) => setCity(e.target.value)}
                                            className="h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] font-bold"
                                        />
                                    </div>

                                    <div className="flex flex-col">
                                        <label className="text-slate-500 font-bold mb-1">State *</label>
                                        <select
                                            value={profileState}
                                            onChange={(e) => setProfileState(e.target.value)}
                                            className="h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] font-bold cursor-pointer"
                                        >
                                            <option>Delhi</option>
                                            <option>Maharashtra</option>
                                            <option>Karnataka</option>
                                            <option>Tamil Nadu</option>
                                            <option>Telangana</option>
                                        </select>
                                    </div>

                                    <div className="flex flex-col">
                                        <label className="text-slate-500 font-bold mb-1">Country *</label>
                                        <select
                                            value={country}
                                            onChange={(e) => setCountry(e.target.value)}
                                            className="h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] font-bold cursor-pointer"
                                        >
                                            <option>India</option>
                                            <option>United States</option>
                                            <option>United Kingdom</option>
                                            <option>Singapore</option>
                                        </select>
                                    </div>

                                    <div className="flex flex-col">
                                        <label className="text-slate-500 font-bold mb-1">Pincode *</label>
                                        <input
                                            type="text"
                                            required
                                            value={pincode}
                                            onChange={(e) => setPincode(e.target.value)}
                                            className="h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] font-bold"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Logo & Branding Configurations */}
                            <div className="space-y-3.5">
                                <h3 className="text-[13.5px] font-bold text-slate-800 border-b border-slate-50 pb-1.5 flex items-center gap-2">
                                    <span className="w-1.5 h-3 bg-[#6C3AFF] rounded-full" />
                                    <span>Logo & Branding</span>
                                </h3>

                                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                    <div className="flex flex-col">
                                        <label className="text-slate-500 font-bold mb-1">Institute Logo *</label>
                                        <div className="flex items-center gap-3 border border-slate-150 p-2.5 rounded-xl bg-slate-55">
                                            <div className="w-11 h-11 border border-slate-200 bg-white rounded-lg flex items-center justify-center overflow-hidden shrink-0">
                                                {logoUrl ? (
                                                    <img src={logoUrl} alt="Logo" className="w-full h-full object-contain" />
                                                ) : (
                                                    <div className="text-[20px] font-black text-[#6C3AFF] select-none">🎓</div>
                                                )}
                                            </div>
                                            <div className="flex flex-col gap-1 items-start">
                                                <label className="h-7 px-2.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-[10.5px] font-extrabold flex items-center gap-1 cursor-pointer select-none shadow-3xs">
                                                    <Upload className="w-3 h-3 text-slate-400" />
                                                    <span>Change Logo</span>
                                                    <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
                                                </label>
                                                <span className="text-[8.5px] text-slate-400 font-bold">JPG, PNG (Max 2MB)</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-col">
                                        <label className="text-slate-500 font-bold mb-1">Favicon (Optional)</label>
                                        <div className="flex items-center gap-3 border border-slate-150 p-2.5 rounded-xl bg-slate-55">
                                            <div className="w-11 h-11 border border-slate-200 bg-white rounded-lg flex items-center justify-center overflow-hidden shrink-0">
                                                {faviconUrl ? (
                                                    <img src={faviconUrl} alt="Favicon" className="w-6 h-6 object-contain" />
                                                ) : (
                                                    <div className="text-[16px] font-black text-slate-400 select-none">🔔</div>
                                                )}
                                            </div>
                                            <div className="flex flex-col gap-1 items-start">
                                                <label className="h-7 px-2.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-[10.5px] font-extrabold flex items-center gap-1 cursor-pointer select-none shadow-3xs">
                                                    <Upload className="w-3 h-3 text-slate-400" />
                                                    <span>Change Favicon</span>
                                                    <input type="file" accept="image/*" className="hidden" onChange={handleFaviconUpload} />
                                                </label>
                                                <span className="text-[8.5px] text-slate-400 font-bold">ICO, PNG (Max 1MB)</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-col">
                                        <label className="text-slate-500 font-bold mb-1">Primary Color</label>
                                        <div className="relative flex items-center h-9 px-3 border border-slate-200 rounded-xl bg-white select-none">
                                            <input
                                                type="color"
                                                value={primaryColor}
                                                onChange={(e) => setPrimaryColor(e.target.value)}
                                                className="w-5 h-5 border-none rounded-md cursor-pointer outline-none shrink-0 p-0"
                                            />
                                            <input
                                                type="text"
                                                value={primaryColor}
                                                onChange={(e) => setPrimaryColor(e.target.value)}
                                                className="w-full h-full border-none outline-none font-bold text-slate-800 text-[12.5px] bg-transparent pl-2.5 font-mono"
                                            />
                                        </div>
                                    </div>

                                    <div className="flex flex-col">
                                        <label className="text-slate-500 font-bold mb-1">Secondary Color</label>
                                        <div className="relative flex items-center h-9 px-3 border border-slate-200 rounded-xl bg-white select-none">
                                            <input
                                                type="color"
                                                value={secondaryColor}
                                                onChange={(e) => setSecondaryColor(e.target.value)}
                                                className="w-5 h-5 border-none rounded-md cursor-pointer outline-none shrink-0 p-0"
                                            />
                                            <input
                                                type="text"
                                                value={secondaryColor}
                                                onChange={(e) => setSecondaryColor(e.target.value)}
                                                className="w-full h-full border-none outline-none font-bold text-slate-800 text-[12.5px] bg-transparent pl-2.5 font-mono"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-col">
                                <div className="flex justify-between items-center mb-1">
                                    <label className="text-slate-500 font-bold">About Institute</label>
                                    <span className="text-[10px] text-slate-400 font-bold">{aboutInstitute.length}/500</span>
                                </div>
                                <textarea
                                    rows={4}
                                    maxLength={500}
                                    value={aboutInstitute}
                                    onChange={(e) => setAboutInstitute(e.target.value)}
                                    className="p-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] font-bold font-sans"
                                />
                            </div>
                        </div>

                        {/* Right Preview Card Column */}
                        <div className="w-full lg:w-[380px] lg:shrink-0 flex flex-col gap-3 select-none text-[12px]">
                            <div className="bg-white rounded-2xl border border-slate-100 p-3 shadow-3xs flex flex-col overflow-hidden h-full">
                                <h4 className="text-[13px] font-bold text-slate-800 border-b border-slate-50 pb-1.5 flex items-center justify-between mb-3.5">
                                    <span>Preview Card</span>
                                </h4>

                                <div className="flex-grow border border-slate-150 rounded-xl overflow-hidden flex flex-col bg-white">
                                    <div
                                        className="h-28 relative flex items-end justify-center pb-2 bg-gradient-to-tr"
                                        style={{ backgroundImage: `linear-gradient(135deg, ${primaryColor}dd, ${secondaryColor}ef)` }}
                                    >
                                        <div className="absolute inset-0 bg-black/10" />
                                        <div className="text-white text-[10px] font-bold px-2 py-0.5 rounded bg-black/25 absolute top-2 right-2">
                                            Live Preview
                                        </div>
                                        <div className="w-16 h-16 border-2 border-white rounded-full bg-white shadow-md flex items-center justify-center overflow-hidden translate-y-8 z-10">
                                            {logoUrl ? (
                                                <img src={logoUrl} alt="Preview Logo" className="w-full h-full object-contain" />
                                            ) : (
                                                <div className="text-[30px] font-black" style={{ color: primaryColor }}>🎓</div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="pt-10 px-3 pb-3 flex flex-col gap-3 text-center">
                                        <div className="flex flex-col gap-0.5">
                                            <span className="text-[13.5px] font-black text-slate-900 break-all px-1">
                                                {instituteName || "EduCRM AI Institute"}
                                            </span>
                                            <span className="text-[9.5px] text-slate-400 font-bold leading-normal">
                                                {instituteCode || "ECI001"} | Est. {estYear || "2020"} | Affiliated to {affiliatedTo || "University of Delhi"}
                                            </span>
                                        </div>

                                        <hr className="border-slate-100" />

                                        <div className="space-y-1.5 text-left text-[10.5px] font-bold text-slate-600 px-1">
                                            <div className="flex items-start gap-1.5">
                                                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" style={{ color: primaryColor }} />
                                                <span className="leading-tight">{address || "123, Education Street, New Delhi, India"}</span>
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" style={{ color: primaryColor }} />
                                                <span className="truncate">{email || "info@educrm.ai"}</span>
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" style={{ color: primaryColor }} />
                                                <span>{phone || "+91 98765 43210"}</span>
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" style={{ color: primaryColor }} />
                                                <span className="truncate" style={{ color: primaryColor }}>{website || "https://educrm.ai"}</span>
                                            </div>
                                        </div>

                                        <hr className="border-slate-100" />

                                        <div className="text-left px-1 mt-0.5">
                                            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">About Us</span>
                                            <p className="text-[10.5px] text-slate-500 font-medium leading-relaxed mt-1 line-clamp-4 select-text">
                                                {aboutInstitute || "Institution description text appears here..."}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB 3: ACADEMIC */}
                {activeTab === "Academic" && (
                    <div className="flex flex-col lg:flex-row gap-3 items-stretch pb-4">
                        <div className="flex-grow space-y-3 min-w-0">
                            <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-3xs space-y-4">
                                <h3 className="text-[13.5px] font-bold text-slate-800 border-b border-slate-50 pb-1.5 flex items-center gap-2">
                                    <span className="w-1.5 h-3 bg-[#6C3AFF] rounded-full" />
                                    <span>Academic Structure</span>
                                </h3>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                    <div className="flex flex-col">
                                        <label className="text-slate-500 font-bold mb-1">Academic Year *</label>
                                        <select
                                            value={academicYear}
                                            onChange={(e) => setAcademicYear(e.target.value)}
                                            className="h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] font-bold cursor-pointer"
                                        >
                                            <option>2025-2026</option>
                                            <option>2026-2027</option>
                                            <option>2024-2025</option>
                                        </select>
                                    </div>

                                    <div className="flex flex-col">
                                        <label className="text-slate-500 font-bold mb-1">Academic Year Start Month *</label>
                                        <select
                                            value={startMonth}
                                            onChange={(e) => setStartMonth(e.target.value)}
                                            className="h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] font-bold cursor-pointer"
                                        >
                                            <option>April</option>
                                            <option>June</option>
                                            <option>January</option>
                                            <option>September</option>
                                        </select>
                                    </div>

                                    <div className="flex flex-col">
                                        <label className="text-slate-500 font-bold mb-1">Academic Year End Month *</label>
                                        <select
                                            value={endMonth}
                                            onChange={(e) => setEndMonth(e.target.value)}
                                            className="h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] font-bold cursor-pointer"
                                        >
                                            <option>March</option>
                                            <option>May</option>
                                            <option>December</option>
                                            <option>August</option>
                                        </select>
                                    </div>

                                    <div className="flex flex-col">
                                        <label className="text-slate-500 font-bold mb-1">Default Semester System *</label>
                                        <select
                                            value={semesterSystem}
                                            onChange={(e) => setSemesterSystem(e.target.value)}
                                            className="h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] font-bold cursor-pointer"
                                        >
                                            <option>Semester</option>
                                            <option>Trimester</option>
                                            <option>Yearly System</option>
                                        </select>
                                    </div>

                                    <div className="flex flex-col">
                                        <label className="text-slate-500 font-bold mb-1">Number of Semesters</label>
                                        <select
                                            value={numSemesters}
                                            onChange={(e) => setNumSemesters(e.target.value)}
                                            className="h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] font-bold cursor-pointer"
                                        >
                                            <option>2</option>
                                            <option>3</option>
                                            <option>4</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-3xs space-y-4">
                                <h3 className="text-[13.5px] font-bold text-slate-800 border-b border-slate-50 pb-1.5 flex items-center gap-2">
                                    <span className="w-1.5 h-3 bg-[#6C3AFF] rounded-full" />
                                    <span>Grading System</span>
                                </h3>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                    <div className="flex flex-col">
                                        <label className="text-slate-500 font-bold mb-1">Grading System *</label>
                                        <select
                                            value={gradingSystem}
                                            onChange={(e) => setGradingSystem(e.target.value)}
                                            className="h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] font-bold cursor-pointer"
                                        >
                                            <option>Letter Grade</option>
                                            <option>GPA Points</option>
                                            <option>Percentage Scale</option>
                                        </select>
                                    </div>

                                    <div className="flex flex-col">
                                        <label className="text-slate-500 font-bold mb-1">Passing Grade *</label>
                                        <select
                                            value={passingGrade}
                                            onChange={(e) => setPassingGrade(e.target.value)}
                                            className="h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] font-bold cursor-pointer"
                                        >
                                            <option>C</option>
                                            <option>D</option>
                                            <option>B</option>
                                            <option>Pass (P)</option>
                                        </select>
                                    </div>

                                    <div className="flex flex-col">
                                        <label className="text-slate-500 font-bold mb-1">Grade Point Type *</label>
                                        <select
                                            value={gradePointType}
                                            onChange={(e) => setGradePointType(e.target.value)}
                                            className="h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] font-bold cursor-pointer"
                                        >
                                            <option>4.0 Scale</option>
                                            <option>10.0 Scale</option>
                                            <option>None</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="flex items-center gap-1.5 select-none pt-1">
                                    <input
                                        type="checkbox"
                                        id="enableGradePoints"
                                        checked={enableGradePoints}
                                        onChange={(e) => setEnableGradePoints(e.target.checked)}
                                        className="w-4 h-4 rounded border-slate-350 text-[#6C3AFF] focus:ring-[#6C3AFF] cursor-pointer"
                                    />
                                    <label htmlFor="enableGradePoints" className="font-bold text-slate-700 cursor-pointer">
                                        Enable Grade Points
                                    </label>
                                </div>
                            </div>

                            <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-3xs space-y-4">
                                <h3 className="text-[13.5px] font-bold text-slate-800 border-b border-slate-50 pb-1.5 flex items-center gap-2">
                                    <span className="w-1.5 h-3 bg-[#6C3AFF] rounded-full" />
                                    <span>Attendance Settings</span>
                                </h3>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                    <div className="flex flex-col">
                                        <label className="text-slate-500 font-bold mb-1">Minimum Attendance Required (%) *</label>
                                        <div className="relative flex items-center">
                                            <input
                                                type="number"
                                                required
                                                value={minAttendance}
                                                onChange={(e) => setMinAttendance(e.target.value)}
                                                className="w-full h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] font-bold"
                                            />
                                            <span className="absolute right-3 font-bold text-slate-400">%</span>
                                        </div>
                                    </div>

                                    <div className="flex flex-col">
                                        <label className="text-slate-500 font-bold mb-1">Attendance Marking Type *</label>
                                        <select
                                            value={attendanceType}
                                            onChange={(e) => setAttendanceType(e.target.value)}
                                            className="h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] font-bold cursor-pointer"
                                        >
                                            <option>Daily</option>
                                            <option>Subject-Wise</option>
                                            <option>Session-Wise</option>
                                        </select>
                                    </div>

                                    <div className="flex flex-col">
                                        <label className="text-slate-500 font-bold mb-1">Allow Attendance Edit</label>
                                        <select
                                            value={allowAttendanceEdit}
                                            onChange={(e) => setAllowAttendanceEdit(e.target.value)}
                                            className="h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] font-bold cursor-pointer"
                                        >
                                            <option>Up to 3 Days</option>
                                            <option>Up to 7 Days</option>
                                            <option>Current Day Only</option>
                                            <option>Anytime</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="flex items-center gap-1.5 select-none pt-1">
                                    <input
                                        type="checkbox"
                                        id="considerHolidays"
                                        checked={considerHolidays}
                                        onChange={(e) => setConsiderHolidays(e.target.checked)}
                                        className="w-4 h-4 rounded border-slate-350 text-[#6C3AFF] focus:ring-[#6C3AFF] cursor-pointer"
                                    />
                                    <label htmlFor="considerHolidays" className="font-bold text-slate-700 cursor-pointer">
                                        Consider Holidays in Attendance Calculation
                                    </label>
                                </div>
                            </div>
                        </div>

                        {/* Right Academic Column widgets */}
                        <div className="w-full lg:w-[380px] lg:shrink-0 flex flex-col gap-3 text-[12px]">
                            <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-3xs flex flex-col gap-3">
                                <h4 className="text-[13px] font-bold text-slate-800 border-b border-slate-50 pb-1.5 flex items-center justify-between">
                                    <span>Subject Numbering</span>
                                </h4>
                                <p className="text-[10.5px] text-slate-400 font-semibold leading-tight">Configure the pattern for subject codes.</p>

                                <div className="grid grid-cols-2 gap-2 mt-1">
                                    <div className="flex flex-col">
                                        <label className="text-slate-500 font-bold mb-1 text-[11px]">Subject Code Prefix *</label>
                                        <input
                                            type="text"
                                            required
                                            value={subjectPrefix}
                                            onChange={(e) => setSubjectPrefix(e.target.value)}
                                            className="h-8 px-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] font-bold text-[12px]"
                                        />
                                    </div>

                                    <div className="flex flex-col">
                                        <label className="text-slate-500 font-bold mb-1 text-[11px]">Subject Code Length *</label>
                                        <select
                                            value={subjectLength}
                                            onChange={(e) => setSubjectLength(e.target.value)}
                                            className="h-8 px-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] font-bold cursor-pointer text-[12px]"
                                        >
                                            <option>2</option>
                                            <option>3</option>
                                            <option>4</option>
                                            <option>5</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="bg-slate-50 p-2 border border-slate-100 rounded-xl mt-1.5 flex flex-col text-left">
                                    <span className="text-[9.5px] text-slate-400 font-extrabold uppercase tracking-wide">Preview</span>
                                    <span className="font-mono text-slate-800 text-[11px] font-bold mt-0.5">{formatSubjectPreview()}</span>
                                </div>
                            </div>

                            {/* Grade Scale editing template */}
                            <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-3xs flex flex-col gap-3">
                                <h4 className="text-[13px] font-bold text-slate-800 border-b border-slate-50 pb-1.5 flex items-center justify-between">
                                    <span>Grade Scale</span>
                                </h4>

                                <div className="border border-slate-100 rounded-xl overflow-hidden mt-1 max-h-[220px] overflow-y-auto scrollbar-thin">
                                    <table className="w-full text-center border-collapse">
                                        <thead>
                                            <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-black text-slate-400 uppercase">
                                                <th className="py-2 pl-2 text-left">Grade</th>
                                                <th className="py-2">Point</th>
                                                <th className="py-2">Min%</th>
                                                <th className="py-2">Max%</th>
                                                <th className="py-2 pr-2">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {grades.map((gr, idx) => (
                                                <tr key={idx} className="border-b border-slate-50 last:border-none text-[11px]">
                                                    <td className="py-1.5 pl-2 text-left">
                                                        <input
                                                            type="text"
                                                            value={gr.grade}
                                                            onChange={(e) => handleUpdateGrade(idx, "grade", e.target.value)}
                                                            className="w-10 h-6 border border-slate-200 rounded text-center font-bold"
                                                        />
                                                    </td>
                                                    <td className="py-1.5">
                                                        <input
                                                            type="text"
                                                            value={gr.point}
                                                            onChange={(e) => handleUpdateGrade(idx, "point", e.target.value)}
                                                            className="w-10 h-6 border border-slate-200 rounded text-center font-bold font-mono"
                                                        />
                                                    </td>
                                                    <td className="py-1.5">
                                                        <input
                                                            type="number"
                                                            value={gr.minPercent}
                                                            onChange={(e) => handleUpdateGrade(idx, "minPercent", e.target.value)}
                                                            className="w-10 h-6 border border-slate-200 rounded text-center font-bold font-mono"
                                                        />
                                                    </td>
                                                    <td className="py-1.5">
                                                        <input
                                                            type="number"
                                                            value={gr.maxPercent}
                                                            onChange={(e) => handleUpdateGrade(idx, "maxPercent", e.target.value)}
                                                            className="w-10 h-6 border border-slate-200 rounded text-center font-bold font-mono"
                                                        />
                                                    </td>
                                                    <td className="py-1.5 pr-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => handleDeleteGradeRow(idx)}
                                                            className="p-1 rounded text-red-500 hover:bg-red-50 cursor-pointer"
                                                        >
                                                            <Trash2 className="w-3.5 h-3.5" />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                <button
                                    type="button"
                                    onClick={handleAddGradeRow}
                                    className="mt-1 flex items-center justify-center gap-1 py-1.5 w-full text-[#6C3AFF] bg-indigo-50/50 hover:bg-indigo-50/70 border border-indigo-100 rounded-lg text-[11px] font-black cursor-pointer"
                                >
                                    <Plus className="w-3.5 h-3.5" />
                                    <span>Add Grade</span>
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Note: Tabs 4 through 9 follow the exact same visual structure as Tab 1-3 layout columns. */}
                {/* TAB 4: FINANCE */}
                {activeTab === "Finance" && (
                    <div className="flex flex-col lg:flex-row gap-3 items-stretch pb-4">
                        <div className="flex-grow space-y-3 min-w-0">
                            <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-3xs space-y-4">
                                <h3 className="text-[13.5px] font-bold text-slate-800 border-b border-slate-50 pb-1.5 flex items-center gap-2">
                                    <span className="w-1.5 h-3 bg-[#6C3AFF] rounded-full" />
                                    <span>Currency & Financial Year</span>
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                    <div className="flex flex-col">
                                        <label className="text-slate-500 font-bold mb-1">Currency *</label>
                                        <select
                                            value={finCurrency}
                                            onChange={(e) => setFinCurrency(e.target.value)}
                                            className="h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] font-bold cursor-pointer"
                                        >
                                            <option>INR (₹) - Indian Rupee</option>
                                            <option>USD ($) - US Dollar</option>
                                        </select>
                                    </div>
                                    <div className="flex flex-col">
                                        <label className="text-slate-500 font-bold mb-1">Financial Year Start *</label>
                                        <input
                                            type="date"
                                            value={finStartDate}
                                            onChange={(e) => setFinStartDate(e.target.value)}
                                            className="h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] font-bold cursor-pointer"
                                        />
                                    </div>
                                    <div className="flex flex-col">
                                        <label className="text-slate-500 font-bold mb-1">Financial Year End *</label>
                                        <input
                                            type="date"
                                            value={finEndDate}
                                            onChange={(e) => setFinEndDate(e.target.value)}
                                            className="h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] font-bold cursor-pointer"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB 5: COMMUNICATION */}
                {activeTab === "Communication" && (
                    <div className="flex flex-col lg:flex-row gap-3 items-stretch pb-4">
                        <div className="flex-grow space-y-3 min-w-0">
                            <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-3xs space-y-4">
                                <div className="flex justify-between items-center border-b border-slate-50 pb-1.5">
                                    <h3 className="text-[13.5px] font-bold text-slate-800 flex items-center gap-2">
                                        <span className="w-1.5 h-3 bg-[#6C3AFF] rounded-full" />
                                        <span>Email Settings (SMTP)</span>
                                    </h3>
                                    <button
                                        type="button"
                                        onClick={handleTestEmail}
                                        className="h-7 px-3 bg-[#6C3AFF] text-white rounded-lg text-[10.5px] font-bold"
                                    >
                                        Send Test Email
                                    </button>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    <div className="flex flex-col">
                                        <label className="text-slate-500 font-bold mb-1">SMTP Host *</label>
                                        <input
                                            type="text"
                                            value={smtpHost}
                                            onChange={(e) => setSmtpHost(e.target.value)}
                                            className="h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] font-bold"
                                        />
                                    </div>
                                    <div className="flex flex-col">
                                        <label className="text-slate-500 font-bold mb-1">SMTP Port *</label>
                                        <input
                                            type="text"
                                            value={smtpPort}
                                            onChange={(e) => setSmtpPort(e.target.value)}
                                            className="h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#6C3AFF] font-bold"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB 6: INTEGRATIONS */}
                {activeTab === "Integrations" && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5 items-stretch pb-4">
                        <div className="lg:col-span-2 bg-white border border-slate-100 rounded-2xl p-4.5 shadow-3xs flex flex-col gap-4">
                            <h3 className="text-[14px] font-bold text-slate-800 border-b border-slate-50 pb-2 flex items-center gap-2">
                                <span className="w-1.5 h-3.5 bg-[#6C3AFF] rounded-full" />
                                <span>Third Party Integrations</span>
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                                {integrations.map((item) => (
                                    <div key={item.id} className="border border-slate-150 rounded-xl p-3 flex items-center justify-between bg-white">
                                        <div className="text-left leading-tight">
                                            <span className="font-bold text-slate-800 text-[12.5px]">{item.name}</span>
                                            <p className="text-[10.5px] text-slate-400 mt-0.5">{item.description}</p>
                                        </div>
                                        <Switch checked={item.connected} onChange={() => toggleIntegration(item.id)} />
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB 7: SECURITY */}
                {activeTab === "Security" && (
                    <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-3xs space-y-4 pb-4">
                        <h3 className="text-[13.5px] font-bold text-slate-800 border-b border-slate-50 pb-1.5 flex items-center gap-2">
                            <span className="w-1.5 h-3 bg-[#6C3AFF] rounded-full" />
                            <span>Password & Access Policies</span>
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="flex justify-between items-center">
                                <span className="font-bold text-slate-700">Minimum Password Length</span>
                                <input
                                    type="number"
                                    value={minPasswordLength}
                                    onChange={(e) => setMinPasswordLength(e.target.value)}
                                    className="h-8.5 w-20 border border-slate-200 rounded-xl text-center font-bold"
                                />
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="font-bold text-slate-700">Enforce 2FA Administration</span>
                                <Switch checked={enable2FAAdmin} onChange={setOriginalState => setEnable2FAAdmin(!enable2FAAdmin)} />
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB 8: BACKUP & RESTORE */}
                {activeTab === "Backup & Restore" && (
                    <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-3xs space-y-4 pb-4">
                        <div className="flex justify-between items-center border-b border-slate-50 pb-2">
                            <h3 className="text-[13.5px] font-bold text-slate-800 flex items-center gap-2">
                                <span className="w-1.5 h-3 bg-[#6C3AFF] rounded-full" />
                                <span>System Backups</span>
                            </h3>
                            <button
                                type="button"
                                onClick={triggerManualBackup}
                                disabled={isBackingUp}
                                className="h-8.5 px-4 bg-[#6C3AFF] text-white rounded-xl text-[11px] font-black"
                            >
                                {isBackingUp ? "Backing up..." : "Backup Now"}
                            </button>
                        </div>
                        <div className="border border-slate-100 rounded-xl overflow-hidden">
                            <table className="w-full text-left border-collapse">
                                <tr className="bg-slate-50 border-b text-[10px] font-black text-slate-400 uppercase">
                                    <th className="p-2.5 pl-4">Backup File Target</th>
                                    <th className="p-2.5">Date</th>
                                    <th className="p-2.5">Size</th>
                                </tr>
                                {backups.map(bk => (
                                    <tr key={bk.id} className="border-b font-medium text-slate-700 h-9">
                                        <td className="pl-4 font-mono text-[11px] text-[#6C3AFF]">{bk.name}</td>
                                        <td>{bk.date}</td>
                                        <td className="font-mono">{bk.size}</td>
                                    </tr>
                                ))}
                            </table>
                        </div>
                    </div>
                )}

                {/* TAB 9: SYSTEM */}
                {activeTab === "System" && (
                    <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-3xs space-y-4 pb-4">
                        <h3 className="text-[13.5px] font-bold text-slate-800 border-b border-slate-50 pb-1.5 flex items-center gap-2">
                            <span className="w-1.5 h-3 bg-[#6C3AFF] rounded-full" />
                            <span>System Operational Settings</span>
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="flex justify-between items-center">
                                <div className="flex flex-col">
                                    <span className="font-bold text-slate-700">Enable Maintenance Mode</span>
                                    <span className="text-[10px] text-slate-400">Offline the platform environment temporarily</span>
                                </div>
                                <Switch checked={enableMaintenanceMode} onChange={setEnableMaintenanceMode} />
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="font-bold text-slate-700">Update Track Channel</span>
                                <select
                                    value={updateChannel}
                                    onChange={(e) => setUpdateChannel(e.target.value)}
                                    className="h-8.5 w-32 border border-slate-200 rounded-xl font-bold"
                                >
                                    <option>Stable</option>
                                    <option>Beta</option>
                                </select>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Floating Save Toast Banner */}
            {showSavedToast && (
                <div className="fixed bottom-6 right-6 bg-emerald-600 text-white px-5 py-3 rounded-2xl shadow-lg flex items-center gap-2 text-[12.5px] font-bold z-50 animate-bounce">
                    <CheckSquare className="w-4.5 h-4.5" />
                    <span>System configuration saved successfully!</span>
                </div>
            )}
        </div>
    );
}