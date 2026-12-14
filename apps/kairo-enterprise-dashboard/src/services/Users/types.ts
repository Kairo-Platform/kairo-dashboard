export interface UsersQuery {
  page?: number;
  limit?: number;
  search?: string;
  referralCode?: string;
  channel?: string;
  startDate?: string;
  endDate?: string;
  timezone?: string;
}
