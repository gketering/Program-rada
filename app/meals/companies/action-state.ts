export type MealCompanyActionState = {
  ok: boolean;
  message?: string;
  fieldErrors?: Record<string, string[]>;
};

export const initialMealCompanyActionState: MealCompanyActionState = {
  ok: false,
};
