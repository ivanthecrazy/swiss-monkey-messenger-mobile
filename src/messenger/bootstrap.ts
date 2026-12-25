import { createConsumer } from "@rails/actioncable";
import {
  configureChatApi,
  configureMessenger,
  subscribeToUserChannel,
} from "@regimenthq/messenger-core";
import { authGet, getTokenStore } from "@regimenthq/shell-auth";
import {
  API_BASE, CABLE_URL, CLIENT, PLATFORM, PLATFORM_ORIGIN, getAppVersion,
} from "../services/config.ts";
import { endSession } from "../services/session.ts";

// Implements the host/shell contract from the package README: point the REST
// client at /api with the token, open a token-authed cable consumer, wire the
// feature flags, and route real-time payloads. Call start() after login, stop()
// on logout / window teardown.

let cable: ReturnType<typeof createConsumer> | null = null;
let unsubscribe: (() => void) | null = null;

// Applied synchronously at startup and used as the fallback if the server config
// fetch fails, so the messenger flag getters never read undefined.
const DEFAULT_FLAGS = {
  enableMessagePins: true,
  hideMessageThreads: false,
  enableMentions: true,
  // Per user, not ENV — so it has no safe default and starts off. The server
  // decides in loadFeatureFlags() below, and configureMessenger notifies the UI.
  enableTaskAssistant: false,
  // CircleCo until the server says the internal /help site is live.
  enablePublicKnowledgeBase: false,
  // Contracts page (as on the web): off until the server says otherwise.
  enableOfferAcknowledgements: false,
  enableGiveBonus: false,
  // Members' own direct messages and teams: off until the server says otherwise.
  enableMemberChats: false,
  // The "Refer a practice" button and form: likewise.
  enablePracticeReferrals: false,
  // Links shown or copied in the app (a profile's public URL) point at the platform.
  platformOrigin: PLATFORM_ORIGIN,
};

type ServerConfig = {
  enable_message_pins?: boolean;
  hide_message_threads?: boolean;
  enable_mentions?: boolean;
  enable_task_assistant?: boolean;
  enable_public_knowledge_base?: boolean;
  enable_offer_acknowledgements?: boolean;
  enable_give_bonus?: boolean;
  enable_member_chats?: boolean;
  enable_practice_referrals?: boolean;
};

// Pull the messenger feature flags from the platform (GET /api/config) so the
// desktop honors the same ENABLE_MESSAGE_PINS / HIDE_MESSAGE_THREADS /
// ENABLE_MENTIONS the web app does. On any failure or unexpected body we keep
// DEFAULT_FLAGS, which startMessenger() has already applied.
const loadFeatureFlags = async () => {
  try {
    const cfg = await authGet<ServerConfig>("config");
    if (typeof cfg.enable_message_pins !== "boolean") return;
    configureMessenger({
      enableMessagePins: cfg.enable_message_pins,
      hideMessageThreads: cfg.hide_message_threads === true,
      enableMentions: cfg.enable_mentions === true,
      // Resolved for the signed-in user, so it must be read after login rather
      // than baked into the build — two people on this same build can differ.
      enableTaskAssistant: cfg.enable_task_assistant === true,
      // Where "Resources" links go (internal /help vs CircleCo), as on the web.
      enablePublicKnowledgeBase: cfg.enable_public_knowledge_base === true,
      // The Contracts page: offers ask for acknowledgment boxes (and a rate only changes
      // through Change rate); Give Bonus.
      enableOfferAcknowledgements: cfg.enable_offer_acknowledgements === true,
      enableGiveBonus: cfg.enable_give_bonus === true,
      // Professionals and office users start their own direct messages and teams.
      enableMemberChats: cfg.enable_member_chats === true,
      enablePracticeReferrals: cfg.enable_practice_referrals === true,
      platformOrigin: PLATFORM_ORIGIN,
      // No org context in the desktop shell; only used for the web deep-link.
      currentOrganization: null,
    });
  } catch {
    // Keep DEFAULT_FLAGS.
  }
};

let clientConfigured = false;

// For the signup page, before anyone is signed in: the same client without a token.
export const ensureSignupApi = () => {
  configureChatApi({ baseURL: API_BASE, client: CLIENT, platform: PLATFORM, getAppVersion });
  clientConfigured = false;
};

// Point the REST client at /api with the token and apply the default flags. Split
// out of startMessenger and idempotent so it can be called during the Messenger's
// render — the self-loading messenger-core components (GroupedChatsList,
// NotificationsList, FilesList) fetch in their mount effects, which run BEFORE the
// parent's mount effect. Configuring only in startMessenger would leave that first
// request pointing at the app origin (capacitor://localhost) instead of /api.
export const ensureMessengerClient = () => {
  if (clientConfigured) return;
  const token = getTokenStore().getToken();
  if (!token) return;
  configureChatApi({
    baseURL: API_BASE, token, client: CLIENT, platform: PLATFORM, getAppVersion, onUnauthorized: endSession,
  });
  // Apply defaults immediately (getters never read undefined); startMessenger's
  // loadFeatureFlags then refines them from the server.
  configureMessenger({ ...DEFAULT_FLAGS, currentOrganization: null });
  clientConfigured = true;
};

export const startMessenger = () => {
  const token = getTokenStore().getToken();
  if (!token) return;

  ensureMessengerClient();
  loadFeatureFlags();

  cable = createConsumer(`${CABLE_URL}?token=${encodeURIComponent(token)}`);
  // OS notifications are raised at the message level in useMessageNotifications
  // (mentions arrive as messages), so this callback is just a hook for any
  // future mention-specific handling.
  unsubscribe = subscribeToUserChannel(cable, {
    onMention: () => {},
  });
};

export const stopMessenger = () => {
  if (unsubscribe) unsubscribe();
  if (cable) cable.disconnect();
  unsubscribe = null;
  cable = null;
  // A different user may sign in next; force a reconfigure so the client picks up
  // the new token.
  clientConfigured = false;
};

// While the signup holds a professional (OnboardingGate's connectRealtime), before the
// messenger's own cable is started: the profile wizard's resume extraction result arrives
// over it, as the cvExtraction* window events. Returns the disconnect.
export const connectSignupRealtime = () => {
  const token = getTokenStore().getToken();
  if (!token) return () => {};
  const consumer = createConsumer(`${CABLE_URL}?token=${encodeURIComponent(token)}`);
  const unsubscribeSignup = subscribeToUserChannel(consumer);
  return () => {
    unsubscribeSignup();
    consumer.disconnect();
  };
};
