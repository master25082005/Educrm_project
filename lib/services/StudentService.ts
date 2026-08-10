import type { SupabaseClient } from "@supabase/supabase-js";
import { StudentRepository } from "../repositories/StudentRepository";
import { StudentMapper } from "../mappers/StudentMapper";
import type { UIStudent, UIStudentDetails } from "../types/ui.types";
import { parseCSV } from "../data/csv";
import { generateStudentExport } from "../data/export";

export class StudentService {
  constructor(private studentRepo: StudentRepository) {}

  async getStudents(filters?: {
    course?: string;
    batch?: string;
    status?: string;
    searchQuery?: string;
  }): Promise<UIStudent[]> {
    const result = await this.studentRepo.findMany(filters);
    if (result.error) throw result.error;
    return (result.data || []).map(StudentMapper.toUIStudent);
  }

  async getStudentDetails(username: string): Promise<UIStudentDetails | null> {
    const result = await this.studentRepo.findByUsername(username);
    if (result.error) throw result.error;
    if (!result.data) return null;
    return StudentMapper.toUIStudentDetails(result.data);
  }

  async getUniqueCourses(): Promise<string[]> {
    const result = await this.studentRepo.findMany();
    if (result.error) throw result.error;
    
    const courses = (result.data || [])
      .map(s => s.course)
      .filter((c): c is string => typeof c === 'string' && c.trim().length > 0)
      .map(c => c.trim());

    // De-duplicate and sort alphabetically
    return Array.from(new Set(courses)).sort((a, b) => a.localeCompare(b));
  }

  async getStudentStats(): Promise<{
    totalStudents: number;
    activeStudents: number;
    inactiveStudents: number;
    suspendedStudents: number;
    newThisMonth: number;
    totalEnrolled: number;
    placedCompleted: number;
  }> {
    const result = await this.studentRepo.findMany();
    if (result.error) throw result.error;
    const students = result.data || [];

    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth(); // 0-indexed

    let activeCount = 0;
    let inactiveCount = 0;
    let suspendedCount = 0;
    let completedCount = 0;
    let newThisMonthCount = 0;

    students.forEach(s => {
      const status = (s.status || "").toLowerCase();
      if (status === "active") activeCount++;
      else if (status === "inactive") inactiveCount++;
      else if (status === "suspended") suspendedCount++;
      else if (status === "completed") completedCount++;

      // Safe date parsing of VARCHAR admission_date
      if (s.admission_date) {
        try {
          const parsedDate = new Date(s.admission_date);
          if (!isNaN(parsedDate.getTime())) {
            if (parsedDate.getFullYear() === currentYear && parsedDate.getMonth() === currentMonth) {
              newThisMonthCount++;
            }
          }
        } catch {
          // Ignore date parsing failures for malformed strings
        }
      }
    });

    return {
      totalStudents: students.length,
      activeStudents: activeCount,
      inactiveStudents: inactiveCount,
      suspendedStudents: suspendedCount,
      newThisMonth: newThisMonthCount,
      totalEnrolled: activeCount + completedCount,
      placedCompleted: completedCount
    };
  }

  async createStudent(payload: {
    name: string;
    email: string;
    phone: string;
    course: string;
    batch: string;
    username: string; // Used as roll/username
    gender?: string;
    dob?: string;
    admissionDate?: string;
    notes?: string;
  }): Promise<UIStudent> {
    if (!payload.name || !payload.email || !payload.username) {
      throw new Error("Student Name, Email, and Roll Number are required.");
    }

    // Duplicate detection
    const existing = await this.studentRepo.findByUsername(payload.username);
    if (existing.error) throw existing.error;
    if (existing.data) {
      throw new Error(`Student with Roll Number "${payload.username}" already exists.`);
    }

    const dbPayload = {
      name: payload.name,
      username: payload.username,
      email: payload.email,
      phone: payload.phone || null,
      course: payload.course || null,
      batch: payload.batch || null,
      status: "Active",
      gender: payload.gender || null,
      dob: payload.dob || null,
      admission_date: payload.admissionDate || new Date().toISOString().split("T")[0],
      notes: payload.notes || null,
      avatar_url: null,
      fees_progress: "Fully Paid",
      city: null,
      pincode: null,
      state: null,
      country: null,
      address: null,
      referral_source: null,
      contact_time: null
    };

    const insertResult = await this.studentRepo.insert(dbPayload);
    if (insertResult.error) throw insertResult.error;
    if (!insertResult.data) throw new Error("Failed to insert student.");
    return StudentMapper.toUIStudent(insertResult.data);
  }

  async updateStudent(
    username: string,
    updates: {
      name?: string;
      email?: string;
      phone?: string;
      course?: string;
      batch?: string;
      status?: string;
      gender?: string;
      dob?: string;
      admissionDate?: string;
      notes?: string;
    }
  ): Promise<UIStudent> {
    const dbUpdates = StudentMapper.toDBStudent(updates);
    const result = await this.studentRepo.update(username, dbUpdates);
    if (result.error) throw result.error;
    if (!result.data) throw new Error("Failed to update student.");
    return StudentMapper.toUIStudent(result.data);
  }

  async deleteStudent(username: string): Promise<void> {
    const result = await this.studentRepo.delete(username);
    if (result.error) throw result.error;
  }

  async bulkDelete(usernames: string[]): Promise<void> {
    if (!usernames || usernames.length === 0) return;
    const result = await this.studentRepo.bulkDelete(usernames);
    if (result.error) throw result.error;
  }

  async bulkUpdateStatus(usernames: string[], status: string): Promise<void> {
    if (!usernames || usernames.length === 0) return;
    const result = await this.studentRepo.bulkUpdateStatus(usernames, status);
    if (result.error) throw result.error;
  }

  async importFromCSV(csvContent: string): Promise<{ successCount: number; errors: string[] }> {
    const parsedRows = parseCSV(csvContent);
    const errors: string[] = [];
    const studentsToInsert: any[] = [];

    for (let i = 0; i < parsedRows.length; i++) {
      const row = parsedRows[i];
      const name = row["Student Name"] || row["name"];
      const email = row["Email"] || row["email"];
      const username = row["Roll Number"] || row["username"] || row["Roll"];
      
      if (!name || !email || !username) {
        errors.push(`Row ${i + 1}: Missing required fields (Name, Email, or Roll Number).`);
        continue;
      }

      const existing = await this.studentRepo.findByUsername(username);
      if (existing.error) {
        errors.push(`Row ${i + 1}: Database validation check failed.`);
        continue;
      }
      if (existing.data) {
        errors.push(`Row ${i + 1}: Student with Roll Number "${username}" already exists in the database.`);
        continue;
      }

      studentsToInsert.push({
        name,
        username,
        email,
        phone: row["Phone"] || row["phone"] || null,
        course: row["Course"] || row["course"] || null,
        batch: row["Batch"] || row["batch"] || null,
        status: row["Status"] || row["status"] || "Active",
        gender: row["Gender"] || row["gender"] || null,
        dob: row["Date of Birth"] || row["dob"] || null,
        admission_date: row["Admission Date"] || row["admission_date"] || new Date().toISOString().split("T")[0],
        fees_progress: "Fully Paid",
        avatar_url: null,
        city: null,
        pincode: null,
        state: null,
        country: null,
        address: null,
        referral_source: null,
        contact_time: null,
        notes: null
      });
    }

    if (studentsToInsert.length > 0) {
      const insertResult = await this.studentRepo.insertMany(studentsToInsert);
      if (insertResult.error) throw insertResult.error;
    }

    return {
      successCount: studentsToInsert.length,
      errors
    };
  }

  async exportToCSV(
    filters?: {
      course?: string;
      batch?: string;
      status?: string;
    },
    format: "csv" | "xlsx" = "csv"
  ): Promise<{ content: string; mimeType: string }> {
    const result = await this.studentRepo.findMany(filters);
    if (result.error) throw result.error;
    const dbStudents = result.data || [];

    const exportRows = dbStudents.map(db => ({
      "Student Name": db.name,
      "Email": db.email || "",
      "Phone": db.phone || "",
      "Gender": db.gender || "",
      "Date of Birth": db.dob || "",
      "Admission Date": db.admission_date || "",
      "Roll Number": db.username,
      "Course": db.course || "",
      "Batch": db.batch || "",
      "Status": db.status || "Active"
    }));

    const headers = [
      "Student Name",
      "Email",
      "Phone",
      "Gender",
      "Date of Birth",
      "Admission Date",
      "Roll Number",
      "Course",
      "Batch",
      "Status"
    ];

    return generateStudentExport(exportRows, headers, format);
  }
}
