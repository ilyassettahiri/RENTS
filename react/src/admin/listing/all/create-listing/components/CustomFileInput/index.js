import React, { useEffect, useMemo, useRef, useState } from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";

import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import AddPhotoAlternateOutlinedIcon from "@mui/icons-material/AddPhotoAlternateOutlined";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import CloseIcon from "@mui/icons-material/Close";
import StarIcon from "@mui/icons-material/Star";
import StarBorderIcon from "@mui/icons-material/StarBorder";

import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";

// Photo picker of "Create listing" (rewritten 2026-12-02).
//
// - The seller orders the photos before sending: drag a photo onto another (computer), or use the
//   arrows / star on each photo (phone). The first photo is the cover: on rents.ma it is the photo
//   on the listing card and at the top of the listing page (the server keeps the order sent).
// - Also used by "Edit listing", where `files` mixes saved photos (file names) and new ones.
// - Controlled by the form: `files` is the list that will be uploaded, `onAdd` receives only the
//   newly picked files (the form checks and compresses them), `onChange` gets the reordered or
//   reduced list. Before, the picker sent its whole list on every pick and the form appended it
//   to its own: adding photos twice duplicated the first ones, and a removed photo was still
//   uploaded.

const ACCEPT = "image/jpeg,image/png,image/webp";

// Items are either a picked File (new photo) or a string: the file name of a photo already on
// the listing (edit page), shown from the large-photo folder.
const isFile = (item) => typeof File !== "undefined" && item instanceof File;
const LARGE_URL = process.env.REACT_APP_IMAGE_LISTING_LARGE || "";
function savedPhotoUrl(name) {
  if (/^https?:\/\//.test(name)) return name;
  return `${LARGE_URL}${name}`;
}

// Stable key per item (the same photo can be picked twice)
const fileIds = new WeakMap();
let nextFileId = 1;
function fileKey(item) {
  if (!isFile(item)) return `saved-${item}`;
  if (!fileIds.has(item)) fileIds.set(item, nextFileId++);
  return fileIds.get(item);
}

function move(list, from, to) {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

function CustomFileInput({ files, onAdd, onChange, max }) {
  const { t } = useTranslation();
  const inputRef = useRef(null);
  const [dragFrom, setDragFrom] = useState(null);
  const [dragOver, setDragOver] = useState(null);
  const [dropActive, setDropActive] = useState(false);

  // One preview URL per new file (released when the list changes); saved photos load from the CDN
  const previews = useMemo(() => files.map((item) => (isFile(item) ? URL.createObjectURL(item) : savedPhotoUrl(item))), [files]);
  useEffect(
    () => () => previews.forEach((url, i) => isFile(files[i]) && URL.revokeObjectURL(url)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [previews]
  );

  const openPicker = () => inputRef.current?.click();
  const canAdd = files.length < max;

  const handlePick = (e) => {
    const picked = Array.from(e.target.files || []);
    e.target.value = ""; // picking the same photo again after removing it still works
    if (picked.length) onAdd(picked);
  };

  // Files dropped from the computer (not a photo being reordered)
  const handleDropFiles = (e) => {
    e.preventDefault();
    setDropActive(false);
    if (dragFrom !== null) return;
    const dropped = Array.from(e.dataTransfer?.files || []);
    if (dropped.length) onAdd(dropped);
  };

  const remove = (index) => onChange(files.filter((_, i) => i !== index));
  const shift = (index, by) => {
    const to = index + by;
    if (to < 0 || to >= files.length) return;
    onChange(move(files, index, to));
  };
  const makeCover = (index) => {
    if (index > 0) onChange(move(files, index, 0));
  };

  const iconBtnSx = {
    width: 30,
    height: 30,
    bgcolor: "rgba(255,255,255,0.92)",
    color: "#344767",
    boxShadow: "0 1px 4px rgba(0,0,0,0.2)",
    "&:hover": { bgcolor: "#fff" },
    "&.Mui-disabled": { bgcolor: "rgba(255,255,255,0.5)" },
  };

  return (
    <SoftBox mt={1}>
      <input ref={inputRef} type="file" accept={ACCEPT} multiple onChange={handlePick} style={{ display: "none" }} />

      {files.length === 0 ? (
        <SoftBox
          role="button"
          tabIndex={0}
          onClick={openPicker}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && openPicker()}
          onDragOver={(e) => {
            e.preventDefault();
            setDropActive(true);
          }}
          onDragLeave={() => setDropActive(false)}
          onDrop={handleDropFiles}
          display="flex"
          flexDirection="column"
          alignItems="center"
          justifyContent="center"
          textAlign="center"
          px={2}
          py={5}
          borderRadius="lg"
          sx={{
            cursor: "pointer",
            border: `2px dashed ${dropActive ? "#17c1e8" : "#d2d6da"}`,
            bgcolor: dropActive ? "rgba(23,193,232,0.06)" : "#f8f9fa",
            transition: "all .2s",
            "&:hover": { borderColor: "#17c1e8" },
          }}
        >
          <AddPhotoAlternateOutlinedIcon sx={{ fontSize: "44px !important", color: "#17c1e8", mb: 1 }} />
          <SoftTypography variant="button" fontWeight="bold" color="dark">
            {t("Add photos")}
          </SoftTypography>
          <SoftTypography variant="caption" color="text" mt={0.5}>
            {t("Tap to choose, or drop photos here. Up to {{max}} photos.", { max })}
          </SoftTypography>
        </SoftBox>
      ) : (
        <>
          <SoftTypography variant="caption" color="text" display="block" mb={1.5}>
            {t("The first photo is the cover on rents.ma. Drag photos to reorder them, or use the arrows and the star.")}
          </SoftTypography>

          <SoftBox
            display="grid"
            gap={1.5}
            sx={{ gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", sm: "repeat(3, minmax(0, 1fr))", lg: "repeat(5, minmax(0, 1fr))" } }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDropFiles}
          >
            {files.map((file, index) => {
              const cover = index === 0;
              return (
                <SoftBox
                  key={fileKey(file)}
                  draggable
                  onDragStart={(e) => {
                    setDragFrom(index);
                    e.dataTransfer.effectAllowed = "move";
                  }}
                  onDragEnter={() => dragFrom !== null && setDragOver(index)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    if (dragFrom === null) return;
                    e.preventDefault();
                    e.stopPropagation();
                    if (dragFrom !== index) onChange(move(files, dragFrom, index));
                    setDragFrom(null);
                    setDragOver(null);
                  }}
                  onDragEnd={() => {
                    setDragFrom(null);
                    setDragOver(null);
                  }}
                  position="relative"
                  borderRadius="lg"
                  overflow="hidden"
                  sx={{
                    aspectRatio: "4 / 3",
                    cursor: "grab",
                    bgcolor: "#f0f2f5",
                    outline: cover ? "3px solid #17c1e8" : dragOver === index && dragFrom !== index ? "3px dashed #17c1e8" : "1px solid #e9ecef",
                    outlineOffset: cover ? "-3px" : "-1px",
                    opacity: dragFrom === index ? 0.5 : 1,
                  }}
                >
                  <img
                    src={previews[index]}
                    alt={t("Photo {{n}}", { n: index + 1 })}
                    draggable={false}
                    style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                  />

                  {/* Position / cover badge */}
                  <SoftBox
                    position="absolute"
                    top={8}
                    left={8}
                    px={1}
                    py={0.25}
                    borderRadius="md"
                    sx={{
                      bgcolor: cover ? "#17c1e8" : "rgba(0,0,0,0.6)",
                      color: "#fff",
                      fontSize: "0.7rem",
                      fontWeight: 700,
                      lineHeight: 1.6,
                    }}
                  >
                    {cover ? t("Cover photo") : index + 1}
                  </SoftBox>

                  <Tooltip title={t("Remove")}>
                    <IconButton
                      size="small"
                      aria-label={t("Remove photo {{n}}", { n: index + 1 })}
                      onClick={() => remove(index)}
                      sx={{ ...iconBtnSx, position: "absolute", top: 6, right: 6, color: "#ea0606" }}
                    >
                      <CloseIcon sx={{ fontSize: "18px !important" }} />
                    </IconButton>
                  </Tooltip>

                  {/* Reorder controls: always visible, so they work on phones without drag & drop */}
                  <SoftBox position="absolute" bottom={6} left={6} right={6} display="flex" justifyContent="space-between" alignItems="center">
                    <IconButton
                      size="small"
                      aria-label={t("Move photo {{n}} left", { n: index + 1 })}
                      disabled={index === 0}
                      onClick={() => shift(index, -1)}
                      sx={iconBtnSx}
                    >
                      <ArrowBackIosNewIcon sx={{ fontSize: "14px !important" }} />
                    </IconButton>
                    <Tooltip title={cover ? t("Cover photo") : t("Make cover photo")}>
                      <span>
                        <IconButton
                          size="small"
                          aria-label={cover ? t("Cover photo") : t("Make photo {{n}} the cover", { n: index + 1 })}
                          disabled={cover}
                          onClick={() => makeCover(index)}
                          sx={{ ...iconBtnSx, color: "#fbb140", "&.Mui-disabled": { bgcolor: "rgba(255,255,255,0.92)", color: "#fbb140" } }}
                        >
                          {cover ? <StarIcon sx={{ fontSize: "18px !important" }} /> : <StarBorderIcon sx={{ fontSize: "18px !important" }} />}
                        </IconButton>
                      </span>
                    </Tooltip>
                    <IconButton
                      size="small"
                      aria-label={t("Move photo {{n}} right", { n: index + 1 })}
                      disabled={index === files.length - 1}
                      onClick={() => shift(index, 1)}
                      sx={iconBtnSx}
                    >
                      <ArrowForwardIosIcon sx={{ fontSize: "14px !important" }} />
                    </IconButton>
                  </SoftBox>
                </SoftBox>
              );
            })}

            {canAdd && (
              <SoftBox
                role="button"
                tabIndex={0}
                onClick={openPicker}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && openPicker()}
                display="flex"
                flexDirection="column"
                alignItems="center"
                justifyContent="center"
                borderRadius="lg"
                sx={{
                  aspectRatio: "4 / 3",
                  cursor: "pointer",
                  border: "2px dashed #d2d6da",
                  bgcolor: "#f8f9fa",
                  "&:hover": { borderColor: "#17c1e8" },
                }}
              >
                <AddPhotoAlternateOutlinedIcon sx={{ fontSize: "30px !important", color: "#17c1e8" }} />
                <SoftTypography variant="caption" fontWeight="bold" color="dark" mt={0.5}>
                  {t("Add photos")}
                </SoftTypography>
                <SoftTypography variant="caption" color="text" sx={{ fontSize: "0.7rem" }}>
                  {files.length} / {max}
                </SoftTypography>
              </SoftBox>
            )}
          </SoftBox>
        </>
      )}
    </SoftBox>
  );
}

CustomFileInput.propTypes = {
  files: PropTypes.arrayOf(PropTypes.oneOfType([PropTypes.object, PropTypes.string])).isRequired,
  onAdd: PropTypes.func.isRequired,
  onChange: PropTypes.func.isRequired,
  max: PropTypes.number,
};

CustomFileInput.defaultProps = {
  max: 10,
};

export default CustomFileInput;
