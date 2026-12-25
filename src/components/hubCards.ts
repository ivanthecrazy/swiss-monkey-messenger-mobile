import type { CardSummary, HubCard } from "./CardHub.tsx";
import timesheetsIcon from "../assets/work/timesheets.svg";
import contractsIcon from "../assets/work/contracts.svg";
import teamIcon from "../assets/work/team.svg";
import productivityIcon from "../assets/work/productivity.svg";
import filesIcon from "../assets/work/files.svg";
import clockIcon from "../assets/work/clock.svg";
import shieldCheckIcon from "../assets/work/shield-check.svg";
import dashboardIcon from "../assets/work/dashboard.svg";
import sparklesIcon from "../assets/work/sparkles.svg";
import dollarIcon from "../assets/work/dollar.svg";
import cardIcon from "../assets/work/card.svg";
import briefcaseIcon from "../assets/work/briefcase.svg";
import checkSquareIcon from "../assets/work/check-square.svg";
import buildingIcon from "../assets/work/building.svg";
import userCheckIcon from "../assets/work/user-check.svg";

// What the Work and Admin tabs open, in order, and every word on their cards. A card's key
// is its entry in the platform's work summary (WorkSummary::*), which sends only facts — the
// count, and per card things like pending approvals — and the card's `status` words them.
// Short, plain and factual: the line says what the number is, or what needs doing. Each page
// only appears when the platform has it on for this user (see Messenger), so a callback left
// out drops its card.

type Open = (() => void) | undefined;
type Status = (summary: CardSummary) => string;

const card = (
  key: string, label: string, icon: string, description: string, onClick: Open, status?: Status,
): HubCard[] => (onClick ? [{ key, label, icon, description, onClick, status }] : []);

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;
const numberOf = (summary: CardSummary, field: string) => (
  typeof summary[field] === "number" ? (summary[field] as number) : 0
);
// The same line whatever the numbers.
const always = (line: string): Status => () => line;

const timesheetsStatus: Status = (summary) => {
  const pending = numberOf(summary, "pending_approvals");
  return pending > 0 ? plural(pending, "pending approval") : "This week";
};
const teamStatus: Status = (summary) => {
  const pending = numberOf(summary, "pending_invites");
  return pending > 0 ? plural(pending, "pending invite") : "Practice staff";
};
const HIPAA_CERTIFICATE: Record<string, string> = {
  missing: "Upload your HIPAA certificate",
  expired: "HIPAA certificate expired",
  current: "HIPAA certificate current",
};
const complianceStatus: Status = (summary) => (
  HIPAA_CERTIFICATE[String(summary.hipaa_certificate)] ?? "Certificates and agreements"
);

// An office user's, ordered by how often managers open them (the design's note); a pro's
// are their own pages. Files is everyone's.
export const workCards = ({
  openTimesheets, openContracts, openTeam, openOrgReports, openPlaybook, openWorkDiary, openReports, openCompliance,
  openFiles,
}: {
  openTimesheets?: () => void;
  openContracts?: () => void;
  openTeam?: () => void;
  openOrgReports?: () => void;
  openPlaybook?: () => void;
  openWorkDiary?: () => void;
  openReports?: () => void;
  openCompliance?: () => void;
  openFiles: () => void;
}): HubCard[] => [
  ...card("timesheets", "Timesheets", timesheetsIcon, "Hours this week", openTimesheets, timesheetsStatus),
  ...card("contracts", "Contracts", contractsIcon, "Active contracts", openContracts, always("Active contracts")),
  ...card("team", "Team members", teamIcon, "Practice staff", openTeam, teamStatus),
  ...card("reports", "Productivity reports", productivityIcon, "Daily reports", openOrgReports, always("New this week")),
  ...card("playbook", "Practice playbook", buildingIcon, "Locations and office details", openPlaybook),
  ...card("work_diary", "Work Diary", clockIcon, "Your tracked time", openWorkDiary, always("Active contracts")),
  ...card("reports", "Productivity reports", productivityIcon, "Your daily reports", openReports, always("This week")),
  ...card("compliance", "Compliance Center", shieldCheckIcon, "Certificates and agreements", openCompliance, complianceStatus),
  ...card("files", "Files", filesIcon, "Shared files", openFiles, always("Shared files")),
];

// A Swiss Monkey admin's pages, Dashboard first as on the web.
export const adminCards = ({
  openAdminDashboard, openOpsAssistant, openAdminTimeTracking, openAdminPaymentDashboard, openAdminAllPayments,
  openAdminPositions, openAdminManualTimeRequests, openAdminConfirmationRequests, openAdminOrganizations,
  openAdminProfessionals, openAdminUsers,
}: {
  openAdminDashboard?: () => void;
  openOpsAssistant?: () => void;
  openAdminTimeTracking?: () => void;
  openAdminPaymentDashboard?: () => void;
  openAdminAllPayments?: () => void;
  openAdminPositions?: () => void;
  openAdminManualTimeRequests?: () => void;
  openAdminConfirmationRequests?: () => void;
  openAdminOrganizations?: () => void;
  openAdminProfessionals?: () => void;
  openAdminUsers?: () => void;
}): HubCard[] => [
  ...card("dashboard", "Dashboard", dashboardIcon, "Platform metrics", openAdminDashboard),
  ...card("ops_assistant", "Ops Assistant", sparklesIcon, "Ask about operations", openOpsAssistant),
  ...card("time_tracking", "Time Tracking", clockIcon, "Sessions and screenshots", openAdminTimeTracking),
  ...card("payment_dashboard", "Payment Dashboard", dollarIcon, "Billing by position", openAdminPaymentDashboard),
  ...card("all_payments", "All Payments", cardIcon, "Every charge", openAdminAllPayments,
    always("Failed in the last 30 days")),
  ...card("positions", "Positions", briefcaseIcon, "Every engagement", openAdminPositions, always("Active positions")),
  ...card("manual_time_requests", "Manual Time Requests", timesheetsIcon, "Added time to review", openAdminManualTimeRequests,
    always("Pending review")),
  ...card("confirmation_requests", "Confirmation Requests", checkSquareIcon, "Sent to practice owners",
    openAdminConfirmationRequests, always("Awaiting approval")),
  ...card("organizations", "Organizations", buildingIcon, "Practices", openAdminOrganizations, always("Active subscriptions")),
  ...card("professionals", "Professionals", userCheckIcon, "Profiles and payouts", openAdminProfessionals,
    always("On the platform")),
  ...card("users", "Users", teamIcon, "Every account", openAdminUsers, always("All accounts")),
];
