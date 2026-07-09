import SaveIcon from "@mui/icons-material/Save";
import { Box, Button, TextField } from "@mui/material";
import { useState } from "react";
import type { AnnouncementRecord } from "@/lib/types";

type FavoriteMemoCellProps = {
  readonly favoriteBusyId: string | null;
  readonly item: AnnouncementRecord;
  readonly memo: string;
  readonly onFavoriteMemoSave: (item: AnnouncementRecord, memo: string) => void;
};

export function FavoriteMemoCell({ favoriteBusyId, item, memo, onFavoriteMemoSave }: FavoriteMemoCellProps) {
  const [memoDraft, setMemoDraft] = useState(memo);
  const memoChanged = memoDraft !== memo;

  return (
    <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
      <TextField
        size="small"
        value={memoDraft}
        onChange={(event) => setMemoDraft(event.target.value)}
        placeholder="메모 입력"
        multiline
        maxRows={2}
        slotProps={{ htmlInput: { "aria-label": `메모 입력: ${item.title}` } }}
        sx={{
          flex: 1,
          "& .MuiInputBase-input": { fontSize: 13, lineHeight: 1.35 }
        }}
      />
      <Button
        aria-label={`메모 저장: ${item.title}`}
        disabled={!memoChanged || favoriteBusyId === item.id}
        onClick={() => onFavoriteMemoSave(item, memoDraft)}
        size="small"
        startIcon={<SaveIcon fontSize="small" />}
        variant="outlined"
        sx={{ minWidth: 74, fontWeight: 900 }}
      >
        저장
      </Button>
    </Box>
  );
}
