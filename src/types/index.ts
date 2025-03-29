
export enum RecurrenceType {
  NONE = "None",
  DAILY = "Daily",
  WEEKLY = "Weekly",
  MONTHLY = "Monthly",
  YEARLY = "Yearly"
}

export interface TaskMessage {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
  recurrence?: RecurrenceType;
  completed?: boolean;
  dueDate?: Date;
  notes?: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  recurrence?: RecurrenceType;
  notes?: string;
}
