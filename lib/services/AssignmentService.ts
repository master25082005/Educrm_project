import { AssignmentRepository } from "../repositories/AssignmentRepository";
import { StudentRepository } from "../repositories/StudentRepository";
import { BatchRepository } from "../repositories/BatchRepository";
import { AssignmentMapper } from "../mappers/AssignmentMapper";
import type { AssignmentItem, AssignmentListResult, AssignmentDetailsResult } from "../../app/trainer/assignments/types";
import type { DBAssignment } from "../types/database.types";
import { normalizeName } from "../utils/string";

export class AssignmentService {
  constructor(
    private assignmentRepo: AssignmentRepository,
    private studentRepo: StudentRepository,
    private batchRepo: BatchRepository
  ) {}

  /**
   * Fetches all assignments for a trainer's batches, grouping them by Title + Batch.
   */
  async getTrainerAssignments(trainerName: string): Promise<AssignmentListResult> {
    const batchesResult = await this.batchRepo.findTrainerBatches(trainerName);
    if (batchesResult.error) throw batchesResult.error;
    const trainerBatches = batchesResult.data || [];
    
    const normalizedTrainer = normalizeName(trainerName);
    const matchedBatches = trainerBatches.filter(b => 
      normalizeName(b.instructor_name || "") === normalizedTrainer
    );
    const batchNames = matchedBatches.map(b => b.title).filter((t): t is string => typeof t === "string");

    const assignmentsResult = batchNames.length > 0 ? await this.assignmentRepo.findManyForBatches(batchNames) : { data: [], error: null };
    if (assignmentsResult.error) throw assignmentsResult.error;
    const allRecords = assignmentsResult.data || [];

    // Group by title and batch
    const groups: Record<string, DBAssignment[]> = {};
    allRecords.forEach(r => {
      if (!r.title || !r.batch) return;
      const key = `${r.title}|${r.batch}`;
      if (!groups[key]) groups[key] = [];
      groups[key].push(r);
    });

    // Fetch all student batch enrollments in bulk to eliminate N+1 loop queries
    const batchIds = trainerBatches.map(b => b.id);
    const bulkStudentsResult = batchIds.length > 0 ? await this.batchRepo.listStudentsForBatches(batchIds) : { data: [], error: null };
    if (bulkStudentsResult.error) throw bulkStudentsResult.error;
    const allStudents = bulkStudentsResult.data || [];

    // Map batch_id to student count
    const batchStudentCountMap = new Map<string, number>();
    allStudents.forEach(row => {
      if (row.batch_id) {
        batchStudentCountMap.set(row.batch_id, (batchStudentCountMap.get(row.batch_id) || 0) + 1);
      }
    });

    const items: AssignmentItem[] = [];
    for (const key of Object.keys(groups)) {
      const records = groups[key];
      const batchName = records[0].batch!;
      const batchObj = trainerBatches.find(b => b.title === batchName);
      
      const totalStudents = batchObj ? (batchStudentCountMap.get(batchObj.id) || 0) : 0;
      
      const item = AssignmentMapper.toAssignmentItem(records[0].title, batchName, records, totalStudents);
      items.push(item);
    }

    items.sort((a, b) => new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime());

    const stats = AssignmentMapper.toAssignmentKPIs(items);

    return {
      records: items,
      stats,
      totalCount: items.length
    };
  }

  /**
   * Generates comprehensive statistics across all assignments.
   */
  async getAssignmentStats(trainerName: string) {
    const batchesResult = await this.batchRepo.findTrainerBatches(trainerName);
    if (batchesResult.error) throw batchesResult.error;
    const batchNames = (batchesResult.data || []).map(b => b.title);

    let allRecords: DBAssignment[] = [];
    for (const batch of batchNames) {
      const recordsResult = await this.assignmentRepo.findMany({ batch });
      if (recordsResult.error) throw recordsResult.error;
      allRecords = allRecords.concat(recordsResult.data || []);
    }

    let totalAssigned = allRecords.length; // 1 row = 1 student assignment
    let submitted = 0;
    let graded = 0;
    let totalMarksObtained = 0;
    let highestScore = 0;
    let lowestScore = 999999;
    let completionRate = 0;

    allRecords.forEach(r => {
      if (r.submitted_at) submitted++;
      if (r.obtained_marks !== null && r.obtained_marks !== undefined) {
        graded++;
        totalMarksObtained += r.obtained_marks;
        if (r.obtained_marks > highestScore) highestScore = r.obtained_marks;
        if (r.obtained_marks < lowestScore) lowestScore = r.obtained_marks;
      }
    });

    if (graded === 0) lowestScore = 0;
    const pending = Math.max(0, totalAssigned - submitted);
    const averageMarks = graded > 0 ? Math.round((totalMarksObtained / graded) * 10) / 10 : 0;
    completionRate = totalAssigned > 0 ? Math.round((submitted / totalAssigned) * 100) : 0;

    return {
      totalAssigned,
      pending,
      submitted,
      graded,
      completionRate,
      averageMarks,
      highestScore,
      lowestScore
    };
  }

  /**
   * Resolves assignment ID (UUID or composite format) to title and batchName, checking trainer ownership.
   */
  async resolveAssignmentParams(assignmentId: string, trainerName: string): Promise<{ title: string; batchName: string }> {
    let title = "";
    let batchName = "";

    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(assignmentId);
    if (isUuid) {
      const recordRes = await this.assignmentRepo.findById(assignmentId);
      if (recordRes.error || !recordRes.data) {
        throw new Error("Assignment not found");
      }
      title = recordRes.data.title;
      batchName = recordRes.data.batch || "";
    } else {
      // Legacy composite ID lookup
      const decodedId = decodeURIComponent(assignmentId);
      if (decodedId.includes('|')) {
        const parts = decodedId.split('|');
        title = parts[0];
        batchName = parts.slice(1).join('|');
      } else {
        const separatorIdx = decodedId.lastIndexOf('-');
        if (separatorIdx === -1) throw new Error("Invalid assignment ID format.");
        title = decodedId.substring(0, separatorIdx);
        batchName = decodedId.substring(separatorIdx + 1);
      }
    }

    // Verify ownership
    const batchRes = await this.batchRepo.findMany({ title: batchName });
    if (batchRes.error) throw batchRes.error;
    const batchObj = batchRes.data?.[0];
    if (!batchObj || normalizeName(batchObj.instructor_name || "") !== normalizeName(trainerName)) {
      throw new Error("Unauthorized access to this assignment's batch.");
    }

    return { title, batchName };
  }

  /**
   * Fetches details and student submissions for a specific assignment.
   */
  async getAssignmentDetails(assignmentId: string, trainerName: string): Promise<AssignmentDetailsResult> {
    const { title, batchName } = await this.resolveAssignmentParams(assignmentId, trainerName);

    const recordsResult = await this.assignmentRepo.findMany({ title, batch: batchName });
    if (recordsResult.error) throw recordsResult.error;
    const records = recordsResult.data || [];
    
    if (records.length === 0) {
      throw new Error("Assignment not found");
    }

    const details = AssignmentMapper.toAssignmentDetails(title, batchName, records);
    
    // Process submissions in bulk to eliminate N+1 queries
    const studentUsernames = records
      .map(r => r.student_id)
      .filter((id): id is string => typeof id === "string");
    
    const studentsRes = studentUsernames.length > 0 ? await this.studentRepo.findManyByUsernames(studentUsernames) : { data: [], error: null };
    if (studentsRes.error) throw studentsRes.error;
    const studentsList = studentsRes.data || [];
    
    // Map to username for fast in-memory lookup
    const studentsMap = new Map<string, any>();
    studentsList.forEach(s => {
      if (s.username) studentsMap.set(s.username, s);
    });

    const submissions = [];
    for (const record of records) {
      if (!record.student_id) continue;
      const studentData = studentsMap.get(record.student_id);
      
      const studentName = studentData?.name || "Unknown Student";
      const rollNumber = studentData?.username || record.student_id;
      const avatar = studentData?.avatar_url || `https://i.pravatar.cc/150?u=${rollNumber}`;
      
      submissions.push(AssignmentMapper.toSubmissionItem(record, studentName, rollNumber, avatar));
    }

    const submitted = submissions.filter(s => s.status !== 'Pending').length;
    const graded = submissions.filter(s => s.status === 'Graded').length;

    const summary = {
      totalStudents: submissions.length,
      submitted,
      pending: submissions.length - submitted,
      graded,
      submissionRate: submissions.length > 0 ? Math.round((submitted / submissions.length) * 100) : 0
    };

    return {
      details,
      attachments: [], // Handled separately or omit
      submissions,
      summary
    };
  }

  /**
   * Creates an assignment by generating a row for each enrolled student.
   */
  async createAssignmentForBatch(
    batchName: string, 
    courseName: string, 
    title: string, 
    payload: Partial<DBAssignment>
  ): Promise<string> {
    // 1. Verify batch exists
    const batchRes = await this.batchRepo.findMany({ title: batchName });
    if (batchRes.error || !batchRes.data || batchRes.data.length === 0) {
      throw new Error(`Batch ${batchName} not found.`);
    }
    const batchId = batchRes.data[0].id;

    // 2. Fetch all enrolled students
    const studentsRes = await this.batchRepo.listBatchStudents(batchId);
    if (studentsRes.error) throw studentsRes.error;
    const students = studentsRes.data || [];

    if (students.length === 0) {
      throw new Error(`Cannot create assignment: No students enrolled in batch ${batchName}.`);
    }

    // 3. Prepare rows
    const toInsert: any[] = [];
    students.forEach(s => {
      toInsert.push({
        ...payload,
        title,
        batch: batchName,
        course: courseName,
        student_id: s.username, // the student's unique username (ROLL-XXX)
        status: payload.status || 'Pending'
      });
    });

    // 4. Bulk insert safely
    const insertRes = await this.assignmentRepo.insertMany(toInsert);
    if (insertRes.error) throw insertRes.error;

    const insertedRecords = insertRes.data || [];
    if (insertedRecords.length === 0) {
      throw new Error("Failed to insert assignment records.");
    }
    return insertedRecords[0].id;
  }

  /**
   * Grades a specific student's submission.
   */
  async gradeSubmission(
    title: string, 
    batchName: string, 
    studentId: string, 
    obtainedMarks: number, 
    feedback?: string
  ): Promise<void> {
    // 1. Find the specific record
    const recordsRes = await this.assignmentRepo.findMany({ title, batch: batchName, studentId });
    if (recordsRes.error) throw recordsRes.error;
    const records = recordsRes.data || [];
    
    if (records.length === 0) {
      throw new Error(`Assignment record not found for student ${studentId}.`);
    }
    
    const recordToUpdate = records[0];

    // 2. Update it
    const updateRes = await this.assignmentRepo.update(recordToUpdate.id, {
      obtained_marks: obtainedMarks,
      feedback: feedback || null,
      status: 'Graded'
    });
    
    if (updateRes.error) throw updateRes.error;
  }

  /**
   * Safely deletes an assignment by deleting all matching student rows.
   */
  async deleteAssignment(title: string, batchName: string): Promise<void> {
    if (!title || !batchName) {
      throw new Error("Missing required parameters for bulk deletion.");
    }
    const res = await this.assignmentRepo.deleteMany({ title, batch: batchName });
    if (res.error) throw res.error;
  }

  /**
   * Updates assignment metadata across all student rows.
   */
  async updateAssignmentInfo(
    title: string, 
    batchName: string, 
    updates: Partial<DBAssignment>
  ): Promise<void> {
    if (!title || !batchName) {
      throw new Error("Missing required parameters for bulk update.");
    }
    const res = await this.assignmentRepo.updateMany({ title, batch: batchName }, updates);
    if (res.error) throw res.error;
  }
}
