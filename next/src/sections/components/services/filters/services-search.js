'use client';


import { useState, useCallback } from 'react';
import Box from '@mui/material/Box';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import CategoryIcon from 'src/assets/icons/CategoryIcon';
import LocationIcon from 'src/assets/icons/LocationIcon';
import SearchIcon from 'src/assets/icons/SearchIcon';

import Stack from '@mui/material/Stack';
import Drawer from '@mui/material/Drawer';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import { useBoolean } from 'src/hooks/use-boolean';
import { useResponsive } from 'src/hooks/use-responsive';
import Iconify from 'src/components/iconify';
import SearchKeyword from './search-keyword';
import SearchLocation from './search-location';
import SearchCategories from './search-categories';


// ----------------------------------------------------------------------

const defaultValues = {
  searchKeyword: '',
  searchCategories: '',
  searchLocation: '',
};

export default function ServiceSearch({ onSearch, categories, keywordCategoryMap,  sx }) {
  const mdUp = useResponsive('up', 'md');
  const mobileOpen = useBoolean();
  const [searchs, setSearchs] = useState(defaultValues);


  const { t } = useTranslation();



  const handleChangeKeyword = useCallback((newValue) => {
    const mappedCategory = keywordCategoryMap[newValue] || ''; // Get the mapped category or default to empty
    setSearchs((prevSearchs) => ({
      ...prevSearchs,
      searchKeyword: newValue,
      searchCategories: mappedCategory, // Update the category based on the selected suggestion
    }));
  }, [keywordCategoryMap]);



  const handleChangeCategory = useCallback((newValue) => {
    setSearchs((prevSearchs) => ({ ...prevSearchs, searchCategories: newValue }));
  }, []);

  const handleChangeLocation = useCallback((newValue) => {
    setSearchs((prevSearchs) => ({ ...prevSearchs, searchLocation: newValue }));
  }, []);

  const onSubmit = () => {
    // Only include non-empty Searchs
    const nonEmptySearchs = Object.keys(searchs).reduce((acc, key) => {
      if (searchs[key]) {
        acc[key] = searchs[key];
      }
      return acc;
    }, {});

    onSearch(nonEmptySearchs);

    mobileOpen.onFalse();

  };

  const renderSearchs = (
    <>
      <Grid container spacing={2.5} alignItems="center" >
        <Grid item xs={12} md={5}>
          <SearchKeyword searchKeyword={searchs.searchKeyword}
          onChangeKeyword={handleChangeKeyword}
          keywordCategoryMap={keywordCategoryMap}
          mobileOpen={mobileOpen}
          placeholder={t('searchPlaceholder')}
          onSearch={onSearch}
          sx={sx}
          />
        </Grid>
        <Grid item xs={12} md={3}>
          <SearchCategories searchCategories={searchs.searchCategories}
          onChangeCategory={handleChangeCategory}
          categories={categories}  placeholder={t('categoryPlaceholder')}
          icon="carbon:inventory-management"
          sx={sx}
          />
        </Grid>
        <Grid item xs={12} md={3}>
          <SearchCategories searchCategories={searchs.searchLocation}
          onChangeCategory={handleChangeLocation} categories={cities}
           placeholder={t('cityPlaceholder')}
          icon="carbon:location"
          sx={sx}
          />
        </Grid>

        <Grid item xs={12} md={1} sx={{ display: { xs: 'none', md: 'block' } }}>
            <Button size="large" variant="contained" color="primary" onClick={onSubmit} sx={{ minWidth: { md: 48 },py: 4, px:4 }}>
              <SearchIcon width={32} height={32} color='white'/>

            </Button>
        </Grid>

      </Grid>


      <Button size="large" variant="contained" color="primary" startIcon={<SearchIcon width={28} height={28} color='white'/>} sx={{ mt: 2.5, display: { xs: 'flex', md: 'none' } }} onClick={onSubmit}>
          Search
      </Button>

    </>
  );


  return (
    <>

      <Box sx={{  display: { xs: 'none', md: 'block' } ,  }}>

        {renderSearchs}

      </Box>
      <Box  sx={{  display: { xs: 'block', md: 'none' }}}>
        <Button sx={{ py: 1.5,...sx}} fullWidth color="primary" variant="contained" startIcon={<SearchIcon width={28} height={28} color='white' />} onClick={mobileOpen.onTrue}>
          Search
        </Button>

      </Box>
      <Drawer
        anchor="right"
        open={mobileOpen.value}
        onClose={mobileOpen.onFalse}
        PaperProps={{
          sx: { pt: 5, px: 3, width: 320 },
        }}
      >
        {renderSearchs}
      </Drawer>
    </>
  );
}
ServiceSearch.propTypes = {
  onSearch: PropTypes.func.isRequired,

  categories: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
    })
  ).isRequired,

  sx: PropTypes.object,


  keywordCategoryMap: PropTypes.object.isRequired,

};




const cities = [
  { value: 'casablanca', label: 'Casablanca' },
  { value: 'marrakech', label: 'Marrakech' },
  { value: 'fes', label: 'Fes' },
  { value: 'sale', label: 'Sale' },
  { value: 'tangier', label: 'Tangier' },
  { value: 'rabat', label: 'Rabat' },
  { value: 'meknes', label: 'Meknes' },
  { value: 'oujda', label: 'Oujda' },
  { value: 'kenitra', label: 'Kenitra' },
  { value: 'agadir', label: 'Agadir' },
  { value: 'tetouan', label: 'Tetouan' },
  { value: 'safi', label: 'Safi' },
  { value: 'temara', label: 'Temara' },
  { value: 'inzegan', label: 'Inzegan' },
  { value: 'mohammedia', label: 'Mohammedia' },
  { value: 'laayoune', label: 'Laayoune' },
  { value: 'khouribga', label: 'Khouribga' },
  { value: 'beni-mellal', label: 'Beni Mellal' },
  { value: 'el-jadida', label: 'El Jadida' },
  { value: 'taza', label: 'Taza' },
  { value: 'ait-melloul', label: 'Ait Melloul' },
  { value: 'nador', label: 'Nador' },
  { value: 'settat', label: 'Settat' },
  { value: 'ksar-el-kbir', label: 'Ksar El Kbir' },
  { value: 'larache', label: 'Larache' },
  { value: 'khemisset', label: 'Khemisset' },
  { value: 'guelmim', label: 'Guelmim' },
  { value: 'berrechid', label: 'Berrechid' },
  { value: 'wad-zam', label: 'Wad Zam' },
  { value: 'fikih-ben-saleh', label: 'Fkih Ben Saleh' },
  { value: 'taourirt', label: 'Taourirt' },
  { value: 'berkane', label: 'Berkane' },
  { value: 'sidi-slimane', label: 'Sidi Slimane' },
  { value: 'errachidia', label: 'Errachidia' },
  { value: 'sidi-kacem', label: 'Sidi Kacem' },
  { value: 'khenifra', label: 'Khenifra' },
  { value: 'tifelt', label: 'Tifelt' },
  { value: 'ouarzazate', label: 'Ouarzazate' },
  { value: 'zagora', label: 'Zagora' },
  { value: 'taghazout', label: 'Taghazout' },
  { value: 'essaouira', label: 'Essaouira' },
  { value: 'taroudant', label: 'Taroudant' },
  { value: 'el-kelaa-des-sraghna', label: 'El Kelaa des Sraghna' },
  { value: 'oulad-teima', label: 'Oulad Teima' },
  { value: 'youssoufia', label: 'Youssoufia' },
  { value: 'sefrou', label: 'Sefrou' },
  { value: 'ben-guerir', label: 'Ben Guerir' },
  { value: 'tan-tan', label: 'Tan-Tan' },
  { value: 'ouazzane', label: 'Ouazzane' },
  { value: 'guercif', label: 'Guercif' },
  { value: 'dakhla', label: 'Dakhla' },
  { value: 'hoceima', label: 'Hoceima' }
];
