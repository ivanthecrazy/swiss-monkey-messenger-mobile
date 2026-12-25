import { useEffect, useMemo, useState } from "react";
import { Box, Button, CircularProgress } from "@mui/material";
import toast from "react-hot-toast";
import { errorMessage, uploadAvatar } from "@regimenthq/shell-auth";
import BottomSheet from "./BottomSheet.tsx";

// The picked photo before it's saved (Figma "ST3 · Edit avatar"): a large preview, Save
// and Cancel. Open while `file` is set. The picking itself is the phone's own menu (Photo
// Library, Take Photo, Choose File), which a file input opens, so there's no sheet for it.
const AvatarEditSheet = ({
  file, onClose, onUploaded,
}: { file: File | null; onClose: () => void; onUploaded: (photoUrl?: string) => void }) => {
  const [saving, setSaving] = useState(false);
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const close = () => { if (!saving) onClose(); };

  const save = async () => {
    if (!file) return;
    setSaving(true);
    try {
      const result = await uploadAvatar(file);
      if (result.success) {
        onUploaded(result.photo_url);
      } else {
        toast.error(result.errors?.join(", ") || "Couldn't update your photo");
      }
    } catch (err) {
      toast.error(errorMessage(err, "Couldn't update your photo"));
    } finally {
      setSaving(false);
    }
  };

  const buttonSx = {
    height: 40, borderRadius: "99999px", textTransform: "none", boxShadow: "none",
    fontSize: 18, fontWeight: 500, lineHeight: "normal",
  } as const;

  return (
    <BottomSheet open={Boolean(file)} onClose={close} title="Edit avatar">
      <Box sx={{ display: "flex", justifyContent: "center", py: 2 }}>
        <Box sx={{ p: "4.494px", borderRadius: "999px", border: "3.326px solid #E8E8EF", display: "flex" }}>
          <Box
            sx={{ width: 151, height: 151, borderRadius: "999px", overflow: "hidden", backgroundColor: "#E8E5FF" }}
          >
            {preview && (
              <Box component="img" src={preview} alt="" sx={{ width: "100%", height: "100%", objectFit: "cover" }} />
            )}
          </Box>
        </Box>
      </Box>
      <Box sx={{ display: "flex", flexDirection: "column", gap: 1, mt: 2 }}>
        <Button
          fullWidth
          variant="contained"
          disableElevation
          onClick={save}
          disabled={saving}
          sx={{
            ...buttonSx,
            backgroundColor: "#5E00FF", color: "#FFFCFF",
            "&:hover": { backgroundColor: "#5E00FF" },
            "&.Mui-disabled": { backgroundColor: "#5E00FF", color: "#FFFCFF", opacity: 0.7 },
          }}
        >
          {saving ? <CircularProgress size={20} sx={{ color: "#FFFCFF" }} /> : "Save"}
        </Button>
        <Button
          fullWidth
          variant="outlined"
          onClick={close}
          disabled={saving}
          sx={{
            ...buttonSx,
            backgroundColor: "#FFFFFF", color: "#171718", borderColor: "#EBEBF1",
            "&:hover": { backgroundColor: "#FFFFFF", borderColor: "#EBEBF1" },
          }}
        >
          Cancel
        </Button>
      </Box>
    </BottomSheet>
  );
};

export default AvatarEditSheet;
