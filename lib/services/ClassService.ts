import { ClassRepository } from "../repositories/ClassRepository";
import { StudentRepository } from "../repositories/StudentRepository";
import { ClassMapper } from "../mappers/ClassMapper";
import type { ClassViewModel, ClassStatistics } from "../types/ui.types";
import type { DBBatch } from "../types/database.types";
import { normalizeName } from "../utils/string";
import { parseDateRange } from "../utils/formatDate";

export class ClassService {
  constructor(
    private classRepo: ClassRepository,
    private studentRepo: StudentRepository
  ) {}

  async getTrainerClasses(trainerName: string, dateFilter?: string): Promise<ClassViewModel[]> {
    const batchesResult = await this.classRepo.getBatches();
    if (batchesResult.error) throw batchesResult.error;
    const allBatches = batchesResult.data || [];

    const normalizedTrainer = normalizeName(trainerName);
    const trainerBatches = allBatches.filter(b => 
      normalizeName(b.instructor_name || "") === normalizedTrainer
    );

    // 1. Fetch all student rows for all trainer batches at once
    const batchIds = trainerBatches.map(b => b.id);
    const studentsRes = batchIds.length > 0 ? await this.classRepo.listStudentsForBatches(batchIds) : { data: [], error: null };
    if (studentsRes.error) throw studentsRes.error;
    const allStudentsRows = studentsRes.data || [];

    // Group by batch_id
    const studentsByBatchMap = new Map<string, any[]>();
    allStudentsRows.forEach((row: any) => {
      const bId = row.batch_id;
      if (!studentsByBatchMap.has(bId)) {
        studentsByBatchMap.set(bId, []);
      }
      studentsByBatchMap.get(bId)!.push(row);
    });

    const classesList: ClassViewModel[] = [];

    for (const b of trainerBatches) {
      const studentRows = studentsByBatchMap.get(b.id) || [];
      const enrolledCount = studentRows.length;

      let courseName = "Fullstack Web Development";
      if (studentRows.length > 0 && studentRows[0].students?.course) {
        courseName = studentRows[0].students.course;
      }

      // 2. Parse date range limits
      let startDate = new Date();
      let endDate = new Date();
      // Default: show today +/- 14 days to prevent generating infinite classes
      startDate.setDate(startDate.getDate() - 14);
      endDate.setDate(endDate.getDate() + 14);

      const { startDateStr, endDateStr } = parseDateRange(b.date_range);
      if (startDateStr !== "—") {
        const d = new Date(startDateStr);
        if (!isNaN(d.getTime())) startDate = d;
      }
      if (endDateStr !== "—") {
        const d = new Date(endDateStr);
        if (!isNaN(d.getTime())) endDate = d;
      }

      // 3. Parse schedule days of week
      const daysIndices: number[] = [];
      const daysStr = (b.schedule_days || "").toLowerCase();
      
      if (daysStr.includes("mon-fri") || daysStr.includes("weekday")) {
        daysIndices.push(1, 2, 3, 4, 5);
      } else {
        if (daysStr.includes("mon")) daysIndices.push(1);
        if (daysStr.includes("tue")) daysIndices.push(2);
        if (daysStr.includes("wed")) daysIndices.push(3);
        if (daysStr.includes("thu")) daysIndices.push(4);
        if (daysStr.includes("fri")) daysIndices.push(5);
        if (daysStr.includes("sat")) daysIndices.push(6);
        if (daysStr.includes("sun")) daysIndices.push(0);
      }

      if (daysIndices.length === 0) {
        // fallback standard
        daysIndices.push(1, 3, 5); 
      }

      // 4. Generate daily occurrences
      const current = new Date(startDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      while (current <= endDate) {
        if (daysIndices.includes(current.getDay())) {
          const sessionDate = new Date(current);
          const sessDay = new Date(sessionDate);
          sessDay.setHours(0, 0, 0, 0);

          let status: ClassViewModel['status'] = 'Upcoming';
          if (sessDay.getTime() < today.getTime()) {
            status = 'Completed';
          } else if (sessDay.getTime() === today.getTime()) {
            status = 'Live'; // today's sessions
          }

          const uiClass = ClassMapper.toUIClass(b, sessionDate, {
            studentsEnrolled: enrolledCount,
            status,
            courseName
          });

          classesList.push(uiClass);
        }
        current.setDate(current.getDate() + 1);
      }
    }

    // Sort classes chronologically by startsAt
    classesList.sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());

    // Apply optional date filtering
    if (dateFilter) {
      if (dateFilter === "today") {
        const todayStr = new Date().toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric"
        });
        return classesList.filter(c => c.date === todayStr);
      } else {
        return classesList.filter(c => c.date === dateFilter);
      }
    }

    return classesList;
  }

  async getClassStatistics(classes: ClassViewModel[], trainerName: string): Promise<ClassStatistics> {
    const todayStr = new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });

    const todayClasses = classes.filter(c => c.date === todayStr);
    const completedClasses = classes.filter(c => c.status === "Completed");
    const upcomingClasses = classes.filter(c => c.status === "Upcoming" || c.status === "Live");

    let studentsToday = 0;
    todayClasses.forEach(c => {
      studentsToday += c.studentsEnrolled;
    });

    // Fetch trainer batches to get attendance records for average attendance calculation
    const batchesResult = await this.classRepo.getBatches();
    const allBatches = batchesResult.data || [];
    const normalizedTrainer = normalizeName(trainerName);
    const trainerBatches = allBatches.filter(b => 
      normalizeName(b.instructor_name || "") === normalizedTrainer
    );

    let totalAtt = 0;
    let presentOrLateAtt = 0;

    const batchNames = trainerBatches.map(b => b.title).filter((t): t is string => typeof t === "string");
    const attResult = batchNames.length > 0 ? await this.classRepo.listAttendanceRecordsForBatches(batchNames) : { data: [], error: null };
    if (attResult.error) throw attResult.error;
    const records = attResult.data || [];
    
    records.forEach(r => {
      totalAtt++;
      const s = (r.status || "").toLowerCase();
      if (s === "present" || s === "late") {
        presentOrLateAtt++;
      }
    });

    const averageAttendance = totalAtt > 0 
      ? Math.round((presentOrLateAtt * 100) / totalAtt)
      : 88; // fallback standard baseline

    return {
      todayClasses: todayClasses.length,
      upcomingClasses: upcomingClasses.length,
      completedClasses: completedClasses.length,
      studentsToday,
      averageAttendance
    };
  }
}
