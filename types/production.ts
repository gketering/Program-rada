export type ProductionStatus = "Planirano" | "U pripremi" | "Završeno";

export type ProductionEventOption = {
  id: string;
  code: string;
  name: string;
  clientName: string;
  date: string;
  menuCount: number;
};

export type ProductionPlanListItem = {
  id: string;
  number: string;
  eventId: string;
  eventName: string;
  eventDate: string;
  clientName: string;
  status: ProductionStatus;
  recipeCount: number;
  createdAt: string;
};

export type ProductionPlanLineSource = {
  id: string;
  menuId: string | null;
  menuCode: string;
  menuName: string;
  menuType: string;
  guestCount: number;
  requiredQuantity: number;
};

export type ProductionPlanLine = {
  id: string;
  recipeId: string;
  recipeCode: string;
  recipeName: string;
  requiredQuantity: number;
  unit: string;
  foodCost: number;
  sources: ProductionPlanLineSource[];
};

export type ProductionPlan = {
  id: string;
  number: string;
  eventId: string;
  eventName: string;
  eventDate: string;
  clientName: string;
  status: ProductionStatus;
  createdAt: string;
  updatedAt: string;
  lines: ProductionPlanLine[];
  recipeCount: number;
  totalFoodCost: number;
};

export type TimelineEntry = {
  id: string;
  time: string;
  title: string;
  description: string;
  taskId: string;
  status: ProductionStatus;
};
