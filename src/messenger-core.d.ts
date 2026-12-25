// @regimenthq/messenger-core ships as JS (no types). Loose declarations so the
// TypeScript build resolves it. Tighten these as the integration stabilises.
declare module "@regimenthq/messenger-core" {
  import { ComponentType, ReactNode } from "react";

  export const ChatProvider: ComponentType<{ currentUser: unknown; children: ReactNode }>;

  // Status dots (online / away / offline). usePresence watches the user while mounted and
  // is undefined until the server has said; PresenceDot sits at its parent's bottom right.
  export type PresenceState = "online" | "away" | "offline";
  export function usePresence(userId: number | null | undefined): PresenceState | undefined;
  export const PresenceDot: ComponentType<{ state?: PresenceState }>;
  export const PRESENCE_COLORS: Record<PresenceState, string>;
  // The help center: `helpPath` (relative) once the platform's /help is live, else `fallbackUrl`.
  export function resourceUrl(fallbackUrl: string, helpPath?: string): string;
  export const ChatsList: ComponentType<{
    chats: any[];
    onChatSelected: (chat: any) => void;
    selectedChatId: number | null;
    // Optional pinned row above the list (the task assistant tab). Null hides it.
    topItem?: { title?: string; subtitle?: string } | null;
    topItemSelected?: boolean;
    onTopItemSelected?: () => void;
  }>;
  export const Conversation: ComponentType<{
    chat: any;
    onMessageReceived?: (message: any) => void;
    allowReopen?: boolean;
    hideZoomMeetingButton?: boolean;
    // Scrolls to this message and flashes it once the timeline has loaded,
    // fetching older pages if it isn't on the first one.
    focusMessageId?: number | null;
    // Suppress the Conversation's own header title (the shell shows it elsewhere).
    hideTitle?: boolean;
    // "mobile": the mobile chat room, with its own dark header (back, title, search and a
    // ⋮ action sheet), Messages / Pinned / Files tabs and the one-row composer. The header
    // takes the top safe-area inset itself.
    variant?: "default" | "mobile";
    onBack?: () => void;
    title?: string;
  }>;

  export type AssistantTask = {
    id: number;
    signal: string;
    description: string;
    detected_at: string;
    due_at: string | null;
    chat_id: number;
    source_message_id: number;
    group: { key: string; label: string; kind: string };
  };

  export type AssistantTasksData = {
    enabled: boolean;
    tasks: AssistantTask[];
    open_count: number;
    signals: { key: string; summary: string }[];
    limits: string[];
    copy: {
      tab_title: string;
      explainer_title: string;
      empty_title: string;
      empty_body: string;
    };
  };

  // All wording arrives in `data` from the server — never hardcode it in a shell,
  // since the signal list reflects what is actually running for that user.
  export const AssistantTasksPanel: ComponentType<{
    data: AssistantTasksData;
    onOpenSource: (chatId: number, messageId: number) => void;
    onTasksChanged: (remaining: AssistantTask[]) => void;
  }>;

  export function useAssistantTasks(): {
    enabled: boolean;
    data: AssistantTasksData | null;
    tasks: AssistantTask[];
    openCount: number;
    topItem: { title?: string; subtitle?: string } | null;
    reload: () => Promise<void>;
    onTasksChanged: (remaining: AssistantTask[]) => void;
  };

  export function configureChatApi(opts: {
    baseURL?: string;
    token?: string;
    client?: string;
    platform?: string;
    getAppVersion?: () => string;
    onUnauthorized?: () => void;
  }): void;
  export function configureMessenger(config: Record<string, unknown>): void;
  export function subscribeToUserChannel(
    consumer: unknown,
    handlers?: { onMention?: (m: any) => void; onCvExtraction?: (c: any) => void },
  ): () => void;
  export function fetchChats(page?: number, search?: Record<string, unknown>): Promise<any>;
  export const TeamDialog: ComponentType<{
    open: boolean;
    onClose: () => void;
    team?: any;
    onSaved?: (chat: any) => void;
  }>;
  export function triggerUnreadChatsLoadedEvent(count: number): void;

  // Grouped chat list (announcements / org threads / teams / support) + Contact
  // support button. Self-contained: fetches /chats/grouped and refetches on events.
  export const GroupedChatsList: ComponentType<{
    currentUser: unknown;
    selectedChatId: number | null;
    onChatSelected: (chat: any) => void;
    refreshSignal?: number;
    // The host's own quick-access tiles, after the pinned channels' (the AI Summary).
    tiles?: { key: string; title: string; subtitle: string; onClick: () => void }[];
  }>;

  // The Alerts inbox. Navigation is delegated to the host.
  export const NotificationsList: ComponentType<{
    currentUserId?: number;
    onOpenChat?: (chatId: number, messageId?: number) => void;
    onOpenUrl?: (path: string) => void;
    onUnreadChange?: (count: number) => void;
    onOpenAttachment?: (url: string) => void;
    hideHeader?: boolean;
    // "mobile": the phone's list (no header of its own); bump markAllReadSignal to mark all read.
    variant?: "mobile";
    markAllReadSignal?: number;
  }>;

  // Tabbed search results (Conversations + Messages). Host owns the input.
  export const SearchResultsPanel: ComponentType<{
    query: string;
    currentUser: unknown;
    onOpenChat?: (chatId: number, messageId?: number) => void;
  }>;

  // A pro's Work Diary: their active positions, then the chosen one's timesheet and
  // manual time requests. Web pages (ID verification) open through onOpenUrl.
  export const WorkDiaryScreen: ComponentType<{
    onOpenUrl?: (path: string) => void;
    displayCurrency?: string;
  }>;
  export function fetchDiaryPositions(): Promise<any[]>;

  // A pro's productivity reports: their daily reports across every practice, then one
  // report — read, or edited while it is this week's (GET /api/productivity_logs, …).
  // Attachments open through onOpenFile (an absolute URL).
  export const ProductivityReportsScreen: ComponentType<{
    currentUserId?: number;
    currency?: string;
    onOpenFile?: (url: string) => void;
    // Show this report (one picked on Home); a new object opens it again.
    openReport?: { organizationSlug: string; id: number };
  }>;

  // A pro's Payments page: the Stripe payout account and the payment history
  // (GET /api/payments). Stripe pages and invoices open through onOpenUrl; the screen
  // reloads when the window regains focus (the pro coming back from Stripe).
  export const PaymentsScreen: ComponentType<{
    displayCurrency?: string;
    onOpenUrl: (url: string) => void;
    // Any value; a change reloads the page (e.g. when an in-app browser closes).
    refreshSignal?: unknown;
  }>;

  // "All Files" across the user's conversations. Downloads delegated to the host.
  export const FilesList: ComponentType<{
    onOpenUrl?: (url: string) => void;
    hideHeader?: boolean;
    // "mobile": the phone's layout. Download calls onSaveFile, which saves the file and
    // resolves to where it went ("Files"); without it, Download opens onOpenUrl.
    variant?: "mobile";
    // onProgress gets the share saved so far (0–1), for the page's progress indicators.
    onSaveFile?: (
      file: { id: number; name: string; download_url?: string; url?: string; size?: number },
      options?: { onProgress?: (fraction: number) => void },
    ) => Promise<string>;
  }>;

  // A pro's Home: the onboarding checklist and their offices (GET /api/dashboard).
  // Links to web pages are resolved to signed-in handoff URLs before openExternal.
  export const ContractorDashboardScreen: ComponentType<{
    openExternal: (url: string) => void;
    // The checklist's profile links (/p/:id) open the in-app profile instead.
    onOpenProfile?: () => void;
    // Report links (/organizations/:slug/productivity_logs[/:id]) open the in-app
    // reports instead: null for the list, the report otherwise.
    onOpenReports?: (report: { organizationSlug: string; id: number } | null) => void;
    // Compliance center links (/compliance_center) open the in-app one instead.
    onOpenComplianceCenter?: () => void;
    // Practice playbook links (/organizations/:slug/office[/:id]) open the in-app one instead.
    onOpenPlaybook?: (target: { slug: string; officeId: number | null }) => void;
  }>;

  // A web path → a one-time signed-in handoff URL (POST /api/web_sessions); absolute
  // and mailto: links come back as is. Expires in a minute: open it straight away.
  export function resolveWebLink(href: string): Promise<string>;

  // Signing up as an office (ENABLE_APP_SIGNUP), before anyone is signed in: the form, then
  // the emailed code. Point the chat API at /api without a token first.
  export const SignupScreen: ComponentType<{
    deviceName?: string;
    onAuthenticated: (session: { token: string; user: any }) => void;
    onOpenUrl: (url: string) => void;
    onSignIn: () => void;
  }>;

  // Rejects (404) while signing up in the app is switched off.
  export const fetchSignupOptions: () => Promise<unknown>;

  // Holds an office user whose practice isn't set up on plan / payment / authorization;
  // renders the app for everyone else.
  export const OnboardingGate: ComponentType<{
    user: unknown;
    cardPayment?: boolean;
    onOpenUrl: (url: string) => void;
    onOpenWebPath: (path: string) => void;
    onLogout: () => void;
    onPaid?: () => void;
    onCompleted?: (organization: { slug: string }) => void;
    onHeldChange?: (held: boolean) => void;
    refreshSignal?: unknown;
    // Subscribes the user's cable while a professional is held; returns the unsubscribe.
    connectRealtime?: () => () => void;
    sx?: object;
    children: ReactNode;
  }>;

  // An office user's Home: their current organization's dashboard (ENABLE_APP_DASHBOARD).
  export const OrganizationHomeScreen: ComponentType<{
    organization: { slug: string; name: string };
    onOpenUrl: (url: string) => void;
    onOpenWebPath: (path: string) => void;
    onOpenReports?: () => void;
  }>;

  // The pro's own profile, editable in place (GET /api/profile/edit). Mount it in a
  // scrolling panel; web-only links go through the sign-in handoff to openExternal.
  export const OwnProfileScreen: ComponentType<{
    openExternal: (url: string) => void;
    // Compliance center links (/compliance_center) open the in-app one instead.
    onOpenComplianceCenter?: () => void;
  }>;

  // A pro's Compliance Center: identity verification, background check, HIPAA and
  // PIPEDA/PHIPA certificates and legal agreements (GET /api/compliance_center).
  // Stripe Checkout, the verification provider and certificates open through
  // onOpenUrl; the screen reloads when the window regains focus (the pro coming back).
  export const ComplianceCenterScreen: ComponentType<{
    onOpenUrl: (url: string) => void;
    // A web path to open signed in (an agreement to save or print).
    onOpenWebPath?: (path: string) => void;
    // Any value; a change reloads the page (e.g. when an in-app browser closes).
    refreshSignal?: unknown;
  }>;

  // An organization's Billing & Payments (GET /api/organizations/:slug/billing, for
  // members with view_billing). The Stripe Billing Portal opens through onOpenUrl;
  // receipts and timesheets through onOpenWebPath. Reloads when the window regains focus.
  // An organization's Team Members (GET /api/organizations/:slug/team, for members who
  // may manage the team): list, invite, edit, access level, remove, a professional's
  // schedule and report metrics. Loads its own data.
  // variant "mobile" is the phone's layout; bumping inviteSignal opens its invite page.
  export const OrganizationTeamScreen: ComponentType<{
    slug: string;
    variant?: "default" | "mobile";
    inviteSignal?: number;
  }>;

  // The organization's Contracts (ENABLE_APP_ORG_CONTRACTS): search, status filter, rate,
  // weekly limit, toolkit, BAA, bonus, closing and rehiring. Loads its own data; web pages
  // (an office's playbook, a job) open through onOpenWebPath.
  export const OrganizationContractsScreen: ComponentType<{
    slug: string;
    onOpenWebPath?: (path: string) => void;
    variant?: "default" | "mobile";
  }>;

  export const OrganizationBillingScreen: ComponentType<{
    slug: string;
    onOpenUrl: (url: string) => void;
    onOpenWebPath: (path: string) => void;
    // A pending row's timer icon: the app's own Timesheets on that week and professional.
    onOpenTimesheets?: (target: { slug: string; startDate: string; userId: number | string }) => void;
    // Any value; a change reloads the page (e.g. when an in-app browser closes).
    refreshSignal?: unknown;
    // "mobile": the phone's layout (cards, sheets, an in-app receipt).
    variant?: "default" | "mobile";
    // Mobile: any change opens "How billing & payments work".
    howItWorksSignal?: number;
    // Saves a receipt's PDF to the phone, resolving to where it went; without it Download
    // PDF opens the web's PDF.
    onSaveFile?: (file: { name: string; blob: Blob }) => Promise<string>;
  }>;

  // Admin → Ops Assistant (ENABLE_APP_OPS_ASSISTANT): an admin's question-and-answer thread.
  // Loads its own data and fills its parent's height.
  export const OpsAssistantContent: ComponentType<Record<string, never>>;

  // Admin → Dashboard (ENABLE_APP_ADMIN_DASHBOARD): loads its own data. onExport is the
  // web's XLS download; the apps pass none, which hides the buttons.
  export const AdminDashboardContent: ComponentType<{ onExport?: (args: { metrics: unknown; metricConfig: unknown }) => void }>;

  // Admin → Time Tracking (ENABLE_APP_ADMIN_TIME_TRACKING): loads its own data. onOpenWebPath
  // opens the admin user/organization and office pages, which stay on the web.
  export const TimeTrackingDashboardContent: ComponentType<{
    onOpenWebPath?: (path: string) => void;
    showTitle?: boolean;
  }>;

  // Admin → Payment Dashboard (ENABLE_APP_ADMIN_PAYMENT_DASHBOARD): loads its own data.
  // onOpenWebPath opens the admin user/organization pages, receipts and the positions CSV,
  // which stay on the web.
  export const PaymentDashboardContent: ComponentType<{
    onOpenWebPath?: (path: string) => void;
    showTitle?: boolean;
  }>;

  // Admin → All Payments (ENABLE_APP_ADMIN_ALL_PAYMENTS): loads its own data. onOpenWebPath
  // opens the admin user/organization pages and receipts, which stay on the web.
  export const AllPaymentsContent: ComponentType<{
    onOpenWebPath?: (path: string) => void;
    showTitle?: boolean;
  }>;

  // Admin → Positions (ENABLE_APP_ADMIN_POSITIONS): loads its own data. onOpenWebPath opens the
  // admin pages, Letters of Engagement and the CSV (which stay on the web); onOpenUrl a note's
  // attachment; onOpenChat the support chat with a professional, in the app's own Messages.
  export const AdminPositionsContent: ComponentType<{
    onOpenWebPath?: (path: string) => void;
    onOpenUrl?: (url: string) => void;
    onOpenChat?: (chatId: number) => void;
    showTitle?: boolean;
  }>;

  // Admin → Manual Time Requests (ENABLE_APP_ADMIN_MANUAL_TIME_REQUESTS): loads its own data.
  // onOpenWebPath opens the admin user/organization pages (which stay on the web); onOpenUrl a
  // request's attachment.
  export const AdminManualTimeRequestsContent: ComponentType<{
    onOpenWebPath?: (path: string) => void;
    onOpenUrl?: (url: string) => void;
    showTitle?: boolean;
  }>;

  // Admin → Confirmation Requests (ENABLE_APP_ADMIN_CONFIRMATION_REQUESTS): loads its own data.
  // onOpenWebPath opens a practice's job management (which stays on the web).
  export const ConfirmationRequestsContent: ComponentType<{
    onOpenWebPath?: (path: string) => void;
    showTitle?: boolean;
  }>;

  // Admin → Organizations (ENABLE_APP_ADMIN_ORGANIZATIONS): the list and one organization's page,
  // each loading its own data. onOpenOrganization shows an organization's page in place;
  // onOpenChat opens the support chat with its owner in Chats; onOpenWebPath opens admin user pages
  // and receipts (which stay on the web); onOpenUrl Stripe and attachments.
  export const AdminOrganizationsContent: ComponentType<{
    onOpenOrganization?: (id: number) => void;
    onOpenChat?: (chatId: number) => void;
    onOpenWebPath?: (path: string) => void;
    onOpenUrl?: (url: string) => void;
    showTitle?: boolean;
  }>;
  export const AdminOrganizationContent: ComponentType<{
    organizationId: number;
    onBack?: () => void;
    onOpenWebPath?: (path: string) => void;
    onOpenUrl?: (url: string) => void;
    showTitle?: boolean;
  }>;

  // Admin → Professionals (ENABLE_APP_ADMIN_PROFESSIONALS): every professional, searchable and
  // filtered; loads its own data. onOpenChat opens the support chat with a professional in the
  // app's own Chats; onOpenWebPath opens their public profile, profile editor and admin user page;
  // onOpenUrl a note's attachment.
  export const AdminProfessionalsContent: ComponentType<{
    onOpenChat?: (chatId: number) => void;
    onOpenWebPath?: (path: string) => void;
    onOpenUrl?: (url: string) => void;
    showTitle?: boolean;
  }>;

  // One professional for an admin (ENABLE_APP_ADMIN_PROFESSIONALS or ENABLE_APP_ADMIN_USERS); userId
  // is the user's. The editor of their profile (saves to theirs), and the profile as practices see
  // it (onOpenWebPath opens the editor and the admin user page). Both load their own data.
  export const AdminProfessionalEditContent: ComponentType<{
    userId: number;
    onBack?: () => void;
    showTitle?: boolean;
  }>;
  export const AdminProfessionalProfileContent: ComponentType<{
    userId: number;
    onBack: () => void;
    onOpenWebPath: (path: string) => void;
  }>;

  // Admin → Users (ENABLE_APP_ADMIN_USERS): every account, and one user's page. Both load their own
  // data. onOpenChat opens the support chat in Chats; onOpenWebPath the pages they link to (a user's
  // page, their profile and editor, an organization).
  export const AdminUsersContent: ComponentType<{
    onOpenChat?: (chatId: number) => void;
    onOpenWebPath?: (path: string) => void;
    showTitle?: boolean;
  }>;
  export const AdminUserContent: ComponentType<{
    userId: number;
    initialOrganization?: string | number | null;
    onBack?: () => void;
    onOpenWebPath?: (path: string) => void;
    onOpenUrl?: (url: string) => void;
    showTitle?: boolean;
  }>;

  // The admin pages the app shows itself, by the web path the others link to, and whether
  // /api/config has each on.
  export type AdminAppPage = {
    page: "user" | "professionalEdit" | "professionalProfile" | "organization";
    id: number;
    organizationId?: number;
  };
  export const adminAppPage: (path: string) => AdminAppPage | null;
  export const adminAppPageEnabled: (target: AdminAppPage | null, config: Record<string, unknown> | null) => boolean;

  // The organization's Productivity Reports (ENABLE_APP_ORG_REPORTS): every professional's
  // daily reports, then one to read. Key it by the slug. Attachments open through onOpenFile.
  export const OrganizationReportsScreen: ComponentType<{
    slug: string;
    currency?: string;
    currentUserId?: number;
    isAdmin?: boolean;
    onOpenFile: (url: string) => void;
    variant?: "default" | "mobile";
  }>;

  // The organization's Timesheets (ENABLE_APP_ORG_TIMESHEETS): the week per professional,
  // their sessions, Give Bonus and the manual time requests. Loads its own data.
  export const OrganizationTimesheetsScreen: ComponentType<{
    slug: string;
    startDate?: string | null;
    userId?: number | string | null;
    onOpenUrl?: (url: string) => void;
    variant?: "default" | "mobile";
  }>;

  // "Refer a practice" (ENABLE_PRACTICE_REFERRALS): the header button (nothing while it's off), and the
  // form, which its one mounted host shows on openReferPractice().
  export const ReferPracticeButton: ComponentType<{
    tone?: "light" | "dark"; compact?: boolean | "xs"; height?: number;
  }>;
  export const ReferPracticeDialogHost: ComponentType<{
    currentUser: object | null; onBackToMessages?: () => void;
  }>;
  export function openReferPractice(): void;
  export function usePracticeReferralsEnabled(): boolean;

  // Practice Locations and each office's Practice Playbook (ENABLE_APP_PRACTICE_PLAYBOOK).
  // Loads its own data; `initialOfficeId` opens that office's playbook first.
  export const PracticePlaybookScreen: ComponentType<{
    slug: string;
    initialOfficeId?: number | null;
    onOpenUrl: (url: string) => void;
    variant?: "default" | "mobile";
    // Bumping it adds a location (the top bar's "+"), when the viewer may.
    addSignal?: number;
  }>;

  // The web's Practice Locations / Playbook path → its organization and office (null otherwise).
  export function playbookPath(path: string): { slug: string; officeId: number | null } | null;
}

declare module "@rails/actioncable" {
  export function createConsumer(url: string): {
    disconnect: () => void;
    subscriptions: any;
  };
}
