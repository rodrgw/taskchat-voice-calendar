
export enum RecurrenceType {
  NONE = "Nenhuma",
  DAILY = "Diária",
  WEEKLY = "Semanal",
  MONTHLY = "Mensal",
  YEARLY = "Anual",
  CUSTOM = "Personalizada"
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
  attachment?: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  recurrence?: RecurrenceType;
  notes?: string;
}

export interface Alarm {
  id: string;
  time: Date;
  label: string;
  triggered: boolean;
  createdAt: Date;
  recurrence?: RecurrenceType;
  excludeDates?: Date[];
  lastTriggered?: Date;
}

