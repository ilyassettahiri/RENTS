'use client';

import { useState, useEffect, useCallback, useMemo  } from 'react';
import Container from '@mui/material/Container';
import { useDebounce } from 'src/hooks/use-debounce';
import { useSetState } from 'src/hooks/use-set-state';
import { orderBy } from 'src/utils/helper';

import { useBoolean } from 'src/hooks/use-boolean';
import { useTranslation } from 'react-i18next';

import { paths as getPaths } from 'src/routes/paths';
import { useQuery } from '@tanstack/react-query';
import Typography from '@mui/material/Typography';

import { useRouter, usePathname, useSearchParams} from 'src/routes/hooks';

import CrudService from 'src/services/cruds-service';

import ServiceSearchSkeleton from 'src/sections/components/services/filters/services-search-skeleton';

import ServiceSearch from 'src/sections/components/services/filters/services-search';
import Stack from '@mui/material/Stack';

import { EmptyContent } from 'src/components/empty-content';

import { ProductSort } from 'src/sections/home/product-sort';
import { ProductSearch } from 'src/sections/home/product-search';

import { ProductFilters } from 'src/sections/home/product-filters';

import { ProductFiltersResult } from 'src/sections/home/product-filters-result';



import ServiceList from '../components/services/list/services-list';




const categories = [
  { value: 'plumbing', label: 'Plumbing' },
  { value: 'electrical-repairs', label: 'Electrical Repairs' },
  { value: 'cleaning', label: 'Cleaning Services' },
  { value: 'carpentry', label: 'Carpentry' },
  { value: 'painting', label: 'Painting Services' },
  { value: 'roofing', label: 'Roofing' },
  { value: 'landscaping', label: 'Landscaping' },
  { value: 'home-renovation', label: 'Home Renovation' },
  { value: 'air-conditioning', label: 'Air Conditioning Services' },
  { value: 'pest-control', label: 'Pest Control' },
  { value: 'handyman', label: 'Handyman Services' },
  { value: 'moving-services', label: 'Moving Services' },
  { value: 'furniture-assembly', label: 'Furniture Assembly' },
  { value: 'appliance-repair', label: 'Appliance Repair' },
  { value: 'gardening', label: 'Gardening' },
  { value: 'security-services', label: 'Security Services' },
  { value: 'interior-design', label: 'Interior Design' },
  { value: 'home-inspection', label: 'Home Inspection' },
  { value: 'window-cleaning', label: 'Window Cleaning' },
  { value: 'flooring', label: 'Flooring Installation' },
  { value: 'event-planning', label: 'Event Planning' },
  { value: 'wedding-planning', label: 'Wedding Planning' },
  { value: 'catering', label: 'Catering' },
  { value: 'personal-training', label: 'Personal Training' },
  { value: 'massage-therapy', label: 'Massage Therapy' },
  { value: 'beauty-services', label: 'Beauty Services' },
  { value: 'childcare', label: 'Childcare' },
  { value: 'elderly-care', label: 'Elderly Care' },
  { value: 'dog-walking', label: 'Dog Walking' },
  { value: 'pet-grooming', label: 'Pet Grooming' },
  { value: 'auto-repair', label: 'Auto Repair' },
  { value: 'car-wash', label: 'Car Wash' },
  { value: 'taxi-services', label: 'Taxi Services' },
  { value: 'tutoring', label: 'Tutoring' },
  { value: 'language-classes', label: 'Language Classes' },
  { value: 'music-lessons', label: 'Music Lessons' },
  { value: 'photography', label: 'Photography' },
  { value: 'videography', label: 'Videography' },
  { value: 'graphic-design', label: 'Graphic Design' },
  { value: 'web-development', label: 'Web Development' },
  { value: 'seo-services', label: 'SEO Services' },
  { value: 'digital-marketing', label: 'Digital Marketing' },
  { value: 'content-writing', label: 'Content Writing' },
  { value: 'translation', label: 'Translation Services' },
  { value: 'legal-consulting', label: 'Legal Consulting' },
  { value: 'financial-planning', label: 'Financial Planning' },
  { value: 'tax-preparation', label: 'Tax Preparation' },
  { value: 'insurance-services', label: 'Insurance Services' },
  { value: 'travel-agency', label: 'Travel Agency' }
];



const keywordCategoryMap = {


};


export default function ServicesListView() {




  const router = useRouter();


  const { i18n } = useTranslation();

  const paths = useMemo(() => getPaths(i18n.language), [i18n.language]);

  const [favorites, setFavorites] = useState([]);



  // Query for initial services
  const { data: initialData, isLoading: isInitialLoading, error: initialError } = useQuery({
    queryKey: ['services'],
    queryFn: () => CrudService.getSerice(),
    onError: (error) => {
      console.error('Failed to fetch initial services:', error);
    },
  });






  useEffect(() => {
    if (initialData?.favorites) {
      setFavorites(initialData.favorites);
    }
  }, [initialData]);






  const services = useMemo(() =>  initialData?.data || [], [initialData]);
  const isLoading = isInitialLoading ;



  const memoizedValue = useMemo(() => ({
    services,
    favorites,
    servicesLoading:  isInitialLoading,
    servicesError:  initialError,
    servicesFetching: isLoading,
    servicesEmpty: !isInitialLoading && !(services.length),
  }), [ isLoading, isInitialLoading, initialError, services, favorites,]);




  const handleFavoriteToggle = useCallback((id, isFavorite) => {
    setFavorites(prevFavorites =>
      isFavorite ? [...prevFavorites, id] : prevFavorites.filter(favId => favId !== id)
    );
  }, []);








  const handleSearch = useCallback((routeparams) => {
    const { searchLocation, searchCategories, searchKeyword } = routeparams;

    // Use "all-cities" as the default if searchLocation is empty
    const location = searchLocation || "all-cities";

    // Construct the base URL path
    let newPath = `${paths.career.root}/${location}`;
    if (searchCategories) {
      newPath += `/${searchCategories}`;
    }

    // Only add the searchKeyword if it's provided
    const searchQuery = searchKeyword ? `?searchKeyword=${searchKeyword}` : '';

    // Navigate to the new URL with router.push
    router.push(`${newPath}${searchQuery}`);
  }, [router, paths.career.root]);





  return (
    <Container
      maxWidth={false}
      sx={{
        mt: { xs: 10, md: 7 },

        paddingLeft: { lg: '50px' },
        paddingRight: { lg: '50px' },
      }}
    >




              <Typography variant="h1" component="h1" sx={{ display: 'none' }}>
                  Discover Trusted Services Across Morocco
                  From cleaning and maintenance to event planning and personal care, find reliable services near you on RENTS.ma. Explore, compare, and connect with professionals for all your needs.



              </Typography>



                    {isLoading ? (
                      <ServiceSearchSkeleton />
                    ) : (
                      <ServiceSearch
                      colorr="black"
                      categories={categories}
                      keywordCategoryMap={keywordCategoryMap}

                      onSearch={handleSearch}
                      sx={{
                        color: { md: 'common.white' },

                        placeholderColor: '#919EAB',

                        bgcolor: (theme) => ({

                          md: theme.palette.common.white, // Adjusted as `alpha` was not defined
                        }),
                      }}
                    />
                    )}




        <Stack  sx={{ my: { xs: 9, md: 5 }, }}/>









      <ServiceList jobs={services} loading={isLoading} favorites={favorites} onFavoriteToggle={handleFavoriteToggle}/>
    </Container>
  );
}




