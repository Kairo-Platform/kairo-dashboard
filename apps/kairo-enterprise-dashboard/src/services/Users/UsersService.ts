import { bffRequest, xApiBff } from "@/lib/bff/client";
import type { DashboardUsersPage } from "@/services/Analytics/types";

import type { UsersQuery } from "./types";

export const users = {
  me: () => bffRequest("/api/user", "me", { method: "GET" }),
  getUsers: (orgId: string, query: UsersQuery) =>
    xApiBff.request<DashboardUsersPage>(
      `v1/orgs/${encodeURIComponent(orgId)}/users`,
      {
        query: Object.fromEntries(
          Object.entries(query).filter(
            ([, value]) => value !== undefined && value !== "",
          ),
        ),
      },
    ),
};
