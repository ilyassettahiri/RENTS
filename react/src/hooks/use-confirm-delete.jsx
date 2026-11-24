import { useState, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import SoftButton from "components/SoftButton";

import { toast } from "components/snackbar";
import { ConfirmDialog } from "components/custom-dialog";

// Confirm-then-run for the "Delete" (or "Cancel") action on the dashboard lists.
//
// The lists used to only hide the row and show "Delete success!": nothing was deleted on the
// server and the row came back on refresh. This asks first, calls the server for each
// selected row, reports what worked and what failed, and reloads the list.
//
//   const remove = useConfirmDelete({
//     run: (id) => CrudService.deleteListing(id),
//     queryKey: ['listings'],
//     title: 'Delete listing?', ...
//   });
//   remove.ask(id) or remove.ask([id1, id2]);   ...   {remove.dialog}
export function useConfirmDelete({
  run,
  queryKey,
  title,
  content,
  confirmLabel,
  successText,
  errorText,
  cancelLabel = "Cancel",
  onDone,
}) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [ids, setIds] = useState(null);
  const [busy, setBusy] = useState(false);

  const ask = useCallback((idOrIds) => {
    const list = [].concat(idOrIds).filter((id) => id !== undefined && id !== null);
    if (list.length) setIds(list);
  }, []);

  const close = () => {
    if (!busy) setIds(null);
  };

  const confirm = async () => {
    setBusy(true);
    const results = await Promise.allSettled(ids.map((id) => run(id)));
    const done = results.filter((r) => r.status === "fulfilled").length;
    const failed = results.length - done;

    if (done) toast.success(t(successText, { count: done }));
    if (failed) {
      // The server says why it refused (e.g. a listing with upcoming bookings): show that reason.
      const reason = results.find((r) => r.status === "rejected" && r.reason?.code)?.reason;
      const why =
        reason?.code === "open_bookings"
          ? t("This listing has {{count}} upcoming or active bookings: cancel or complete them first, or pause the listing instead.", { count: reason.count })
          : null;
      toast.error(why ? `${t(errorText, { count: failed })}. ${why}` : t(errorText, { count: failed }));
    }

    await queryClient.invalidateQueries({ queryKey });
    setBusy(false);
    setIds(null);
    if (done && onDone) onDone(done);
  };

  const count = ids?.length || 0;

  const dialog = (
    <ConfirmDialog
      open={Boolean(ids)}
      onClose={close}
      cancelLabel={t(cancelLabel)}
      title={t(title, { count })}
      content={t(content, { count })}
      action={
        <SoftButton variant="gradient" color="error" size="small" onClick={confirm} disabled={busy}>
          {busy ? t("Please wait...") : t(confirmLabel, { count })}
        </SoftButton>
      }
    />
  );

  return { ask, dialog };
}
