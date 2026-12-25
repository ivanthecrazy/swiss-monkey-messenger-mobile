import { ReactNode } from "react";
import { Box, ButtonBase, Typography } from "@mui/material";
import chevronRightIcon from "../../assets/work/chevron-right.svg";
import externalLinkIcon from "../../assets/account/external-link.svg";

// One tappable row of a menu card (Figma "Menu Row", 52px tall). The trailing icon is a
// chevron for a screen in the app, an external-link icon for one that opens the browser,
// and none for an action (Sign out). The divider runs from the label to the edge; the last
// row of a card has none.
export type Trailing = "chevron" | "external" | "none";

const MenuRow = ({
  icon, label, onClick, trailing = "chevron", divider = true, color = "#242427",
}: {
  icon?: string;
  label: ReactNode;
  onClick: () => void;
  trailing?: Trailing;
  divider?: boolean;
  color?: string;
}) => (
  <ButtonBase
    onClick={onClick}
    sx={{
      position: "relative", width: "100%", height: 52, px: 2, gap: 2, justifyContent: "flex-start", textAlign: "left",
    }}
  >
    {icon && <Box component="img" src={icon} alt="" sx={{ width: 24, height: 24, flexShrink: 0 }} />}
    <Typography
      sx={{ flex: 1, minWidth: 0, fontSize: 16, fontWeight: 500, lineHeight: 1.3, letterSpacing: "-0.16px", color }}
    >
      {label}
    </Typography>
    {trailing !== "none" && (
      <Box
        component="img"
        src={trailing === "external" ? externalLinkIcon : chevronRightIcon}
        alt=""
        sx={{ width: 20, height: 20, flexShrink: 0 }}
      />
    )}
    {divider && (
      <Box sx={{ position: "absolute", bottom: 0, left: icon ? 56 : 16, right: 0, height: "1px", backgroundColor: "#EBEBF1" }} />
    )}
  </ButtonBase>
);

// The white card the rows sit in.
export const MenuCard = ({ children }: { children: ReactNode }) => (
  <Box
    sx={{
      display: "flex", flexDirection: "column", overflow: "hidden",
      backgroundColor: "#FFFFFF", border: "1px solid #EBEBF1", borderRadius: "12px",
    }}
  >
    {children}
  </Box>
);

export default MenuRow;
