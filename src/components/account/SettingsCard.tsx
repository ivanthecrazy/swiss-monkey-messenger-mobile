import { ReactNode } from "react";
import { Box, Typography } from "@mui/material";

// A titled card of the Settings screen (Figma "ST1 · Settings": Account details, Delete
// account): the title, a divider, then the body, 12px apart.
const SettingsCard = ({ title, children }: { title: string; children: ReactNode }) => (
  <Box
    component="section"
    sx={{
      display: "flex", flexDirection: "column", gap: 1.5, p: 2,
      backgroundColor: "#FFFFFF", border: "1px solid #EBEBF1", borderRadius: "12px",
    }}
  >
    <Typography component="h2" sx={{ fontSize: 16, fontWeight: 500, lineHeight: 1.3, letterSpacing: "-0.16px", color: "#242427" }}>
      {title}
    </Typography>
    <Box sx={{ height: "1px", backgroundColor: "#EBEBF1" }} />
    {children}
  </Box>
);

export default SettingsCard;
