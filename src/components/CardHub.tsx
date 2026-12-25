import { useEffect, useState } from "react";
import { Box, ButtonBase, Typography } from "@mui/material";
import { authGet } from "@regimenthq/shell-auth";
import chevronRightIcon from "../assets/work/chevron-right.svg";
import backgroundIcon from "../assets/work/background.svg";

// The Work and Admin tabs (Figma "W1b · Work (card view)"): a card per page, two to a row,
// each with its icon, a headline number and a status line under the title.
//
// The numbers come from the platform's work summary (`summaryPath`, relative to /api): facts
// only, one entry per card key (`count`, and per card things like `pending_approvals`), which
// the card's `status` turns into its line. The words are all here, in the app (hubCards.ts).
// A card the summary has no entry for (still loading, an older backend, or a page without a
// number) shows its title and `description` alone.

export type CardSummary = { count?: number } & Record<string, unknown>;

export type HubCard = {
  key: string;
  label: string;
  icon: string;
  onClick: () => void;
  // The line under the title without a summary entry.
  description: string;
  // The line under the title from the card's summary entry; `description` when absent.
  status?: (summary: CardSummary) => string;
};

type Summary = Record<string, CardSummary>;

const useSummary = (path: string | null) => {
  const [cards, setCards] = useState<Summary>({});
  useEffect(() => {
    setCards({});
    if (!path) return undefined;
    let live = true;
    authGet<{ cards?: Summary }>(path)
      .then((data) => { if (live) setCards(data?.cards ?? {}); })
      .catch(() => {});
    return () => { live = false; };
  }, [path]);
  return cards;
};

const Card = ({ card, summary }: { card: HubCard; summary?: CardSummary }) => (
  <ButtonBase
    onClick={card.onClick}
    sx={{
      display: "flex", flexDirection: "column", alignItems: "flex-start", justifyContent: "flex-start", gap: 0.5,
      minWidth: 0, p: 2, textAlign: "left", backgroundColor: "#FFFFFF", border: "1px solid #EBEBF1", borderRadius: "16px",
    }}
  >
    <Box sx={{ alignSelf: "stretch", display: "flex", alignItems: "center", justifyContent: "space-between", pb: 1.5 }}>
      <Box
        sx={{
          width: 40, height: 40, borderRadius: "12px", backgroundColor: "#C7C2FF",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}
      >
        <Box component="img" src={card.icon} alt="" sx={{ width: 24, height: 24 }} />
      </Box>
      <Box component="img" src={chevronRightIcon} alt="" sx={{ width: 20, height: 20 }} />
    </Box>
    {typeof summary?.count === "number" && (
      <Typography sx={{ fontSize: 24, fontWeight: 600, lineHeight: 1.1, letterSpacing: "-0.48px", color: "#242427" }}>
        {summary.count}
      </Typography>
    )}
    <Typography sx={{ fontSize: 16, fontWeight: 500, lineHeight: 1.3, letterSpacing: "-0.16px", color: "#242427" }}>
      {card.label}
    </Typography>
    <Typography sx={{ fontSize: 12, fontWeight: 400, lineHeight: 1.3, letterSpacing: "-0.12px", color: "#66666E" }}>
      {summary && card.status ? card.status(summary) : card.description}
    </Typography>
  </ButtonBase>
);

const CardHub = ({ cards, summaryPath }: { cards: HubCard[]; summaryPath: string | null }) => {
  const summary = useSummary(summaryPath);
  return (
    <Box sx={{ position: "relative", flex: 1, minHeight: 0, overflow: "hidden", backgroundColor: "#FAFAFF" }}>
      {/* The brand swirl behind the cards, where the design puts it. */}
      <Box
        aria-hidden
        sx={{
          position: "absolute", left: 2.76, top: 192.03, width: 527.195, height: 609.325,
          display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none",
        }}
      >
        <Box component="img" src={backgroundIcon} alt="" sx={{ flex: "none", transform: "rotate(-59.35deg)" }} />
      </Box>
      <Box sx={{ position: "relative", height: "100%", overflowY: "auto", pt: 3.5, pb: 1.5, px: 2, boxSizing: "border-box" }}>
        <Box sx={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 1.5 }}>
          {cards.map((card) => <Card key={card.key} card={card} summary={summary[card.key]} />)}
        </Box>
      </Box>
    </Box>
  );
};

export default CardHub;
