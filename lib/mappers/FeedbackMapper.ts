import type { DBFeedback } from "../types/database.types";
import type { UIFeedback } from "../types/ui.types";

export class FeedbackMapper {
  static toUIFeedback(db: DBFeedback): UIFeedback {
    return {
      id: db.id,
      studentId: db.student_id,
      title: db.title,
      description: db.description,
      category: db.category,
      status: db.status,
      createdAt: db.created_at
    };
  }

  static toDBFeedback(ui: Partial<UIFeedback>): Partial<DBFeedback> {
    const db: Partial<DBFeedback> = {};
    if (ui.id !== undefined) db.id = ui.id;
    if (ui.studentId !== undefined) db.student_id = ui.studentId;
    if (ui.title !== undefined) db.title = ui.title;
    if (ui.description !== undefined) db.description = ui.description;
    if (ui.category !== undefined) db.category = ui.category;
    if (ui.status !== undefined) db.status = ui.status;
    if (ui.createdAt !== undefined) db.created_at = ui.createdAt;
    return db;
  }
}
