export const adminKeys = {
  all: ["admin"] as const,

  /*
   * =====================================================
   * PUMPS
   * =====================================================
   */

  pumps: () => [...adminKeys.all, "pumps"] as const,

  pump: (id: string) => [...adminKeys.pumps(), id] as const,

  /*
   * =====================================================
   * VERIFICATION
   * =====================================================
   */

  verification: () => [...adminKeys.all, "verification"] as const,

  verificationList: () => [...adminKeys.verification(), "list"] as const,

  /*
   * =====================================================
   * USERS
   * =====================================================
   */

  users: () => [...adminKeys.all, "users"] as const,

  usersList: () => [...adminKeys.users(), "list"] as const,

  user: (id: string) => [...adminKeys.users(), id] as const,

  /*
   * =====================================================
   * REPORTS
   * =====================================================
   */

  reports: () => [...adminKeys.all, "reports"] as const,

  reportsList: () => [...adminKeys.reports(), "list"] as const,

  report: (id: string) => [...adminKeys.reports(), id] as const,
};
