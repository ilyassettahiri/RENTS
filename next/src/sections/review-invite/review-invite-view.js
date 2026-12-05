'use client';

import PropTypes from 'prop-types';
import { useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Rating from '@mui/material/Rating';
import Container from '@mui/material/Container';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';

import { listingPath } from 'src/utils/listing-seo';
import { startsOnSite } from 'src/utils/price-display';

import httpService from 'src/services/http.service';
import { useTranslate } from 'src/locales/use-locales';

import Iconify from 'src/components/iconify';

// One-tap review page (link in the "How was your rental?" email). No sign-in: the link is signed
// for this booking by the server (Laravel App\Support\ReviewInvite). Travellers who booked as
// guests have an account with a password they never saw, so the old sign-in-first form got no
// reviews.

// Same minimum as the server (ReviewInviteController: description min:10).
const MIN_LENGTH = 10;

const IMAGE_BASE = process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL || 'https://cdn.rents.ma/storage/listingsmall/';

export default function ReviewInviteView({ id, exp, sig, initialRating = 0 }) {
  const { t, currentLang } = useTranslate();
  const lang = currentLang?.value === 'fr' ? 'fr' : 'en';
  const [state, setState] = useState({ loading: true });
  // A star tapped in the email arrives as ?rating=1..5 and is chosen already.
  const [rating, setRating] = useState(Number.isInteger(initialRating) && initialRating >= 1 && initialRating <= 5 ? initialRating : 0);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const textLength = text.trim().length;

  const query = `exp=${encodeURIComponent(exp || '')}&sig=${encodeURIComponent(sig || '')}`;

  useEffect(() => {
    let cancelled = false;
    httpService
      .get(`review-invite/${id}?${query}`)
      .then((res) => !cancelled && setState({ loading: false, data: res?.data }))
      .catch(() => !cancelled && setState({ loading: false, invalid: true }));
    return () => {
      cancelled = true;
    };
  }, [id, query]);

  const send = async () => {
    setSending(true);
    setError('');
    try {
      await httpService.post(`review-invite/${id}`, { exp, sig, rating, description: text.trim() });
      setDone(true);
    } catch (e) {
      setError(e?.reason === 'already_reviewed' ? t('reviewInviteAlready') : t('reviewInviteFailed'));
    } finally {
      setSending(false);
    }
  };

  const {data} = state;
  const listing = data?.listing;
  // Activities, tours, excursions, services: "your booking", not "your rental" / "the vehicle"
  const sfx = startsOnSite(listing?.category) ? 'Start' : '';
  const listingHref = listing?.url && listing?.city ? listingPath({ category: listing.category, city: String(listing.city).toLowerCase().replace(/\s+/g, '-'), url: listing.url }, lang) : `/${lang}`;
  const fmt = (d) => (d ? new Date(d).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '');

  let body;
  if (state.loading) {
    body = (
      <Stack alignItems="center" sx={{ py: 8 }}>
        <CircularProgress />
      </Stack>
    );
  } else if (state.invalid) {
    body = (
      <Message
        icon="solar:link-broken-bold-duotone"
        title={t('reviewInviteInvalidTitle')}
        text={t('reviewInviteInvalidText')}
        href={`/${lang}`}
        action={t('Back Home')}
        // The text said "write to us on WhatsApp" with nothing to tap: the button opens the chat
        // with the booking number already written, so the team can send a new link.
        extra={
          <Button
            variant="contained"
            color="success"
            startIcon={<Iconify icon="ic:baseline-whatsapp" />}
            href={`https://wa.me/212673044836?text=${encodeURIComponent(t('reviewInviteWhatsappText', { id }))}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t('reviewInviteWhatsapp')}
          </Button>
        }
      />
    );
  } else if (done || data?.reason === 'already_reviewed') {
    body = (
      <Message icon="solar:check-circle-bold-duotone" color="success.main" title={t('reviewInviteThanksTitle')} text={done ? t('reviewInviteThanksText') : t('reviewInviteAlready')} href={listingHref} action={t('reviewInviteSeeListing')} />
    );
  } else if (!data?.can_review) {
    body = <Message icon="solar:calendar-mark-bold-duotone" title={t('reviewInviteNotYetTitle')} text={t(`reviewInviteNotYetText${sfx}`)} href={listingHref} action={t('reviewInviteSeeListing')} />;
  } else {
    body = (
      <Stack spacing={3}>
        <Stack direction="row" spacing={2} alignItems="center">
          {listing?.picture && (
            <Box component="img" src={`${IMAGE_BASE}${listing.picture}`} alt="" sx={{ width: 88, height: 88, borderRadius: 2, objectFit: 'cover', flexShrink: 0, bgcolor: 'background.neutral' }} />
          )}
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="subtitle1">{listing?.title}</Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {listing?.city ? `${String(listing.city).replace(/\b\w/g, (c) => c.toUpperCase())} · ` : ''}
              {fmt(data.start)} – {fmt(data.end)}
            </Typography>
          </Box>
        </Stack>

        <Box>
          <Typography variant="subtitle2" sx={{ mb: 1 }}>{t('reviewInviteRating')}</Typography>
          {/* Larger stars with space between them: at 28 px a thumb often picked the star next to it */}
          <Rating
            size="large"
            value={rating}
            onChange={(e, v) => setRating(v || 0)}
            getLabelText={(v) => t('ratingStars', { count: v })}
            emptyLabelText={t('ratingEmpty')}
            sx={{ gap: { xs: 0.75, md: 0.5 }, '& .MuiRating-icon svg': { width: { xs: 44, md: 40 }, height: { xs: 44, md: 40 } } }}
          />
        </Box>

        <TextField
          multiline
          minRows={4}
          label={t('reviewInviteComment')}
          placeholder={t(`reviewInviteCommentHint${sfx}`)}
          value={text}
          onChange={(e) => setText(e.target.value)}
          inputProps={{ maxLength: 500 }}
          helperText={`${text.length}/500`}
        />

        {error && <Typography color="error" variant="body2">{error}</Typography>}

        <Button size="large" variant="contained" disabled={!rating || textLength < MIN_LENGTH || sending} onClick={send}>
          {sending ? t('reportSending') : t('reviewInviteSend')}
        </Button>
        {/* Why the button is grey: it waited silently for a rating and 10 characters, so a short
            "Super !" looked like a broken button (the server needs 10 characters too). */}
        {(!rating || textLength < MIN_LENGTH) && !sending && (
          <Typography variant="body2" sx={{ color: 'text.secondary', textAlign: 'center', mt: -1.5 }} aria-live="polite">
            {!rating ? t('reviewInviteNeedRating') : t('reviewInviteNeedText', { count: MIN_LENGTH - textLength })}
          </Typography>
        )}
        <Typography variant="caption" sx={{ color: 'text.secondary', textAlign: 'center' }}>{t('reviewInvitePublic')}</Typography>
      </Stack>
    );
  }

  return (
    <Container maxWidth="sm" sx={{ py: { xs: 6, md: 10 } }}>
      <Typography variant="h4" component="h1" sx={{ mb: 1, textAlign: 'center' }}>
        {data?.first_name && !state.invalid ? t(`reviewInviteTitleName${sfx}`, { name: String(data.first_name).replace(/(^|\s)\S/g, (c) => c.toUpperCase()) }) : t(`reviewInviteTitle${sfx}`)}
      </Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 4, textAlign: 'center' }}>{t('reviewInviteIntro')}</Typography>
      <Card sx={{ p: { xs: 2.5, md: 4 } }}>{body}</Card>
    </Container>
  );
}

ReviewInviteView.propTypes = { id: PropTypes.string.isRequired, exp: PropTypes.string, sig: PropTypes.string, initialRating: PropTypes.number };

function Message({ icon, color = 'text.secondary', title, text, href, action, extra }) {
  return (
    <Stack spacing={2} alignItems="center" sx={{ textAlign: 'center', py: 2 }}>
      <Iconify icon={icon} width={56} sx={{ color }} />
      <Typography variant="h6">{title}</Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>{text}</Typography>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ width: { xs: 1, sm: 'auto' } }}>
        {extra}
        <Button variant="outlined" href={href}>{action}</Button>
      </Stack>
    </Stack>
  );
}

Message.propTypes = { icon: PropTypes.string, color: PropTypes.string, title: PropTypes.string, text: PropTypes.string, href: PropTypes.string, action: PropTypes.string, extra: PropTypes.node };
