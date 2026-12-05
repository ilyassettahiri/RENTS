/* eslint-disable react/prop-types */
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { DataGrid } from "@mui/x-data-grid";
import { frFR } from "@mui/x-data-grid/locales";
import Card from "@mui/material/Card";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import IconButton from "@mui/material/IconButton";
import InputBase from "@mui/material/InputBase";
import CircularProgress from "@mui/material/CircularProgress";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";

import SoftBox from "components/SoftBox";
import SoftButton from "components/SoftButton";
import SoftTypography from "components/SoftTypography";
import { Iconify } from "components/iconify";

// A DataGrid that turns into a list of cards on phones and small tablets (under 992px).
//
// The table needs ~1000px, so on a phone only 2 columns fitted and sellers had to scroll
// sideways to reach dates and actions. On small screens each row is shown as a card built
// from the page's own column definitions (no per-page phone code):
//  - columns that stretch (`flex`, e.g. Customer, Listing) are shown full width at the top;
//  - fixed-width columns (Status, dates, price...) as label / value pairs;
//  - the "actions" column (View / Edit / Delete) behind a ⋮ button, same actions as the table.
// On larger screens it renders exactly the same DataGrid as before.

const PAGE_SIZE = 20;

// The table's own texts (search, columns, filters, "Rows per page", "No rows"...) in French on
// the French portal: they were English.
const FR_GRID_TEXT = {
  ...frFR.components.MuiDataGrid.defaultProps.localeText,
  // missing from the library's French texts
  columnMenuAriaLabel: (columnName) => `Menu de la colonne ${columnName}`,
};

export default function ResponsiveDataGrid(props) {
  // onCardClick: phones only (a tap on a card opens the item); the desktop table doesn't know it
  const { onCardClick, ...gridProps } = props;
  const theme = useTheme();
  const { t, i18n } = useTranslation();
  const isFrench = String(i18n.language || "").startsWith("fr");
  const isSmall = useMediaQuery(theme.breakpoints.down("lg"), { noSsr: true });

  // Column titles are written in English in each page; translate them here (French pages
  // used to show English table headers).
  // The table's search box only looked at the visible columns, so a phone number or an email
  // that isn't a column found nothing. The first searchable column now matches the whole row
  // (the grid's quick filter keeps a row when any column matches each word).
  const columns = useMemo(() => {
    let searchAdded = false;
    return (props.columns || []).map((c) => {
      const col = c.headerName ? { ...c, headerName: t(c.headerName) } : { ...c };
      if (!searchAdded && col.type !== "actions" && col.field !== "__check__" && col.filterable !== false) {
        searchAdded = true;
        col.getApplyQuickFilterFn = (word) => (word ? (_value, row) => rowMatches(row, String(word)) : null);
      }
      return col;
    });
  }, [props.columns, t]);

  if (!isSmall) {
    // The global form styles stretch every input to 100% width, which broke the
    // "Rows per page" selector in the table footer. Pages patched it with generated class names
    // (css-1sltude...) that change between builds; fixed here once with stable MUI classes.
    const sx = [
      {
        "& .MuiTablePagination-root .MuiInputBase-root": { width: "auto !important" },
        "& .MuiTablePagination-select": { width: "auto !important", minWidth: "2.5rem" },
        "& .MuiTablePagination-toolbar": { flexWrap: "wrap" },
        // room for the empty-list message (it was squeezed into ~100px)
        "--DataGrid-overlayHeight": "260px",
        // Clearer tables (2026-12-01): light header band, softer row lines, row hover, no focus box
        border: "none",
        "--DataGrid-rowBorderColor": "#eef0f3",
        "& .MuiDataGrid-columnHeaders, & .MuiDataGrid-columnHeader, & .MuiDataGrid-filler": {
          backgroundColor: "#f8f9fb",
        },
        "& .MuiDataGrid-columnHeaderTitle": {
          fontSize: "0.72rem",
          fontWeight: 700,
          letterSpacing: "0.04em",
          textTransform: "uppercase",
          color: "#67748e",
        },
        "& .MuiDataGrid-row:hover": { backgroundColor: "rgba(30, 144, 255, 0.04)" },
        "& .MuiDataGrid-row.Mui-selected, & .MuiDataGrid-row.Mui-selected:hover": {
          backgroundColor: "rgba(30, 144, 255, 0.08)",
        },
        "& .MuiDataGrid-cell": { display: "flex", alignItems: "center" },
        "& .MuiDataGrid-cell:focus, & .MuiDataGrid-cell:focus-within, & .MuiDataGrid-columnHeader:focus, & .MuiDataGrid-columnHeader:focus-within": {
          outline: "none",
        },
        "& .MuiDataGrid-footerContainer": { borderTop: "1px solid #eef0f3" },
      },
      ...(Array.isArray(props.sx) ? props.sx : [props.sx]),
    ].filter(Boolean);
    const localeText = isFrench ? { ...FR_GRID_TEXT, ...props.localeText } : props.localeText;
    return <DataGrid {...gridProps} columns={columns} sx={sx} localeText={localeText} />;
  }
  return <CardList {...props} />;
}

function cellParams(row, column) {
  const value = column.valueGetter ? column.valueGetter(row[column.field], row) : row[column.field];
  return { id: row.id, row, field: column.field, value, colDef: column };
}

function renderValue(row, column) {
  const params = cellParams(row, column);
  if (column.renderCell) return column.renderCell(params);
  if (column.valueFormatter) return column.valueFormatter(params.value, row);
  return params.value ?? "—";
}

// Text a row can be searched by: all its plain values.
function rowText(row) {
  return Object.values(row)
    .filter((v) => typeof v === "string" || typeof v === "number")
    .join(" ")
    .toLowerCase();
}

// Phone numbers are saved as 06..., +2126... or 002126...: compare digits without the prefix,
// so searching "0623 22 83 92" finds "+212623228392".
const localDigits = (v) => String(v || "").replace(/\D/g, "").replace(/^(00212|212|0)/, "");

function rowMatches(row, query) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  if (rowText(row).includes(q)) return true;
  const digits = localDigits(q);
  if (digits.length < 3 || /[a-z@]/.test(q)) return false;
  return Object.values(row).some((v) => typeof v === "string" && /\d{6,}/.test(v.replace(/\D/g, "")) && localDigits(v).includes(digits));
}

function CardList({ rows = [], columns = [], loading, slots = {}, columnVisibilityModel = {}, onCardClick }) {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState(PAGE_SIZE);

  const visible = columns.filter(
    (c) => c.field !== "__check__" && columnVisibilityModel[c.field] !== false
  );
  const actionsColumn = visible.find((c) => c.type === "actions");
  const blockColumns = visible.filter((c) => c !== actionsColumn && c.flex);
  const pairColumns = visible.filter((c) => c !== actionsColumn && !c.flex);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? rows.filter((row) => rowMatches(row, q)) : rows;
  }, [rows, query]);

  const NoRows = slots.noRowsOverlay;
  const NoResults = slots.noResultsOverlay;

  return (
    <SoftBox p={1.5}>
      {/* Search (not on an empty list: nothing to search, it sat above "No reviews yet") */}
      <SoftBox
        display={!loading && rows.length === 0 ? "none" : "flex"}
        alignItems="center"
        gap={1}
        px={1.5}
        mb={1.5}
        sx={{ border: "1px solid #d2d6da", borderRadius: "0.5rem", height: 44, bgcolor: "#fff" }}
      >
        <Iconify icon="eva:search-fill" width={20} style={{ color: "#8392ab" }} />
        <InputBase
          fullWidth
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setShown(PAGE_SIZE);
          }}
          placeholder={t("Search...")}
          inputProps={{ "aria-label": t("Search...") }}
          // the theme gives every input its own border: keep only the outer one
          sx={{
            fontSize: 14,
            border: "none !important",
            boxShadow: "none !important",
            bgcolor: "transparent !important",
            p: "0 !important",
            "& input": { border: 0, p: 0 },
          }}
        />
      </SoftBox>

      {loading && (
        <SoftBox display="flex" justifyContent="center" py={6}>
          <CircularProgress size={28} />
        </SoftBox>
      )}

      {!loading && rows.length === 0 && NoRows && <NoRows />}
      {!loading && rows.length > 0 && filtered.length === 0 && NoResults && <NoResults />}

      {!loading && (
        // one card per row on phones, two on tablets
        <SoftBox
          display="grid"
          gridTemplateColumns={{ xs: "1fr", md: "1fr 1fr" }}
          alignItems="start"
          gap={1.5}
        >
          {filtered.slice(0, shown).map((row) => (
            <RowCard
              key={row.id}
              row={row}
              blockColumns={blockColumns}
              pairColumns={pairColumns}
              actionsColumn={actionsColumn}
              onCardClick={onCardClick}
            />
          ))}
        </SoftBox>
      )}

      {!loading && filtered.length > shown && (
        <SoftBox display="flex" justifyContent="center" mt={2}>
          <SoftButton variant="outlined" color="dark" size="small" onClick={() => setShown((n) => n + PAGE_SIZE)}>
            {t("Show more")} ({filtered.length - shown})
          </SoftButton>
        </SoftBox>
      )}
    </SoftBox>
  );
}

function RowCard({ row, blockColumns, pairColumns, actionsColumn, onCardClick }) {
  const { t } = useTranslation();
  const [menuEl, setMenuEl] = useState(null);

  // The table's own action items (GridActionsCellItem elements): reuse their label/icon/onClick.
  const actions = actionsColumn?.getActions ? actionsColumn.getActions(cellParams(row, actionsColumn)) : [];

  return (
    <Card
      // The whole card opens the item (only the small title text did, which was hard to hit);
      // buttons, links and the "⋮" menu inside keep their own action.
      {...(onCardClick && {
        role: "link",
        tabIndex: 0,
        onClick: (e) => {
          if (e.target.closest("button, a, input, [role='menuitem'], .MuiMenu-root")) return;
          onCardClick(row);
        },
        onKeyDown: (e) => {
          if (e.key === "Enter" && e.target === e.currentTarget) onCardClick(row);
        },
      })}
      sx={{
        p: 1.5,
        boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
        border: "1px solid #eef0f3",
        ...(onCardClick && { cursor: "pointer", "&:active": { bgcolor: "#f8f9fb" } }),
      }}
    >
      <SoftBox position="relative" pr={actions.length ? 4 : 0}>
        {blockColumns.map((column) => (
          <SoftBox key={column.field} sx={{ "& > *": { py: "4px !important" } }}>
            {renderValue(row, column)}
          </SoftBox>
        ))}

        {actions.length > 0 && (
          <IconButton
            size="small"
            aria-label={t("Actions")}
            onClick={(e) => setMenuEl(e.currentTarget)}
            sx={{ position: "absolute", top: 0, right: -4 }}
          >
            <Iconify icon="eva:more-vertical-fill" width={22} />
          </IconButton>
        )}
      </SoftBox>

      {pairColumns.length > 0 && (
        <SoftBox
          mt={1}
          pt={1}
          display="grid"
          gridTemplateColumns="1fr 1fr"
          columnGap={2}
          rowGap={1}
          sx={{ borderTop: "1px dashed #e9ecef" }}
        >
          {pairColumns.map((column) => (
            <SoftBox key={column.field} minWidth={0}>
              <SoftTypography variant="caption" color="secondary" display="block" lineHeight={1.4}>
                {t(column.headerName || column.field)}
              </SoftTypography>
              <SoftBox
                // table-cell padding (16px above and below, e.g. the "Created" date) left the
                // value far below its label in the card
                sx={{ fontSize: 13, "& .MuiTypography-root": { fontSize: 13 }, "& > *": { py: "0 !important" } }}
              >
                {renderValue(row, column)}
              </SoftBox>
            </SoftBox>
          ))}
        </SoftBox>
      )}

      {actions.length > 0 && (
        <Menu
          anchorEl={menuEl}
          open={Boolean(menuEl)}
          onClose={() => setMenuEl(null)}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
          transformOrigin={{ vertical: "top", horizontal: "right" }}
        >
          {actions.map((item) => (
            <MenuItem
              key={item.key || item.props.label}
              onClick={(e) => {
                setMenuEl(null);
                item.props.onClick?.(e);
              }}
              sx={{ gap: 1.5, minWidth: 140, ...(item.props.sx || {}) }}
            >
              {item.props.icon}
              {t(item.props.label)}
            </MenuItem>
          ))}
        </Menu>
      )}
    </Card>
  );
}
