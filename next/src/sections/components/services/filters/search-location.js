import PropTypes from 'prop-types';


import CountrySelect from 'src/components/country-select';

// ----------------------------------------------------------------------


const cities = [
  { label: 'Agadir' },
  { label: 'Marrakech' },
  { label: 'Casablanca' },

  { label: 'Fes' },

  { label: 'Tangier' },
  { label: 'Rabat' },
  { label: 'Taghazout' },



  { label: 'Tetouan' },
  { label: 'Essaouira' },




  { label: 'Ouarzazate' },
  { label: 'Chefchaouen' },
  { label: 'Merzouga' },


  { label: 'Errachidia' },




  { label: 'Dakhla' },
  { label: 'Hoceima' }
];



export default function SearchLocation({ searchLocation, onChangeLocation, sx }) {
  return (
    <CountrySelect
      fullWidth
      hiddenLabel
      placeholder="Locations"
      value={searchLocation}
      onChange={(event, newValue) => onChangeLocation(newValue)}
      options={cities.map((option) => option.label)}
      getOptionLabel={(option) => option}
      sx={sx}
    />
  );
}

SearchLocation.propTypes = {
  searchLocation: PropTypes.string,
  onChangeLocation: PropTypes.func,
  sx: PropTypes.object,
};
