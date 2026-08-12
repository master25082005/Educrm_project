import type { SupabaseClient } from "@supabase/supabase-js";

// Import Repositories
import { UserRepository } from "../repositories/UserRepository";
import { StudentRepository } from "../repositories/StudentRepository";
import { BatchRepository } from "../repositories/BatchRepository";
import { ClassRepository } from "../repositories/ClassRepository";
import { AttendanceRepository } from "../repositories/AttendanceRepository";
import { AssignmentRepository } from "../repositories/AssignmentRepository";
import { MaterialRepository } from "../repositories/MaterialRepository";
import { AnnouncementRepository } from "../repositories/AnnouncementRepository";
import { FeedbackRepository } from "../repositories/FeedbackRepository";
import { PerformanceRepository } from "../repositories/PerformanceRepository";
import { ConversationRepository } from "../repositories/ConversationRepository";
import { MessageRepository } from "../repositories/MessageRepository";
import { PresenceRepository } from "../repositories/PresenceRepository";

// Import Services
import { StudentService } from "../services/StudentService";
import { BatchService } from "../services/BatchService";
import { ClassService } from "../services/ClassService";
import { AttendanceService } from "../services/AttendanceService";
import { AssignmentService } from "../services/AssignmentService";
import { MaterialService } from "../services/MaterialService";
import { AnnouncementService } from "../services/AnnouncementService";
import { FeedbackService } from "../services/FeedbackService";
import { PerformanceService } from "../services/PerformanceService";
import { MessageService } from "../services/MessageService";
import { StorageService } from "../storage/StorageService";
import { DashboardService } from "../services/DashboardService";

export interface TrainerContainer {
  userRepo: UserRepository;
  studentRepo: StudentRepository;
  batchRepo: BatchRepository;
  classRepo: ClassRepository;
  attendanceRepo: AttendanceRepository;
  assignmentRepo: AssignmentRepository;
  materialRepo: MaterialRepository;
  announcementRepo: AnnouncementRepository;
  feedbackRepo: FeedbackRepository;
  performanceRepo: PerformanceRepository;
  conversationRepo: ConversationRepository;
  messageRepo: MessageRepository;
  presenceRepo: PresenceRepository;
  
  storageService: StorageService;
  studentService: StudentService;
  batchService: BatchService;
  classService: ClassService;
  attendanceService: AttendanceService;
  assignmentService: AssignmentService;
  materialService: MaterialService;
  announcementService: AnnouncementService;
  feedbackService: FeedbackService;
  performanceService: PerformanceService;
  messageService: MessageService;
  dashboardService: DashboardService;
}

/**
 * Creates and wires up all repositories and services for the Trainer portal.
 */
export function createTrainerContainer(supabase: SupabaseClient): TrainerContainer {
  // 1. Instantiate Repositories
  const userRepo = new UserRepository(supabase);
  const studentRepo = new StudentRepository(supabase);
  const batchRepo = new BatchRepository(supabase);
  const classRepo = new ClassRepository(supabase);
  const attendanceRepo = new AttendanceRepository(supabase);
  const assignmentRepo = new AssignmentRepository(supabase);
  const materialRepo = new MaterialRepository(supabase);
  const announcementRepo = new AnnouncementRepository(supabase);
  const feedbackRepo = new FeedbackRepository(supabase);
  const performanceRepo = new PerformanceRepository(supabase);
  const conversationRepo = new ConversationRepository(supabase);
  const messageRepo = new MessageRepository(supabase);
  const presenceRepo = new PresenceRepository(supabase);

  // 2. Instantiate Storage
  const storageService = new StorageService(supabase);

  // 3. Instantiate Services (Constructor Injection)
  const studentService = new StudentService(studentRepo);
  const batchService = new BatchService(batchRepo, studentRepo);
  const classService = new ClassService(classRepo, studentRepo);
  const attendanceService = new AttendanceService(attendanceRepo, studentRepo, batchRepo);
  const assignmentService = new AssignmentService(assignmentRepo, studentRepo, batchRepo);
  const materialService = new MaterialService(materialRepo, storageService);
  const announcementService = new AnnouncementService(announcementRepo);
  const feedbackService = new FeedbackService(feedbackRepo, batchRepo, studentRepo);
  const performanceService = new PerformanceService(performanceRepo);
  const messageService = new MessageService(conversationRepo, messageRepo, presenceRepo, userRepo);
  const dashboardService = new DashboardService(
    batchService,
    attendanceService,
    assignmentService,
    announcementService,
    feedbackService,
    performanceService,
    studentRepo,
    batchRepo,
    classService
  );

  return {
    userRepo,
    studentRepo,
    batchRepo,
    classRepo,
    attendanceRepo,
    assignmentRepo,
    materialRepo,
    announcementRepo,
    feedbackRepo,
    performanceRepo,
    conversationRepo,
    messageRepo,
    presenceRepo,
    
    storageService,
    studentService,
    batchService,
    classService,
    attendanceService,
    assignmentService,
    materialService,
    announcementService,
    feedbackService,
    performanceService,
    messageService,
    dashboardService,
  };
}
