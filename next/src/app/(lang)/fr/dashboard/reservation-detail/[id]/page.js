import DashboardReservationView from 'src/sections/dashboard/dashboard-reservation-view';
import PropTypes from 'prop-types';

// ----------------------------------------------------------------------

export const metadata = {
  title: 'Détail de la réservation',
};

const DashboardReservationPage = ({ params }) => <DashboardReservationView params={params} />;

DashboardReservationPage.propTypes = {
  params: PropTypes.shape({
    id: PropTypes.number.isRequired,

  }).isRequired,
};

export default DashboardReservationPage;
