export type DashboardCuisine = string;

export type DashboardDay = {
  day: string;
  meals: number;
  volume: number;
};

export type AdminDashboard = {
  from: string;
  to: string;
  meals: number;
  volume: number;
  commission: number;
  cuisines: { cuisine: DashboardCuisine; count: number }[];
  days: DashboardDay[];
  groupedByMonth: boolean;
};
