export interface UsersQuery {
  page?: number;
  limit?: number;
  search?: string;
  referralCode?: string;
  walletNumber?: string;
  channel?: string;
  startDate?: string;
  endDate?: string;
  timezone?: string;
}
