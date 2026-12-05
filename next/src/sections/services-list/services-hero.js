'use client';


import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';

import { bgGradient } from 'src/theme/css';
import { useTranslate } from 'src/locales/use-locales';

import Iconify from 'src/components/iconify';

// Banner photo per page. The stores cover on the CDN (categoriescover/stores.jpg) shows city
// towers that are not Morocco: the stores page uses the rental car on the Agadir coast instead.
// Remove "stores" here once a Moroccan stores.jpg is uploaded to the CDN.
// services.jpg is a foreign beach-rescue photo (2026-12-02): the Moroccan surf cover instead,
// until a real storage photo of banner size (1300px+) is uploaded as categoriescover/services.jpg.
// riads.jpg does not exist on the CDN (the riad page showed a broken banner): the villas photo.
const COVER_FOR = { stores: 'cars', services: 'surf', riads: 'villas' };
const COVER_BASE = `${process.env.NEXT_PUBLIC_STATIC_IMAGE_BASE_URL}/categoriescover`;






export default function ServicesHero({ categoryy, htitle, h1Title, resultsCount, totalCount }) {
  const { t } = useTranslate();







  return (
    <Box sx={{ minHeight: { md: '69vh' }, position: 'relative' }}>

        <Box
          sx={{
            position: 'relative',
            display: 'block',
            overflow: 'hidden',
            margin: 0,
            padding: 0,
            opacity: 1,
            alignItems: 'center',
            color: '#FFFFFF',
            zIndex: 0,
            width: '100%',
            height: '100%',
          }}
        >
                 <CarouselItem categoryy={categoryy} alt={htitle} />

        </Box>




        <Stack
            spacing={2}
            justifyContent="center"
            sx={{
              top: 0,
              height: 1,
              alignItems: 'center',
              width: '100%',
              position: 'absolute',
              color: '#FFFFFF',
              paddingLeft: {xs: '8px', lg: '50px' },
              paddingRight: {xs: '8px', lg: '50px' },
              mt: { xs: -6, md: -10 } ,
            }}
          >
              {/* Pages that pass h1Title use the visible title as their H1 (it sat at the bottom) */}
              <Typography variant="homeH1" component={h1Title ? 'h1' : 'h4'}

              sx={{
                position: 'relative',
                width: '100%',
                textAlign: 'center',
                color: 'common.white',
                // The theme's homeH1 line height (2.3) left a 40px gap when the title wraps on phones
                lineHeight: 1.25,
                textShadow: '0 2px 12px rgba(0,0,0,0.35)',
              }}

              >
              {h1Title || htitle}
              </Typography>


                    {/* Who the offers come from, and three promises (the count is in the results bar
                        below; "45 results found" repeated it) */}
                    <Typography component="p" sx={{ color: 'rgba(255,255,255,0.92)', mt: 1.5, textAlign: 'center', fontWeight: 500, fontSize: { xs: 14, md: 17 }, textShadow: '0 1px 8px rgba(0,0,0,0.45)' }}>
                      {categoryy === 'stores'
                        ? t('heroStoresLine', { count: Number(totalCount) || 0 })
                        : t('heroOffersLine', { count: Number(totalCount) || 0 })}
                    </Typography>
                    <Stack direction="row" spacing={1} justifyContent="center" flexWrap="wrap" useFlexGap sx={{ mt: 2, px: 1 }}>
                      {['heroChipVerified', 'heroChipPay', 'heroChipCancel'].map((key) => (
                        <Stack
                          key={key}
                          direction="row"
                          spacing={0.75}
                          alignItems="center"
                          sx={{ px: 1.5, py: 0.75, borderRadius: 5, bgcolor: 'rgba(255,255,255,0.16)', border: '1px solid rgba(255,255,255,0.28)', backdropFilter: 'blur(8px)' }}
                        >
                          <Iconify icon="solar:check-circle-bold" width={16} sx={{ color: '#7CFFB2' }} />
                          <Typography sx={{ color: 'common.white', fontSize: { xs: 12, md: 13 }, fontWeight: 600 }}>{t(key)}</Typography>
                        </Stack>
                      ))}
                    </Stack>


          </Stack>





    </Box>
  );
}

ServicesHero.propTypes = {

  categoryy: PropTypes.string.isRequired,
  htitle: PropTypes.string.isRequired,
  h1Title: PropTypes.string,

  resultsCount: PropTypes.number.isRequired,
  totalCount:   PropTypes.number.isRequired,

};





function CarouselItem({ categoryy, alt }) {
  const theme = useTheme();
  const cover = COVER_FOR[categoryy] || categoryy;

  const renderOverlay = (
    <Box
      sx={{
        ...bgGradient({
          startColor: `${alpha(theme.palette.common.black, 0)} 0%`,
          endColor: `${alpha(theme.palette.common.black, 0.9)} 100%`,
        }),
        backgroundColor: alpha(theme.palette.common.black, 0.1),
        top: 0,
        left: 0,
        zIndex: 8,
        width: 1,
        height: 1,
        position: 'absolute',
      }}
    />
  );

  return (
    <Box
      sx={{
        display: 'flex',
        textAlign: 'center',
        alignItems: 'center',
        position: 'relative',
        color: 'common.white',
        justifyContent: 'center',
      }}
    >
      <Stack
        alignItems="center"
        sx={{
          zIndex: 9,
          py: { xs: 35, md: 0 },
          position: { md: 'absolute' },
        }}
      />
      <Box
        sx={{
          width: 1,
          height: 1,
          position: {
            xs: 'absolute',
            md: 'relative',
          },
        }}
      >
        {renderOverlay}
        {/* Phones get the portrait version of the photo (30-58 KB instead of 60-140 KB for the
            1400px desktop photo), like the home page banner. */}
        <picture>
          <source media="(max-width: 768px)" srcSet={`${COVER_BASE}/${cover}-mobile.jpg`} />
          <Box
            component="img"
            alt={alt || ''}
            src={`${COVER_BASE}/${cover}.jpg`}
            loading="eager"
            // Largest image on first screen: fetched before the other images
            // eslint-disable-next-line react/no-unknown-property
            fetchPriority="high"
            sx={{
              display: 'block',
              width: 1,
              height: { xs: 1, md: '69vh' },
              objectFit: 'cover',
            }}
          />
        </picture>
      </Box>
    </Box>
  );
}

CarouselItem.propTypes = {
  alt: PropTypes.string,
  categoryy: PropTypes.string.isRequired,

};
