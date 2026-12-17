import { useEffect } from "react";
import { Box, Fade, Typography } from "@mui/material";
import checkIcon from "../../assets/account/check.svg";

// A dark confirmation at the bottom of the screen (Figma "ST4 · Photo updated"), gone after
// a few seconds. The same look as the chat room's toasts (core's UndoToast), without Undo.
const ConfirmToast = ({ open, text, onClose }: { open: boolean; text: string; onClose: () => void }) => {
  useEffect(() => {
    if (!open) return undefined;
    const t = setTimeout(onClose, 4000);
    return () => clearTimeout(t);
  }, [open, text, onClose]);

  return (
    <Fade in={open} unmountOnExit>
      <Box
        role="status"
        sx={{
          position: "fixed", left: 16, right: 16, zIndex: 1400,
          bottom: "calc(34px + var(--safe-area-inset-bottom, env(safe-area-inset-bottom)))",
          display: "flex", alignItems: "center", gap: 1, px: 2, py: 1.5,
          borderRadius: "12px", backgroundColor: "#121115",
        }}
      >
        <Box component="img" src={checkIcon} alt="" sx={{ width: 20, height: 20, flexShrink: 0 }} />
        <Typography
          sx={{ flex: 1, minWidth: 0, fontSize: 14, fontWeight: 500, lineHeight: 1.3, letterSpacing: "-0.14px", color: "#FFFFFF" }}
        >
          {text}
        </Typography>
      </Box>
    </Fade>
  );
};

export default ConfirmToast;
