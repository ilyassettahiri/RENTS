import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";

import { toast } from "components/snackbar";
import HttpService from "services/http.service";

// "Mark as paid": sets what the customer paid to the booking's total (PATCH
// seller-reservations/{id} with total_paid), for when the rest was collected at pickup.
// The toast has an Undo that puts back the previous amount. No email is sent.
export function useMarkPaid() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const refresh = useCallback(
    (id) => {
      queryClient.invalidateQueries({ queryKey: ["reservations"] });
      queryClient.invalidateQueries({ queryKey: ["reservation", String(id)] });
      queryClient.invalidateQueries({ queryKey: ["reservation", id] });
      queryClient.invalidateQueries({ queryKey: ["financeOverview"] });
      queryClient.invalidateQueries({ queryKey: ["todaySchedule"] });
    },
    [queryClient]
  );

  return useCallback(
    async ({ id, total, paid }) => {
      const before = Number(paid) || 0;
      try {
        await HttpService.patch(`seller-reservations/${id}`, { total_paid: Number(total) || 0 });
        refresh(id);
        toast.success(t("Marked as paid"), {
          action: {
            label: t("Undo"),
            onClick: async () => {
              try {
                await HttpService.patch(`seller-reservations/${id}`, { total_paid: before });
                refresh(id);
              } catch (e) {
                toast.error(t("Could not undo. Edit the booking to fix the amount paid."));
              }
            },
          },
        });
        return true;
      } catch (e) {
        toast.error(e?.message ? t(e.message) : t("Could not update the payment."));
        return false;
      }
    },
    [t, refresh]
  );
}
