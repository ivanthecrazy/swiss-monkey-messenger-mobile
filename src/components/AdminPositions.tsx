import { Box } from "@mui/material";
import { Browser } from "@capacitor/browser";
import { AdminPositionsContent } from "@regimenthq/messenger-core";
import { openWebPage } from "../services/webPages.ts";

// Admin → Positions (ENABLE_APP_ADMIN_POSITIONS, admins only), under More's Admin heading: every
// engagement, with status, edit, end of engagement and rate change (sent to the owner for
// approval), the offer, terms, notes, work diary and a message to the professional. The page is
// messenger-core's, shared with the web and the desktop; the back bar names the page. Message
// opens the support chat in Chats (`onOpenChat`); the admin pages, Letters of Engagement, the CSV
// and a note's attachments open in the browser.
const AdminPositions = ({ onOpenChat }: { onOpenChat: (chatId: number) => void }) => (
  <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto", p: 2 }}>
    <AdminPositionsContent
      showTitle={false}
      onOpenWebPath={(path: string) => { openWebPage(path); }}
      onOpenUrl={(url: string) => { Browser.open({ url }).catch(() => {}); }}
      onOpenChat={onOpenChat}
    />
  </Box>
);

export default AdminPositions;
