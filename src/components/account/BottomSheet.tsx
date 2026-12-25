import { ReactNode } from "react";
import { Box, SwipeableDrawer, Typography } from "@mui/material";

// A titled bottom sheet over a dimmed screen (Figma "AC1 · Account" and "ST3 · Edit
// avatar"): white, rounded on top, a grab handle, the title, then the body. Swipe down or
// tap the scrim to close.
const BottomSheet = ({
  open, onClose, title, children,
}: { open: boolean; onClose: () => void; title: string; children: ReactNode }) => (
  <SwipeableDrawer
    anchor="bottom"
    open={open}
    onClose={onClose}
    onOpen={() => {}}
    disableSwipeToOpen
    slotProps={{ backdrop: { sx: { backgroundColor: "rgba(5, 10, 15, 0.4)" } } }}
    PaperProps={{
      sx: {
        // White and dark text whatever the theme gives drawers.
        backgroundColor: "#FFFFFF",
        backgroundImage: "none",
        color: "#242427",
        display: "flex",
        flexDirection: "column",
        gap: "8px",
        pt: "8px",
        pb: "var(--safe-area-inset-bottom, env(safe-area-inset-bottom))",
        borderTopLeftRadius: "16px",
        borderTopRightRadius: "16px",
      },
    }}
  >
    <Box sx={{ display: "flex", justifyContent: "center", pb: "4px" }}>
      <Box sx={{ width: 36, height: 4, borderRadius: "2px", backgroundColor: "#BCBCC5" }} />
    </Box>
    <Typography
      component="h2"
      sx={{ px: 2, fontSize: 18, fontWeight: 500, lineHeight: 1.3, letterSpacing: "-0.18px", color: "#242427" }}
    >
      {title}
    </Typography>
    <Box sx={{ px: 2, pt: 1, pb: 3 }}>{children}</Box>
  </SwipeableDrawer>
);

export default BottomSheet;
