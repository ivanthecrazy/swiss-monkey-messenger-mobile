import { Box } from "@mui/material";
import { OpsAssistantContent } from "@regimenthq/messenger-core";

// Admin → Ops Assistant (ENABLE_APP_OPS_ASSISTANT, admins only), under More's Admin heading:
// plain-language questions about the business, answered from the platform's data. The chat
// is messenger-core's, shared with the web and the desktop; answers arrive over the user
// cable, which lives on the Messenger page this is rendered in.
const OpsAssistant = () => (
  <Box sx={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", p: 2 }}>
    <OpsAssistantContent />
  </Box>
);

export default OpsAssistant;
