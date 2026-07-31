export interface FeedbackReply {
  id: string;
  message: string;
  repliedBy: string;
  date: string;
}

export interface FeedbackItem {
  id: string;
  name: string;
  email: string;
  batch: string;
  course: string;
  feedback: string;
  rating: number;
  type: 'Positive' | 'Suggestion' | 'Issue';
  date: string;
  time: string;
  avatar: string;
  replies: FeedbackReply[];
}

export interface FeedbackPageData {
  feedback: FeedbackItem[];
  breakdown: { name: string; value: number; color: string }[];
  averageRating: number;
  totalCount: number;
}
