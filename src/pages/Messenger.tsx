import { ReactNode, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router";
import {
  Box, CircularProgress, IconButton, InputBase, Typography,
} from "@mui/material";
import CloseRoundedIcon from "@mui/icons-material/Close";
import GroupAddIcon from "@mui/icons-material/GroupAdd";
import DoneAllRoundedIcon from "@mui/icons-material/DoneAllRounded";
import {
  AssistantTasksPanel, ChatProvider, Conversation, TeamDialog, fetchChats,
  triggerUnreadChatsLoadedEvent, useAssistantTasks,
  GroupedChatsList, NotificationsList, SearchResultsPanel, FilesList, ContractorDashboardScreen,
  OwnProfileScreen, WorkDiaryScreen, fetchDiaryPositions, ProductivityReportsScreen, PaymentsScreen,
  ComplianceCenterScreen, ReferPracticeButton, ReferPracticeDialogHost, playbookPath, type AdminAppPage,
} from "@regimenthq/messenger-core";
import { startMessenger, stopMessenger, ensureMessengerClient } from "../messenger/bootstrap.ts";
import { getTokenStore, authGet } from "@regimenthq/shell-auth";
import { Browser } from "@capacitor/browser";
import TopBar, { AlertsButton, TopBarAction, useLightStatusBar } from "../components/TopBar.tsx";
import AccountButton from "../components/AccountButton.tsx";
import PullToRefresh from "../components/PullToRefresh.tsx";
import BottomNav, { BarTab, MessengerTab, barTabFor } from "../components/BottomNav.tsx";
import CardHub from "../components/CardHub.tsx";
import searchIcon from "../assets/chats/search.svg";
import helpIcon from "../assets/topbar/help.svg";
import { adminCards, workCards } from "../components/hubCards.ts";
import { registerPush } from "../services/push.ts";
import { openWebPage } from "../services/webPages.ts";
import { organizationAllows, useCurrentOrganization } from "../services/currentOrganization.ts";
import OrganizationHome from "../components/OrganizationHome.tsx";
import OrganizationBilling from "../components/OrganizationBilling.tsx";
import OrganizationTeam from "../components/OrganizationTeam.tsx";
import OrganizationContracts from "../components/OrganizationContracts.tsx";
import OrganizationTimesheets from "../components/OrganizationTimesheets.tsx";
import PracticePlaybook from "../components/PracticePlaybook.tsx";
import OrganizationReports from "../components/OrganizationReports.tsx";
import OpsAssistant from "../components/OpsAssistant.tsx";
import AdminDashboard from "../components/AdminDashboard.tsx";
import AdminTimeTracking from "../components/AdminTimeTracking.tsx";
import AdminPaymentDashboard from "../components/AdminPaymentDashboard.tsx";
import AdminAllPayments from "../components/AdminAllPayments.tsx";
import AdminPositions from "../components/AdminPositions.tsx";
import AdminManualTimeRequests from "../components/AdminManualTimeRequests.tsx";
import AdminConfirmationRequests from "../components/AdminConfirmationRequests.tsx";
import AdminOrganizations from "../components/AdminOrganizations.tsx";
import AdminProfessionals from "../components/AdminProfessionals.tsx";
import AdminUsers from "../components/AdminUsers.tsx";
import AdminPageStack, { ADMIN_PAGE_TITLES, openAdminWebPath } from "../components/AdminPageStack.tsx";
import { canSaveFiles, saveBlob, saveFile } from "../services/saveFile.ts";

// Single-pane mobile messenger. A bottom nav switches between Home, Chats (grouped list +
// search), Work (a card per tool: an office user's Timesheets, Contracts, Team, Reports, a
// pro's Work Diary, Reports, Compliance Center; Files for everyone), Billing (an office
// user's) or Payments (a pro's), and Admin (a Swiss Monkey admin's pages, as cards too).
// Work's and Admin's pages open with a back arrow to their cards; Alerts open from the top
// bar's bell; My Profile, Settings and Sign out are in the top bar's avatar menu. Tapping a
// chat pushes the conversation over everything, and the back arrow returns. The grouped
// list, alerts, search, and files are shared components from messenger-core — the same
// code the desktop shell runs — so the two stay in sync.
// The bottom-nav screens get the root top bar (ROOT_TITLES); the pages under Work and Admin
// a pushed one with a back arrow and this title (PUSHED_TITLES).
// Productivity Reports and the Compliance Center title themselves, so their bars carry the
// arrow alone.
const ROOT_TITLES: Partial<Record<MessengerTab, string>> = {
  home: "Home",
  chats: "Chats",
  work: "Work",
  billing: "Billing",
  payments: "Payments",
  admin: "Admin",
};

// The screens that show the current organization, so their bar carries the organization
// switcher: pushed organization pages, and the bottom-bar screens an office user's
// organization fills (Home is its dashboard, Work its pages' numbers).
const ORG_TABS: MessengerTab[] = ["team", "contracts", "timesheets", "orgReports", "playbook"];
const ORG_ROOT_TABS: MessengerTab[] = ["home", "work", "billing"];

// The open chat: core's Conversation fills it and paints its own dark header, so the
// status bar's text goes light here as it does under the TopBar.
const ChatRoom = ({ children }: { children: ReactNode }) => {
  useLightStatusBar();
  return <Box sx={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>{children}</Box>;
};

const PUSHED_TITLES: Partial<Record<MessengerTab, string>> = {
  files: "Files",
  time: "Work Diary",
  reports: "",
  compliance: "",
  team: "",
  contracts: "",
  timesheets: "",
  orgReports: "",
  playbook: "",
  opsAssistant: "",
  adminDashboard: "",
  adminTimeTracking: "Time Tracking",
  adminPaymentDashboard: "Payment Dashboard",
  adminAllPayments: "All Payments",
  adminPositions: "Positions",
  adminManualTimeRequests: "Manual Time Requests",
  adminConfirmationRequests: "Confirmation Requests",
  adminOrganizations: "Organizations",
  adminProfessionals: "Professionals",
  adminUsers: "Users",
};

const Messenger = () => {
  // Configure the API client now, during render — the self-loading messenger-core
  // components fetch in their mount effects, which fire before this component's
  // mount effect. Doing it only in startMessenger (an effect) would send that first
  // /chats/grouped request to the app origin instead of /api. Idempotent.
  ensureMessengerClient();

  const currentUser = getTokenStore().getUser();
  const currentUserId = (currentUser as { id?: number } | null)?.id;
  const isAdmin = Boolean((currentUser as { admin?: boolean } | null)?.admin);

  const [tab, setTab] = useState<MessengerTab>("chats");
  const tabRef = useRef(tab);
  tabRef.current = tab;
  // Alerts open from the root bar's bell, over the screen it was tapped on; back returns
  // there.
  const [alertsFrom, setAlertsFrom] = useState<MessengerTab>("chats");
  const openAlerts = () => {
    if (tabRef.current !== "alerts") setAlertsFrom(tabRef.current);
    setTab("alerts");
  };
  // The Home tab, while the platform has ENABLE_APP_DASHBOARD on (a platform without the
  // key reads as off): a pro's dashboard, or an office user's current organization's.
  const [dashboardEnabled, setDashboardEnabled] = useState(false);
  const isContractorUser = (currentUser as { user_type?: string } | null)?.user_type === "contractor";
  // My Profile and the pro's Home, as opposed to the organization's.
  const showProfile = dashboardEnabled && isContractorUser;
  // Finishing a signup lands on Home (see Onboarding).
  const openHome = (useLocation().state as { openHome?: boolean } | null)?.openHome === true;
  // The pro's own profile (same gate as Home), shown over the tabs rather than as a
  // route: the user cable lives on this page, and the resume upload needs it for the
  // CV extraction result.
  const [profileOpen, setProfileOpen] = useState(false);
  // Pros with a position get the Work Diary tab, once the platform has it switched
  // on (ENABLE_WORK_DIARY); everyone else never sees it.
  const [showWorkDiary, setShowWorkDiary] = useState(false);
  // A pro's productivity reports (ENABLE_APP_PRODUCTIVITY_REPORTS), under Work.
  const [showReports, setShowReports] = useState(false);
  // A pro's Payments page (ENABLE_APP_PAYMENTS), its own bar button.
  const [showPayments, setShowPayments] = useState(false);
  // A pro's Compliance Center (ENABLE_APP_COMPLIANCE_CENTER), under Work. Also opened
  // by Home's and the profile's compliance links; Back then returns there.
  const [showCompliance, setShowCompliance] = useState(false);
  const [complianceFrom, setComplianceFrom] = useState<{ tab: MessengerTab; profile: boolean } | null>(null);
  // An office user's organization Billing & Payments (ENABLE_APP_ORG_BILLING), its own bar
  // button: for the current organization (picked in the top bar) when it grants them
  // view_billing; before one is picked, if any of theirs does (every one, for an admin —
  // the screen asks them to pick one).
  const [orgBillingEnabled, setOrgBillingEnabled] = useState(false);
  const organizations = useCurrentOrganization();
  const { current: currentOrganization } = organizations;
  const orgAllows = (permission?: Parameters<typeof organizationAllows>[1]) => organizationAllows(organizations, permission);
  const showHome = dashboardEnabled && (isContractorUser || orgAllows());
  const showBilling = orgBillingEnabled && orgAllows("view_billing");
  // Its Team Members (ENABLE_APP_ORG_TEAM), the same way, for those who may manage the team.
  const [orgTeamEnabled, setOrgTeamEnabled] = useState(false);
  const showTeam = orgTeamEnabled && orgAllows("manage_users");
  const [orgContractsEnabled, setOrgContractsEnabled] = useState(false);
  // Timesheets have no permission of their own: any office member of the organization.
  const [orgTimesheetsEnabled, setOrgTimesheetsEnabled] = useState(false);
  const showTimesheets = orgTimesheetsEnabled && orgAllows();
  // Its Productivity Reports (ENABLE_APP_ORG_REPORTS), for those with access to reports.
  const [orgReportsEnabled, setOrgReportsEnabled] = useState(false);
  const showOrgReports = orgReportsEnabled && orgAllows("access_reports");
  // The Practice Playbook (ENABLE_APP_PRACTICE_PLAYBOOK): an office user's Work card, for any
  // office member of the organization, as on the web. Anyone (a pro too) gets it from a
  // playbook link (their office dashboard, a contract): `playbookLink` names the organization
  // and office, and the screen Back returns to.
  const [playbookEnabled, setPlaybookEnabled] = useState(false);
  const showPlaybook = playbookEnabled && !isContractorUser && orgAllows();
  const [playbookLink, setPlaybookLink] = useState<{ slug: string; officeId: number | null; from: MessengerTab } | null>(null);
  // Another organization picked in the back bar replaces a link's (an office user's).
  useEffect(() => {
    if (!isContractorUser) setPlaybookLink(null);
  }, [currentOrganization?.slug, isContractorUser]);
  // Admin pages, the Admin tab's cards; the server turns each on for admins only.
  const [showOpsAssistant, setShowOpsAssistant] = useState(false);
  const [showAdminDashboard, setShowAdminDashboard] = useState(false);
  const [showAdminTimeTracking, setShowAdminTimeTracking] = useState(false);
  const [showAdminPaymentDashboard, setShowAdminPaymentDashboard] = useState(false);
  const [showAdminAllPayments, setShowAdminAllPayments] = useState(false);
  const [showAdminPositions, setShowAdminPositions] = useState(false);
  const [showAdminManualTimeRequests, setShowAdminManualTimeRequests] = useState(false);
  const [showAdminConfirmationRequests, setShowAdminConfirmationRequests] = useState(false);
  const [showAdminOrganizations, setShowAdminOrganizations] = useState(false);
  const [showAdminProfessionals, setShowAdminProfessionals] = useState(false);
  const [showAdminUsers, setShowAdminUsers] = useState(false);
  // /api/config, for which admin pages the app opens itself (AdminPageStack), and the stack of
  // those open over everything (each back pops one).
  const [appConfig, setAppConfig] = useState<Record<string, unknown> | null>(null);
  const [adminStack, setAdminStack] = useState<AdminAppPage[]>([]);
  const openAdminPage = (path: string) => {
    openAdminWebPath(path, appConfig, (target) => setAdminStack((stack) => [...stack, target]));
  };
  const closeAdminPage = () => setAdminStack((stack) => stack.slice(0, -1));
  // Switching screens from the bottom bar leaves the stack behind.
  useEffect(() => { setAdminStack([]); }, [tab]);
  // Billing's timer links open the Timesheets on that week and professional.
  const [timesheetsLink, setTimesheetsLink] = useState<{ startDate: string; userId: number | string } | null>(null);
  const showContracts = orgContractsEnabled
    && orgAllows("manage_contracts");
  // Bumped when the in-app browser closes (the pro coming back from Stripe), which
  // doesn't focus the web view, so the Payments screen reloads the account's state.
  const [browserClosedAt, setBrowserClosedAt] = useState(0);
  useEffect(() => {
    const handle = Browser.addListener("browserFinished", () => setBrowserClosedAt(Date.now()));
    return () => { handle.then((h) => h.remove()).catch(() => {}); };
  }, []);
  // Set while Reports was opened from a Home link (an office's report, or its View
  // All): which report to show, and Back returns to Home instead of Work.
  const [reportsFromHome, setReportsFromHome] = useState<{
    report: { organizationSlug: string; id: number } | null;
  } | null>(null);
  // One /api/config read decides all of them.
  useEffect(() => {
    const isContractor = (currentUser as { user_type?: string } | null)?.user_type === "contractor";
    authGet<{
      enable_app_dashboard?: boolean; enable_work_diary?: boolean; enable_productivity_reports?: boolean;
      enable_payments?: boolean; enable_compliance_center?: boolean; enable_org_billing?: boolean;
      enable_org_team?: boolean; enable_org_contracts?: boolean; enable_org_timesheets?: boolean;
      enable_org_reports?: boolean; enable_ops_assistant?: boolean; enable_admin_dashboard?: boolean;
      enable_admin_time_tracking?: boolean; enable_admin_payment_dashboard?: boolean;
      enable_admin_all_payments?: boolean; enable_admin_positions?: boolean;
      enable_admin_manual_time_requests?: boolean; enable_admin_confirmation_requests?: boolean;
      enable_admin_organizations?: boolean; enable_admin_professionals?: boolean;
      enable_admin_users?: boolean; enable_practice_playbook?: boolean;
    }>("config")
      .then((cfg) => {
        setDashboardEnabled(cfg?.enable_app_dashboard === true);
        setShowReports(isContractor && cfg?.enable_productivity_reports === true);
        setShowPayments(isContractor && cfg?.enable_payments === true);
        setShowCompliance(isContractor && cfg?.enable_compliance_center === true);
        // The organization side is for office users (a legacy office account has no
        // user_type); contractors' pages are the pro ones above.
        setOrgBillingEnabled(!isContractor && cfg?.enable_org_billing === true);
        setOrgTeamEnabled(!isContractor && cfg?.enable_org_team === true);
        setOrgContractsEnabled(!isContractor && cfg?.enable_org_contracts === true);
        setOrgTimesheetsEnabled(!isContractor && cfg?.enable_org_timesheets === true);
        setOrgReportsEnabled(!isContractor && cfg?.enable_org_reports === true);
        setPlaybookEnabled(cfg?.enable_practice_playbook === true);
        setShowOpsAssistant(cfg?.enable_ops_assistant === true);
        setShowAdminDashboard(cfg?.enable_admin_dashboard === true);
        setShowAdminTimeTracking(cfg?.enable_admin_time_tracking === true);
        setShowAdminPaymentDashboard(cfg?.enable_admin_payment_dashboard === true);
        setShowAdminAllPayments(cfg?.enable_admin_all_payments === true);
        setShowAdminPositions(cfg?.enable_admin_positions === true);
        setShowAdminManualTimeRequests(cfg?.enable_admin_manual_time_requests === true);
        setShowAdminConfirmationRequests(cfg?.enable_admin_confirmation_requests === true);
        setShowAdminOrganizations(cfg?.enable_admin_organizations === true);
        setShowAdminProfessionals(cfg?.enable_admin_professionals === true);
        setShowAdminUsers(cfg?.enable_admin_users === true);
        setAppConfig(cfg ?? null);
        if (cfg?.enable_work_diary !== true) return;
        fetchDiaryPositions()
          .then((positions) => setShowWorkDiary(positions.length > 0))
          .catch(() => {});
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (openHome && dashboardEnabled) setTab("home");
  }, [openHome, dashboardEnabled]);
  const [searchQuery, setSearchQuery] = useState("");
  const [alertsUnread, setAlertsUnread] = useState(0);
  const [markAllReadSignal, setMarkAllReadSignal] = useState(0);
  // The Alerts badge: seeded here, then live from the cable (the list keeps it in sync
  // while it's open).
  useEffect(() => {
    authGet("notifications")
      .then((d) => setAlertsUnread((d as { unread_count?: number } | null)?.unread_count || 0))
      .catch(() => {});
    const onChange = (e: Event) => setAlertsUnread((e as CustomEvent).detail?.count || 0);
    window.addEventListener("notificationsChanged", onChange);
    return () => window.removeEventListener("notificationsChanged", onChange);
  }, []);
  // The Chats badge: the unread-chats count, from every chat-list fetch and the cable.
  const [chatsUnread, setChatsUnread] = useState(0);
  useEffect(() => {
    const onUnread = (e: Event) => setChatsUnread((e as CustomEvent).detail?.count || 0);
    window.addEventListener("unreadChatsLoaded", onUnread);
    return () => window.removeEventListener("unreadChatsLoaded", onUnread);
  }, []);
  // Bumped to force the grouped list to refetch (pull-to-refresh).
  const [groupRefresh, setGroupRefresh] = useState(0);

  // Working set behind the open conversation. The grouped list and search fetch
  // their own data; this list just resolves the selected chat (and is warmed with
  // the user's recent chats so opening one is instant).
  const [chats, setChats] = useState<any[]>([]);
  const chatsRef = useRef(chats);
  chatsRef.current = chats;
  const [selectedChatId, setSelectedChatId] = useState<number | null>(null);
  const [openingChat, setOpeningChat] = useState(false);

  const [teamDialogOpen, setTeamDialogOpen] = useState(false);
  const [teamToEdit, setTeamToEdit] = useState<any>(null);

  const assistantTasks = useAssistantTasks();
  const [tasksOpen, setTasksOpen] = useState(false);
  const [focusMessageId, setFocusMessageId] = useState<number | null>(null);

  // Chats already marked read on the server this session (see the desktop shell for
  // the full rationale) — keeps a stale unread:true from a list fetch in flight from
  // putting the dot back on a chat just cleared.
  const readChatIdsRef = useRef<Set<number>>(new Set());
  const applyKnownReads = (chat: any) => (
    readChatIdsRef.current.has(chat.id) ? { ...chat, unread: false } : chat
  );

  const markRead = (chatId: number) => setChats(
    (prev) => prev.map((c) => (c.id === chatId ? { ...c, unread: false } : c)),
  );

  // Open a chat by id. Fast path when it's already in the working set; otherwise
  // fetch it on the fly. `focus` is the message to land on.
  const openChat = async (chatId: number, focus: number | null = null) => {
    setTasksOpen(false);
    setFocusMessageId(focus);
    setSelectedChatId(chatId);

    if (chatsRef.current.some((c) => c.id === chatId)) {
      markRead(chatId);
      return;
    }

    setOpeningChat(true);
    try {
      const data = await authGet(`chats/${chatId}`) as { chat?: any } | null;
      const chat = data?.chat;
      if (chat) {
        setChats((prev) => (prev.some((c) => c.id === chat.id)
          ? prev.map((c) => (c.id === chat.id ? { ...chat, unread: false } : c))
          : [{ ...chat, unread: false }, ...prev]));
      } else {
        setSelectedChatId(null);
      }
    } catch {
      setSelectedChatId(null);
    } finally {
      setOpeningChat(false);
    }
  };

  const onTeamSaved = (chat: any) => {
    setChats((prev) => {
      const exists = prev.some((c) => c.id === chat.id);
      return exists ? prev.map((c) => (c.id === chat.id ? { ...c, ...chat } : c)) : [chat, ...prev];
    });
    setSelectedChatId(chat.id);
  };

  // Warm the working set + drive the unread badge. Merges (doesn't replace) so a
  // chat openChat added that isn't in this recent page is never dropped.
  const loadWorkingSet = async () => {
    const data = await fetchChats(1, { q: "" });
    if (!data?.chats) return;
    triggerUnreadChatsLoadedEvent(data.total_unread);
    const fetched = data.chats.map(applyKnownReads);
    setChats((prev) => {
      const ids = new Set(fetched.map((c: any) => c.id));
      return [...fetched, ...prev.filter((c) => !ids.has(c.id))];
    });
  };

  const refresh = async () => {
    setGroupRefresh((n) => n + 1);
    await loadWorkingSet();
  };

  useEffect(() => {
    startMessenger();
    registerPush((target) => {
      if ("chatId" in target) {
        openChat(target.chatId);
        return;
      }
      // Whatever is open over the tabs gives way to Alerts.
      setProfileOpen(false);
      setTasksOpen(false);
      setOpeningChat(false);
      setSelectedChatId(null);
      openAlerts();
    });
    loadWorkingSet();
    return () => stopMessenger();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onNewChat = (e: any) => {
      const { chat } = e.detail;
      setChats((prev) => {
        const existing = prev.find((c) => c.id === chat.id);
        return existing ? prev.map((c) => (c.id === chat.id ? chat : c)) : [chat, ...prev];
      });
    };
    const onMessage = (e: any) => {
      const { message } = e.detail;
      const seen = message.chat_id === selectedChatId && document.visibilityState !== "hidden";
      if (!seen) readChatIdsRef.current.delete(message.chat_id);
      setChats((prev) => {
        const existing = prev.find((c) => c.id === message.chat_id);
        if (!existing) return message.chat ? [message.chat, ...prev] : prev;
        const now = new Date().toISOString();
        return prev.map((c) => (
          c.id === message.chat_id ? { ...c, last_message_time: now, unread: !seen } : c
        ));
      });
    };
    const onChatRead = (e: any) => {
      const { chatId } = e.detail;
      readChatIdsRef.current.add(chatId);
      setChats((prev) => prev.map((c) => (c.id === chatId ? { ...c, unread: false } : c)));
    };
    const onRemoved = (e: any) => {
      const { id } = e.detail;
      readChatIdsRef.current.delete(id);
      setChats((prev) => prev.filter((c) => c.id !== id));
      setSelectedChatId((cur) => (cur === id ? null : cur));
    };
    window.addEventListener("newChatStarted", onNewChat);
    window.addEventListener("chatMessageReceived", onMessage);
    window.addEventListener("chatRead", onChatRead);
    window.addEventListener("chatRemoved", onRemoved);
    return () => {
      window.removeEventListener("newChatStarted", onNewChat);
      window.removeEventListener("chatMessageReceived", onMessage);
      window.removeEventListener("chatRead", onChatRead);
      window.removeEventListener("chatRemoved", onRemoved);
    };
  }, [selectedChatId]);

  const selectedChat = chats.find((c) => c.id === selectedChatId);
  const showTasksPanel = tasksOpen && assistantTasks.enabled;

  const titleFor = (chat: any): string => {
    if (!chat) return "";
    if (chat.display_name) return chat.display_name;
    if (chat.support) return "Swiss Monkey Support";
    const other = chat.users?.find((u: any) => u.id !== currentUserId);
    return other?.name || chat.job?.title || "Chat";
  };

  const openCompliance = (from: { tab: MessengerTab; profile: boolean } | null) => {
    setComplianceFrom(from);
    setProfileOpen(false);
    setTab("compliance");
  };

  const backHeader = (onBack: () => void, title?: string, options: { org?: boolean; action?: TopBarAction } = {}) => (
    <TopBar variant="pushed" onBack={onBack} title={title} org={options.org} action={options.action} />
  );

  // A Swiss Monkey admin starts a team from the Chats bar, as on the desktop.
  const newTeamAction: TopBarAction | undefined = tab === "chats" && isAdmin ? {
    label: "New team",
    icon: <GroupAddIcon sx={{ fontSize: 20 }} />,
    onClick: () => { setTeamToEdit(null); setTeamDialogOpen(true); },
  } : undefined;

  // Billing's "?" opens "How billing & payments work" (Figma "B5"), as the web page's
  // "How it works" does.
  const [howItWorksSignal, setHowItWorksSignal] = useState(0);
  const billingHelpAction: TopBarAction = {
    label: "How billing works",
    icon: <Box component="img" src={helpIcon} alt="" sx={{ width: 20, height: 20 }} />,
    onClick: () => setHowItWorksSignal((n) => n + 1),
  };

  // Team Members' "+" invites someone (Figma "TM1 · Team members"); the screen only shows
  // to people who may manage the team, so everyone on it may invite.
  const [inviteSignal, setInviteSignal] = useState(0);
  const inviteMemberAction: TopBarAction = {
    label: "Invite team member",
    onClick: () => setInviteSignal((n) => n + 1),
  };

  // Practice Locations' "+" adds a location, as Team Members' invites: for the practice's
  // owners and admins (the screen offers nothing else to add), not on a pro's linked playbook.
  const [addLocationSignal, setAddLocationSignal] = useState(0);
  const canAddLocation = !isContractorUser && !playbookLink
    && (currentOrganization?.role === "owner" || currentOrganization?.role === "admin");
  const addLocationAction: TopBarAction | undefined = canAddLocation ? {
    label: "Add practice location",
    onClick: () => setAddLocationSignal((n) => n + 1),
  } : undefined;

  // A web path from Home or Contracts: a practice playbook opens the app's own while it is on,
  // any other page on the web, signed in.
  const openWebPathOrPlaybook = (path: string) => {
    const target = playbookEnabled ? playbookPath(path) : null;
    if (target) {
      setPlaybookLink({ ...target, from: tab });
      setTab("playbook");
    } else {
      openWebPage(path);
    }
  };

  const work = workCards({
    openTimesheets: showTimesheets ? () => { setTimesheetsLink(null); setTab("timesheets"); } : undefined,
    openContracts: showContracts ? () => setTab("contracts") : undefined,
    openTeam: showTeam ? () => setTab("team") : undefined,
    openOrgReports: showOrgReports ? () => setTab("orgReports") : undefined,
    openPlaybook: showPlaybook ? () => { setPlaybookLink(null); setTab("playbook"); } : undefined,
    openWorkDiary: showWorkDiary ? () => setTab("time") : undefined,
    openReports: showReports ? () => { setReportsFromHome(null); setTab("reports"); } : undefined,
    openCompliance: showCompliance ? () => openCompliance(null) : undefined,
    openFiles: () => setTab("files"),
  });
  const admin = adminCards({
    openAdminDashboard: showAdminDashboard ? () => setTab("adminDashboard") : undefined,
    openOpsAssistant: showOpsAssistant ? () => setTab("opsAssistant") : undefined,
    openAdminTimeTracking: showAdminTimeTracking ? () => setTab("adminTimeTracking") : undefined,
    openAdminPaymentDashboard: showAdminPaymentDashboard ? () => setTab("adminPaymentDashboard") : undefined,
    openAdminAllPayments: showAdminAllPayments ? () => setTab("adminAllPayments") : undefined,
    openAdminPositions: showAdminPositions ? () => setTab("adminPositions") : undefined,
    openAdminManualTimeRequests: showAdminManualTimeRequests ? () => setTab("adminManualTimeRequests") : undefined,
    openAdminConfirmationRequests: showAdminConfirmationRequests ? () => setTab("adminConfirmationRequests") : undefined,
    openAdminOrganizations: showAdminOrganizations ? () => setTab("adminOrganizations") : undefined,
    openAdminProfessionals: showAdminProfessionals ? () => setTab("adminProfessionals") : undefined,
    openAdminUsers: showAdminUsers ? () => setTab("adminUsers") : undefined,
  });
  // The bottom bar's buttons for this user.
  const barTabs: BarTab[] = [
    ...(showHome ? ["home" as const] : []),
    "chats",
    "work",
    ...(showBilling ? ["billing" as const] : []),
    ...(showPayments ? ["payments" as const] : []),
    ...(admin.length > 0 ? ["admin" as const] : []),
  ];
  // Work's summary is the current organization's for an office user (none picked yet: no
  // numbers), a pro's own otherwise.
  const workSummaryPath = isContractorUser
    ? "work_summary"
    : currentOrganization ? `organizations/${currentOrganization.slug}/work_summary` : null;
  // The bottom bar (and its inset) is only there at the list level.
  const atListLevel = !(adminStack.length > 0 || (profileOpen && showProfile) || showTasksPanel || selectedChat || openingChat);

  return (
    <ChatProvider currentUser={currentUser}>
      <ReferPracticeDialogHost currentUser={currentUser} onBackToMessages={() => setTab("chats")} />
      <Box
        sx={{
          height: "100vh",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          boxSizing: "border-box",
          bgcolor: "#FFFFFF",
          // The top bar takes the top inset itself, so its colour runs under the status bar,
          // and the bottom bar the bottom one.
          pb: atListLevel ? 0 : "var(--safe-area-inset-bottom, env(safe-area-inset-bottom))",
        }}
      >
        {adminStack.length > 0 ? (
          <>
            {backHeader(closeAdminPage, ADMIN_PAGE_TITLES[adminStack[adminStack.length - 1].page])}
            <AdminPageStack
              key={adminStack.length}
              target={adminStack[adminStack.length - 1]}
              onBack={closeAdminPage}
              onOpenWebPath={openAdminPage}
            />
          </>
        ) : profileOpen && showProfile ? (
          <>
            {backHeader(() => setProfileOpen(false), "My Profile")}
            <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto" }}>
              <OwnProfileScreen
                openExternal={(url) => { Browser.open({ url }); }}
                onOpenComplianceCenter={showCompliance ? () => openCompliance({ tab, profile: true }) : undefined}
              />
            </Box>
          </>
        ) : showTasksPanel ? (
          <>
            {backHeader(() => setTasksOpen(false))}
            <Box sx={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
              {assistantTasks.data && (
                <AssistantTasksPanel
                  data={assistantTasks.data}
                  onOpenSource={(chatId, messageId) => openChat(chatId, messageId)}
                  onTasksChanged={assistantTasks.onTasksChanged}
                />
              )}
            </Box>
          </>
        ) : selectedChat ? (
          <ChatRoom>
            {/* The chat room draws its own header (back, title, search, ⋮ menu). */}
            <Conversation
              chat={selectedChat}
              focusMessageId={focusMessageId}
              variant="mobile"
              title={titleFor(selectedChat)}
              onBack={() => setSelectedChatId(null)}
              hideTitle
            />
          </ChatRoom>
        ) : openingChat ? (
          <>
            {backHeader(() => { setSelectedChatId(null); setOpeningChat(false); })}
            <Box sx={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 1.5, color: "#88888C" }}>
              <CircularProgress size={28} />
              <Typography sx={{ fontSize: 14 }}>Opening chat…</Typography>
            </Box>
          </>
        ) : (
          <>
            {tab === "alerts" ? (
              // Figma "A1 · Alerts": Mark all as read is the bar's action, as the desktop has it.
              backHeader(() => setTab(alertsFrom), "Alerts", {
                action: alertsUnread > 0 ? {
                  label: "Mark all as read",
                  icon: <DoneAllRoundedIcon sx={{ fontSize: 20, color: "#210066" }} />,
                  onClick: () => setMarkAllReadSignal((n) => n + 1),
                } : undefined,
              })
            ) : PUSHED_TITLES[tab] !== undefined ? (
              backHeader(() => {
                if (tab === "reports" && reportsFromHome) {
                  setReportsFromHome(null);
                  setTab("home");
                } else if (tab === "playbook" && playbookLink) {
                  setTab(playbookLink.from);
                  setPlaybookLink(null);
                } else if (tab === "compliance" && complianceFrom) {
                  setComplianceFrom(null);
                  setTab(complianceFrom.tab);
                  setProfileOpen(complianceFrom.profile);
                } else {
                  setTab(barTabFor(tab) ?? "chats");
                }
              },
              // A pro's playbook (from a link) is no organization of theirs to switch.
              tab === "playbook" && isContractorUser ? "Practice Playbook" : PUSHED_TITLES[tab],
              {
                org: ORG_TABS.includes(tab) && !(tab === "playbook" && isContractorUser),
                action: tab === "team" ? inviteMemberAction : tab === "playbook" ? addLocationAction : undefined,
              })
            ) : (
              <TopBar
                variant="root"
                title={ROOT_TITLES[tab]}
                org={ORG_ROOT_TABS.includes(tab)}
                action={tab === "billing" && showBilling ? billingHelpAction : newTeamAction}
                headerActions={(
                  <>
                    {/* The organization switcher needs the room its label would take. */}
                    <ReferPracticeButton tone="dark" compact={ORG_ROOT_TABS.includes(tab) && !isContractorUser} height={32} />
                    <AlertsButton unread={alertsUnread} onClick={openAlerts} />
                    <AccountButton onOpenProfile={showProfile ? () => setProfileOpen(true) : undefined} />
                  </>
                )}
              />
            )}
            <Box sx={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
              {tab === "chats" && (
                <>
                  {/* Figma "Search wrap": the search field over the whole list. */}
                  <Box sx={{ display: "flex", px: 2, py: 1, flexShrink: 0 }}>
                    <Box
                      sx={{
                        flex: 1, height: 44, boxSizing: "border-box", display: "flex", alignItems: "center", gap: "8px",
                        backgroundColor: "#FDFDFE", border: "1px solid #EBEBF1", borderRadius: "8px", px: 2,
                        "&:focus-within": { borderColor: "#5E00FF" },
                      }}
                    >
                      <Box component="img" src={searchIcon} alt="" sx={{ width: 16, height: 16, flexShrink: 0 }} />
                      <InputBase
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search chats & messages…"
                        inputProps={{ "aria-label": "Search chats and messages", enterKeyHint: "search" }}
                        sx={{
                          flex: 1, fontFamily: "Lato", fontSize: 16, letterSpacing: "-0.16px", color: "#242427",
                          "& input": { p: 0 }, "& input::placeholder": { color: "#88888C", opacity: 1 },
                        }}
                      />
                      {searchQuery && (
                        <IconButton onClick={() => setSearchQuery("")} size="small" aria-label="Clear search" sx={{ p: "2px" }}>
                          <CloseRoundedIcon sx={{ fontSize: 16, color: "#88888C" }} />
                        </IconButton>
                      )}
                    </Box>
                  </Box>

                  {searchQuery.trim() ? (
                    <Box sx={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
                      <SearchResultsPanel
                        query={searchQuery}
                        currentUser={currentUser}
                        onOpenChat={(chatId, messageId) => openChat(chatId, messageId ?? null)}
                      />
                    </Box>
                  ) : (
                    <PullToRefresh onRefresh={refresh} sx={{ flex: 1 }}>
                      <GroupedChatsList
                        currentUser={currentUser}
                        selectedChatId={selectedChatId}
                        onChatSelected={(chat) => openChat(chat.id)}
                        refreshSignal={groupRefresh}
                        // The AI Summary sits with the pinned channels, as a quick-access tile.
                        tiles={assistantTasks.topItem ? [{
                          key: "ai-summary",
                          title: "AI Summary",
                          subtitle: `${assistantTasks.openCount} to review`,
                          onClick: () => { setTasksOpen(true); setSelectedChatId(null); },
                        }] : []}
                      />
                    </PullToRefresh>
                  )}
                </>
              )}

              {tab === "home" && showHome && !isContractorUser && (
                <OrganizationHome
                  onOpenUrl={(url) => { Browser.open({ url }); }}
                  onOpenWebPath={openWebPathOrPlaybook}
                  onOpenReports={showOrgReports ? () => setTab("orgReports") : undefined}
                />
              )}

              {tab === "home" && showProfile && (
                <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto" }}>
                  {/* Browser.open, not window.open: the URL arrives after a request
                      (the sign-in handoff), and iOS drops a window.open that isn't
                      a direct response to a tap. */}
                  <ContractorDashboardScreen
                    openExternal={(url) => { Browser.open({ url }); }}
                    onOpenProfile={() => setProfileOpen(true)}
                    onOpenReports={showReports ? (report) => {
                      setReportsFromHome({ report });
                      setTab("reports");
                    } : undefined}
                    onOpenComplianceCenter={showCompliance ? () => openCompliance({ tab: "home", profile: false }) : undefined}
                    onOpenPlaybook={playbookEnabled ? (target) => {
                      setPlaybookLink({ ...target, from: "home" });
                      setTab("playbook");
                    } : undefined}
                  />
                </Box>
              )}

              {tab === "alerts" && (
                <Box sx={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
                  <NotificationsList
                    variant="mobile"
                    markAllReadSignal={markAllReadSignal}
                    currentUserId={currentUserId}
                    onOpenChat={(chatId, messageId) => openChat(chatId, messageId ?? null)}
                    onOpenUrl={openWebPage}
                    onUnreadChange={setAlertsUnread}
                    onOpenAttachment={(url) => { Browser.open({ url }); }}
                  />
                </Box>
              )}

              {tab === "work" && <CardHub cards={work} summaryPath={workSummaryPath} />}

              {tab === "admin" && <CardHub cards={admin} summaryPath="admin/work_summary" />}

              {tab === "reports" && showReports && (
                <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto" }}>
                  <ProductivityReportsScreen
                    currentUserId={currentUserId}
                    currency={(currentUser as { currency?: string } | null)?.currency}
                    onOpenFile={(url) => { Browser.open({ url }); }}
                    openReport={reportsFromHome?.report ?? undefined}
                  />
                </Box>
              )}

              {tab === "payments" && showPayments && (
                <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto" }}>
                  {/* Stripe opens in the in-app browser; its last page says to come
                      back, and the screen reloads when the app regains focus. */}
                  <PaymentsScreen
                    displayCurrency={(currentUser as { currency?: string } | null)?.currency}
                    onOpenUrl={(url) => { Browser.open({ url }); }}
                    refreshSignal={browserClosedAt}
                  />
                </Box>
              )}

              {tab === "compliance" && showCompliance && (
                <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto" }}>
                  {/* Stripe and the verification provider open in the in-app browser;
                      the screen reloads when it closes or the app regains focus. */}
                  <ComplianceCenterScreen
                    onOpenUrl={(url) => { Browser.open({ url }); }}
                    onOpenWebPath={openWebPage}
                    refreshSignal={browserClosedAt}
                  />
                </Box>
              )}

              {tab === "team" && showTeam && <OrganizationTeam inviteSignal={inviteSignal} />}

              {tab === "contracts" && showContracts && <OrganizationContracts onOpenWebPath={openWebPathOrPlaybook} />}

              {tab === "timesheets" && showTimesheets && (
                <OrganizationTimesheets link={timesheetsLink} onOpenUrl={(url) => { Browser.open({ url }); }} />
              )}

              {tab === "playbook" && playbookEnabled && (playbookLink || showPlaybook) && (
                <PracticePlaybook
                  link={playbookLink}
                  addSignal={addLocationSignal}
                  onOpenUrl={(url) => { Browser.open({ url }); }}
                />
              )}

              {tab === "orgReports" && orgReportsEnabled && (
                <OrganizationReports onOpenUrl={(url) => { Browser.open({ url }); }} />
              )}

              {tab === "opsAssistant" && showOpsAssistant && <OpsAssistant />}

              {tab === "adminDashboard" && showAdminDashboard && <AdminDashboard />}

              {tab === "adminTimeTracking" && showAdminTimeTracking && <AdminTimeTracking onOpenWebPath={openAdminPage} />}

              {tab === "adminPaymentDashboard" && showAdminPaymentDashboard && <AdminPaymentDashboard onOpenWebPath={openAdminPage} />}

              {tab === "adminAllPayments" && showAdminAllPayments && <AdminAllPayments onOpenWebPath={openAdminPage} />}

              {tab === "adminPositions" && showAdminPositions && (
                <AdminPositions onOpenChat={(chatId) => { setTab("chats"); openChat(chatId); }} onOpenWebPath={openAdminPage} />
              )}

              {tab === "adminManualTimeRequests" && showAdminManualTimeRequests && <AdminManualTimeRequests onOpenWebPath={openAdminPage} />}

              {tab === "adminConfirmationRequests" && showAdminConfirmationRequests && <AdminConfirmationRequests onOpenWebPath={openAdminPage} />}

              {tab === "adminOrganizations" && showAdminOrganizations && (
                <AdminOrganizations onOpenChat={(chatId) => { setTab("chats"); openChat(chatId); }} onOpenWebPath={openAdminPage} />
              )}

              {tab === "adminProfessionals" && showAdminProfessionals && (
                <AdminProfessionals onOpenChat={(chatId) => { setTab("chats"); openChat(chatId); }} onOpenWebPath={openAdminPage} />
              )}

              {tab === "adminUsers" && showAdminUsers && (
                <AdminUsers onOpenChat={(chatId) => { setTab("chats"); openChat(chatId); }} onOpenWebPath={openAdminPage} />
              )}

              {tab === "billing" && showBilling && (
                <OrganizationBilling
                  onOpenUrl={(url) => { Browser.open({ url }); }}
                  onOpenWebPath={openWebPage}
                  onOpenTimesheets={showTimesheets
                    ? ({ startDate, userId }) => { setTimesheetsLink({ startDate, userId }); setTab("timesheets"); }
                    : undefined}
                  refreshSignal={browserClosedAt}
                  howItWorksSignal={howItWorksSignal}
                  onSaveFile={canSaveFiles() ? saveBlob : undefined}
                />
              )}

              {tab === "time" && (
                <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto" }}>
                  <WorkDiaryScreen onOpenUrl={openWebPage} />
                </Box>
              )}

              {tab === "files" && (
                <Box sx={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
                  <FilesList
                    variant="mobile"
                    onOpenUrl={(url) => { Browser.open({ url }).catch(() => {}); }}
                    onSaveFile={canSaveFiles() ? saveFile : undefined}
                  />
                </Box>
              )}
            </Box>
            <BottomNav tab={tab} tabs={barTabs} onChange={setTab} chatsUnread={chatsUnread} />
          </>
        )}
      </Box>

      {isAdmin && (
        <TeamDialog
          open={teamDialogOpen}
          onClose={() => setTeamDialogOpen(false)}
          team={teamToEdit}
          onSaved={onTeamSaved}
        />
      )}
    </ChatProvider>
  );
};

export default Messenger;
