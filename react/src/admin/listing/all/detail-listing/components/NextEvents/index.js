import PropTypes from 'prop-types';
import { format, parseISO } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// @mui material components
import Card from "@mui/material/Card";
import Divider from "@mui/material/Divider";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";
import NotificationItem from "examples/Items/NotificationItem";
import InitialsAvatar from "components/InitialsAvatar";
import SoftBadge from "components/SoftBadge";

function NextEvents({ reservations }) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  // Safely grab and display the top 4 upcoming reservations
  const upcomingReservations = reservations && reservations.length > 0 
    ? reservations.slice(0, 4) 
    : [];

  const clickViewHandler = (id) => {
    navigate(`/reservation/detail-reservation/${id}`);
  };

  // Map backend states safely to Soft UI color badge variations
  const getBadgeColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'active': return 'success';
      case 'pending': return 'warning';
      case 'completed': return 'info';
      case 'cancelled': return 'error';
      default: return 'secondary';
    }
  };

  return (
    <Card sx={{ height: "100%" }}>
      <SoftBox pt={3} px={3} pb={1}>
        <SoftTypography variant="h6" fontWeight="bold" color="dark">
          {t('Upcoming Bookings Matrix')}
        </SoftTypography>
      </SoftBox>

      <SoftBox px={2} pb={2}>
        {upcomingReservations.length > 0 ? (
          upcomingReservations.map((reservation, index) => {
            // Clean date rendering framework
            let formattedPeriod = t("Date N/A");
            try {
              if (reservation.start) {
                const startDate = parseISO(reservation.start);
                formattedPeriod = format(startDate, 'dd MMM yyyy HH:mm');
              }
            } catch (err) {
              console.error("Invalid reservation timeframe mapping:", err);
            }

            return (
              <SoftBox key={reservation.id || index}>
                <SoftBox
                  display="flex"
                  justifyContent="space-between"
                  alignItems="center"
                  pr={1}
                  sx={{
                    borderRadius: "8px",
                    transition: "background-color 0.2s ease",
                    "&:hover": {
                      backgroundColor: ({ palette: { light } }) => light.main,
                      cursor: "pointer"
                    }
                  }}
                  onClick={() => clickViewHandler(reservation.id)}
                >
                  <SoftBox flexGrow={1}>
                    <NotificationItem
                      image={<InitialsAvatar name={reservation.name || ""} size={36} />}
                      title={[`${reservation.name || t('Guest')}`, reservation.phone ? ` • ${reservation.phone}` : ""]}
                      date={`${t('Check-in')}: ${formattedPeriod}`}
                    />
                  </SoftBox>
                  
                  {/* Status Visibility Badge */}
                  <SoftBox ml={1}>
                    <SoftBadge
                      variant="gradient"
                      badgeContent={t(reservation.status || 'pending')}
                      color={getBadgeColor(reservation.status)}
                      size="xs"
                      container
                    />
                  </SoftBox>
                </SoftBox>
                
                {index < upcomingReservations.length - 1 && (
                  <Divider sx={{ my: 1, opacity: 0.5 }} />
                )}
              </SoftBox>
            );
          })
        ) : (
          <SoftBox py={2} textAlign="center">
            <SoftTypography variant="button" color="text" fontWeight="medium">
              {t('No upcoming reservations recorded for this asset')}
            </SoftTypography>
          </SoftBox>
        )}
      </SoftBox>
    </Card>
  );
}

NextEvents.defaultProps = {
  reservations: [],
};

NextEvents.propTypes = {
  reservations: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      start: PropTypes.string,
      end: PropTypes.string,
      name: PropTypes.string,
      phone: PropTypes.string,
      status: PropTypes.string,
    })
  ),
};

export default NextEvents;