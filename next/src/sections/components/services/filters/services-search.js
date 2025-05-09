'use client';


import { useState, useCallback } from 'react';
import Box from '@mui/material/Box';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import SearchIcon from 'src/assets/icons/SearchIcon';

import Drawer from '@mui/material/Drawer';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import { useBoolean } from 'src/hooks/use-boolean';
import SearchKeyword from './search-keyword';
import SearchCategories from './search-categories';


// ----------------------------------------------------------------------

const defaultValues = {
  searchKeyword: '',
  searchCategories: '',
  searchLocation: '',
};

export default function ServiceSearch({ onSearch, categories, keywordCategoryMap,

  initialKeyword = '',

  initialCategory = '',
  initialLocation = '',
  sx

}) {
  const mobileOpen = useBoolean();


  const [searchs, setSearchs] = useState({
       ...defaultValues,
       searchKeyword:   initialKeyword,
       searchCategories: initialCategory,
       searchLocation:   initialLocation,
  });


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
      <Grid container spacing={5} alignItems="center" >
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
          icon="category"
          sx={sx}
          />
        </Grid>
        <Grid item xs={12} md={3}>
          <SearchCategories searchCategories={searchs.searchLocation}
          onChangeCategory={handleChangeLocation} categories={cities}
           placeholder={t('cityPlaceholder')}
          icon="location"
          sx={sx}
          />
        </Grid>

        <Grid item xs={12} md={1} sx={{ display: { xs: 'none', md: 'block' } }}>
            <Button size="large" variant="contained" color="primary" onClick={onSubmit} sx={{ minWidth: { md: 48 }, p: 4 }} aria-label="Search">
              <SearchIcon width={32} height={32} color="white"/>

            </Button>
        </Grid>

      </Grid>


      <Button size="large" variant="contained" color="primary" startIcon={<SearchIcon width={35} height={35} color="white"  />} sx={{py:3.2, mt: 8, display: { xs: 'flex', md: 'none' } }} onClick={onSubmit} aria-label="Searchpc">
          Search
      </Button>

    </>
  );


  return (
    <>

      <Box sx={{  display: { xs: 'none', md: 'block' } ,  }}>

        {renderSearchs}

      </Box>
      <Box  sx={{ mx: 4, display: { xs: 'block', md: 'none' }}}>
        <Button size="large" sx={{py:3.2, ...sx}} fullWidth color="primary" variant="contained" startIcon={<SearchIcon width={35} height={35} color="white"  />} onClick={mobileOpen.onTrue} aria-label="Searchphone">
          Search
        </Button>

      </Box>
      <Drawer
        anchor="right"
        open={mobileOpen.value}
        onClose={mobileOpen.onFalse}
        PaperProps={{
          sx: { pt: 5, px: 3, width: '90%',

            opacity: 0.7,

          },
        }}


        sx={{
          '& .MuiDrawer-paper': {
            bgcolor: '#000',           // or 'common.black'

          },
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

  initialKeyword:  PropTypes.string,
  initialCategory: PropTypes.string,
  initialLocation: PropTypes.string,
  keywordCategoryMap: PropTypes.object.isRequired,

};




const cities = [


  { value: 'marrakech', label: 'Marrakech' },
  { value: 'agadir', label: 'Agadir' },
  { value: 'casablanca', label: 'Casablanca' },
  { value: 'fes', label: 'Fes' },

  { value: 'tangier', label: 'Tangier' },
  { value: 'rabat', label: 'Rabat' },
  { value: 'meknes', label: 'Meknes' },
  { value: 'taghazout', label: 'Taghazout' },
  { value: 'oujda', label: 'Oujda' },
  { value: 'kenitra', label: 'Kenitra' },
  { value: 'sale', label: 'Sale' },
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
