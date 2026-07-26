export type ProductionStatus = "Not Started" | "In Progress" | "Completed";
export type ProductionPriority = "High" | "Medium" | "Low";
export type ProductionPeriod = "Today" | "Tomorrow" | "Upcoming";

export type ProductionChecklistItem = {
  id: string;
  label: string;
  completed: boolean;
};

export type ProductionTask = {
  id: string;
  dishName: string;
  emoji: string;
  tone: string;
  totalQuantity: string;
  relatedEvents: string[];
  estimatedPrepTime: string;
  priority: ProductionPriority;
  status: ProductionStatus;
  period: ProductionPeriod;
  recipeId: string;
  preparationNotes: string;
  checklist: ProductionChecklistItem[];
};

export type TimelineEntry = {
  id: string;
  time: string;
  title: string;
  description: string;
  taskId: string;
  status: ProductionStatus;
};
