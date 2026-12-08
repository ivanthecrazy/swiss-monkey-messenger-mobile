import { Box, Typography } from "@mui/material";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";
import AssessmentOutlinedIcon from "@mui/icons-material/AssessmentOutlined";
import PaymentsOutlinedIcon from "@mui/icons-material/PaymentsOutlined";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import HandshakeOutlinedIcon from "@mui/icons-material/HandshakeOutlined";
import PendingActionsOutlinedIcon from "@mui/icons-material/PendingActionsOutlined";
import PersonOutlineRoundedIcon from "@mui/icons-material/PersonOutlineRounded";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import AutoAwesomeOutlinedIcon from "@mui/icons-material/AutoAwesomeOutlined";
import SpaceDashboardOutlinedIcon from "@mui/icons-material/SpaceDashboardOutlined";
import WorkHistoryOutlinedIcon from "@mui/icons-material/WorkHistoryOutlined";
import RequestQuoteOutlinedIcon from "@mui/icons-material/RequestQuoteOutlined";
import AccountBalanceWalletOutlinedIcon from "@mui/icons-material/AccountBalanceWalletOutlined";
import BadgeOutlinedIcon from "@mui/icons-material/BadgeOutlined";
import MoreTimeOutlinedIcon from "@mui/icons-material/MoreTimeOutlined";
import FactCheckOutlinedIcon from "@mui/icons-material/FactCheckOutlined";
import CorporateFareOutlinedIcon from "@mui/icons-material/CorporateFareOutlined";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import ManageAccountsOutlinedIcon from "@mui/icons-material/ManageAccountsOutlined";

export type MoreEntry = {
  key: string;
  label: string;
  Icon: typeof DescriptionOutlinedIcon;
  onClick: () => void;
  // Entries sharing a section are listed together under its heading (Admin).
  section?: string;
};

// What the More tab opens, in order. Work Diary, Reports, Compliance Center, Payments,
// Contracts, Timesheets, the organization's Productivity Reports, Team Members and Billing & Payments (an office user's) and My Profile only appear when the platform
// has them on for this user (see Messenger). A Swiss Monkey admin's pages (Ops Assistant, …) come
// last, under an Admin heading (Dashboard first, as on the web), just above Settings.
export const moreEntries = ({
  openFiles, openWorkDiary, openReports, openPayments, openCompliance, openContracts, openTimesheets, openOrgReports, openTeam, openBilling,
  openProfile, openAdminDashboard, openOpsAssistant, openAdminTimeTracking, openAdminPaymentDashboard, openAdminAllPayments, openAdminPositions,
  openAdminManualTimeRequests, openAdminConfirmationRequests, openAdminOrganizations, openAdminProfessionals, openAdminUsers,
  openSettings,
}: {
  openFiles: () => void;
  openWorkDiary?: () => void;
  openReports?: () => void;
  openPayments?: () => void;
  openCompliance?: () => void;
  openContracts?: () => void;
  openTimesheets?: () => void;
  openOrgReports?: () => void;
  openTeam?: () => void;
  openBilling?: () => void;
  openProfile?: () => void;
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
  openSettings: () => void;
}): MoreEntry[] => [
  { key: "files", label: "Files", Icon: DescriptionOutlinedIcon, onClick: openFiles },
  ...(openWorkDiary ? [{ key: "time", label: "Work Diary", Icon: AccessTimeRoundedIcon, onClick: openWorkDiary }] : []),
  ...(openReports ? [{ key: "reports", label: "Productivity Reports", Icon: AssessmentOutlinedIcon, onClick: openReports }] : []),
  ...(openCompliance ? [{ key: "compliance", label: "Compliance Center", Icon: VerifiedUserOutlinedIcon, onClick: openCompliance }] : []),
  ...(openPayments ? [{ key: "payments", label: "Payments", Icon: PaymentsOutlinedIcon, onClick: openPayments }] : []),
  ...(openContracts ? [{ key: "contracts", label: "Contracts", Icon: HandshakeOutlinedIcon, onClick: openContracts }] : []),
  ...(openTimesheets ? [{ key: "timesheets", label: "Timesheets", Icon: PendingActionsOutlinedIcon, onClick: openTimesheets }] : []),
  ...(openOrgReports ? [{ key: "orgReports", label: "Productivity Reports", Icon: AssessmentOutlinedIcon, onClick: openOrgReports }] : []),
  ...(openTeam ? [{ key: "team", label: "Team Members", Icon: GroupsOutlinedIcon, onClick: openTeam }] : []),
  ...(openBilling ? [{ key: "billing", label: "Billing & Payments", Icon: ReceiptLongOutlinedIcon, onClick: openBilling }] : []),
  ...(openProfile ? [{ key: "profile", label: "My Profile", Icon: PersonOutlineRoundedIcon, onClick: openProfile }] : []),
  ...(openAdminDashboard ? [{
    key: "adminDashboard", label: "Dashboard", Icon: SpaceDashboardOutlinedIcon, onClick: openAdminDashboard, section: "Admin",
  }] : []),
  ...(openOpsAssistant ? [{
    key: "opsAssistant", label: "Ops Assistant", Icon: AutoAwesomeOutlinedIcon, onClick: openOpsAssistant, section: "Admin",
  }] : []),
  ...(openAdminTimeTracking ? [{
    key: "adminTimeTracking", label: "Time Tracking", Icon: WorkHistoryOutlinedIcon, onClick: openAdminTimeTracking, section: "Admin",
  }] : []),
  ...(openAdminPaymentDashboard ? [{
    key: "adminPaymentDashboard", label: "Payment Dashboard", Icon: RequestQuoteOutlinedIcon, onClick: openAdminPaymentDashboard, section: "Admin",
  }] : []),
  ...(openAdminAllPayments ? [{
    key: "adminAllPayments", label: "All Payments", Icon: AccountBalanceWalletOutlinedIcon, onClick: openAdminAllPayments, section: "Admin",
  }] : []),
  ...(openAdminPositions ? [{
    key: "adminPositions", label: "Positions", Icon: BadgeOutlinedIcon, onClick: openAdminPositions, section: "Admin",
  }] : []),
  ...(openAdminManualTimeRequests ? [{
    key: "adminManualTimeRequests", label: "Manual Time Requests", Icon: MoreTimeOutlinedIcon,
    onClick: openAdminManualTimeRequests, section: "Admin",
  }] : []),
  ...(openAdminConfirmationRequests ? [{
    key: "adminConfirmationRequests", label: "Confirmation Requests", Icon: FactCheckOutlinedIcon,
    onClick: openAdminConfirmationRequests, section: "Admin",
  }] : []),
  ...(openAdminOrganizations ? [{
    key: "adminOrganizations", label: "Organizations", Icon: CorporateFareOutlinedIcon,
    onClick: openAdminOrganizations, section: "Admin",
  }] : []),
  ...(openAdminProfessionals ? [{
    key: "adminProfessionals", label: "Professionals", Icon: PeopleAltOutlinedIcon,
    onClick: openAdminProfessionals, section: "Admin",
  }] : []),
  ...(openAdminUsers ? [{
    key: "adminUsers", label: "Users", Icon: ManageAccountsOutlinedIcon,
    onClick: openAdminUsers, section: "Admin",
  }] : []),
  { key: "settings", label: "Settings", Icon: SettingsOutlinedIcon, onClick: openSettings },
];

// The More tab: everything that doesn't get its own bottom-bar button, as a list.
const MoreMenu = ({ entries }: { entries: MoreEntry[] }) => (
  <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto", px: 2, pt: 1 }}>
    {entries.map(({ key, label, Icon, onClick, section }, index) => [
      section && section !== entries[index - 1]?.section && (
        <Typography
          key={`section-${section}`}
          sx={{
            pt: 3, pb: 0.5, fontFamily: "Lato", fontSize: 12, fontWeight: 700, letterSpacing: "0.06em",
            textTransform: "uppercase", color: "#88888C",
          }}
        >
          {section}
        </Typography>
      ),
      <Box
        key={key}
        role="button"
        onClick={onClick}
        sx={{
          display: "flex",
          alignItems: "center",
          gap: "14px",
          py: "14px",
          borderBottom: "1px solid #EBEBF1",
          cursor: "pointer",
          color: "#171718",
        }}
      >
        <Icon sx={{ fontSize: 24, color: "#5E00FF" }} />
        <Typography sx={{ flex: 1, fontFamily: "Lato", fontSize: 16, fontWeight: 500 }}>{label}</Typography>
        <ChevronRightRoundedIcon sx={{ color: "#BCBCC5" }} />
      </Box>,
    ])}
  </Box>
);

export default MoreMenu;
