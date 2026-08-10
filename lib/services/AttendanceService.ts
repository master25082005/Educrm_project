import { AttendanceRepository } from "../repositories/AttendanceRepository";
import { StudentRepository } from "../repositories/StudentRepository";
import { BatchRepository } from "../repositories/BatchRepository";
import { AttendanceMapper } from "../mappers/AttendanceMapper";
import type { UIAttendance } from "../types/ui.types";
import { normalizeName } from "../utils/string";

export class AttendanceService {
  constructor(
    private attendanceRepo: AttendanceRepository,
    private studentRepo: StudentRepository,
    private batchRepo: BatchRepository
  ) {}

  async getAttendance(filters?: {
    studentId?: string;
    date?: string;
    batch?: string;
    course?: string;
  }): Promise<UIAttendance[]> {
    const result = await this.attendanceRepo.findMany(filters);
    if (result.error) throw result.error;
    return (result.data || []).map(AttendanceMapper.toUIAttendance);
  }

  async markAttendance(
    records: {
      studentId: string;
      date: string;
      status: string;
      remarks?: string;
      batch: string;
      course: string;
      id?: number;
    }[]
  ): Promise<UIAttendance[]> {
    if (!records || records.length === 0) return [];

    const toSave: any[] = [];

    for (const r of records) {
      // 1. Verify student exists
      const studentResult = await this.studentRepo.findByUsername(r.studentId);
      if (studentResult.error || !studentResult.data) {
        throw new Error(`Student identifier "${r.studentId}" not found in database.`);
      }

      // 2. Prevent duplicate entries (same student, same date, same batch)
      const existingResult = await this.attendanceRepo.findMany({
        studentId: r.studentId,
        date: r.date,
        batch: r.batch
      });
      if (existingResult.error) throw existingResult.error;
      const duplicates = existingResult.data || [];

      const dateObj = new Date(r.date);
      const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
      const dayName = dayNames[dateObj.getDay()];

      const payload = {
        id: r.id || (duplicates.length > 0 ? duplicates[0].id : undefined),
        student_id: r.studentId,
        date: r.date,
        day: dayName,
        course: r.course || null,
        batch: r.batch || null,
        time: new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
        status: r.status,
        remarks: r.remarks || null
      };

      toSave.push(payload);
    }

    const savedResult = await this.attendanceRepo.upsertMany(toSave);
    if (savedResult.error) throw savedResult.error;
    return (savedResult.data || []).map(AttendanceMapper.toUIAttendance);
  }

  async getAttendanceStatistics(trainerName: string): Promise<{
    presentToday: number;
    absentToday: number;
    lateToday: number;
    overallPercentage: number;
    weeklyPercentage: number;
    monthlyPercentage: number;
  }> {
    // 1. Fetch trainer batches
    const batchesResult = await this.batchRepo.findTrainerBatches(trainerName);
    if (batchesResult.error) throw batchesResult.error;
    const trainerBatches = batchesResult.data || [];
    
    const normalizedTrainer = normalizeName(trainerName);
    const matchedBatches = trainerBatches.filter(b => 
      normalizeName(b.instructor_name || "") === normalizedTrainer
    );
    const batchNames = matchedBatches.map(b => b.title);

    // 2. Fetch all attendance records for these batches
    let allRecords: any[] = [];
    for (const name of batchNames) {
      const recordsResult = await this.attendanceRepo.findMany({ batch: name });
      if (recordsResult.error) throw recordsResult.error;
      allRecords = allRecords.concat(recordsResult.data || []);
    }

    const todayStr = new Date().toISOString().split("T")[0]; // YYYY-MM-DD

    let presentToday = 0;
    let absentToday = 0;
    let lateToday = 0;

    let overallTotal = allRecords.length;
    let overallPresentOrLate = 0;

    let weeklyTotal = 0;
    let weeklyPresentOrLate = 0;

    let monthlyTotal = 0;
    let monthlyPresentOrLate = 0;

    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);

    allRecords.forEach(r => {
      const status = (r.status || "").toLowerCase();
      const isPresentOrLate = status === "present" || status === "late";

      // Today
      if (r.date === todayStr) {
        if (status === "present") presentToday++;
        else if (status === "absent") absentToday++;
        else if (status === "late") lateToday++;
      }

      // Overall
      if (isPresentOrLate) overallPresentOrLate++;

      // Weekly
      const rDate = new Date(r.date);
      if (rDate >= oneWeekAgo) {
        weeklyTotal++;
        if (isPresentOrLate) weeklyPresentOrLate++;
      }

      // Monthly
      if (rDate >= oneMonthAgo) {
        monthlyTotal++;
        if (isPresentOrLate) monthlyPresentOrLate++;
      }
    });

    const overallPercentage = overallTotal > 0 ? Math.round((overallPresentOrLate * 100) / overallTotal) : 90;
    const weeklyPercentage = weeklyTotal > 0 ? Math.round((weeklyPresentOrLate * 100) / weeklyTotal) : 92;
    const monthlyPercentage = monthlyTotal > 0 ? Math.round((monthlyPresentOrLate * 100) / monthlyTotal) : 90;

    return {
      presentToday,
      absentToday,
      lateToday,
      overallPercentage,
      weeklyPercentage,
      monthlyPercentage
    };
  }
}
