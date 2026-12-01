'use client';

import PropTypes from 'prop-types';
import { useMemo, useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Container from '@mui/material/Container';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';

import { useBoolean } from 'src/hooks/use-boolean';
import Iconify from 'src/components/iconify';

import SupportNav from './faqs-nav';
import SupportHero from './faqs-hero';
import SupportContent from './faqs-content';
import { faqStrings } from './faqs-strings';

export default function FaqsView({ faqData, lang = 'en' }) {
  const s = faqStrings(lang);
  const theme = useTheme();
  const mobileOpen = useBoolean();

  const [selectedTopic, setTopic] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const { topics, allFaqs } = useMemo(() => {
    const faqSubjectsData = faqData?.faqsubjects || [];
    const faqsData = faqData?.faqs || [];

    const topicsData = faqSubjectsData.map((subject) => ({
      id: subject.id,
      title: subject.attributes.name,
      icon: subject.attributes.picture,
    }));

    return { topics: topicsData, allFaqs: faqsData };
  }, [faqData]);

  // First topic until one is picked. It used to be set in an effect, so the server HTML (what
  // Google reads, and what shows before the page loads) said "No questions found".
  const topic = selectedTopic || topics[0]?.title || '';

  // All topics are on the page (one after the other): picking one scrolls to it.
  const sectionId = (id) => `faq-topic-${id}`;
  const handleChangeTopic = useCallback(
    (_, newValue) => {
      setTopic(newValue);
      setSearchQuery('');
      const target = topics.find((t) => t.title === newValue);
      if (target) {
        setTimeout(() => {
          document.getElementById(sectionId(target.id))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 0);
      }
    },
    [topics]
  );

  // Highlight the topic being read in the menu
  useEffect(() => {
    if (searchQuery.trim() || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        const hit = visible[0] && topics.find((t) => sectionId(t.id) === visible[0].target.id);
        if (hit) setTopic(hit.title);
      },
      { rootMargin: '-100px 0px -55% 0px' }
    );
    topics.forEach((t) => {
      const el = document.getElementById(sectionId(t.id));
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [topics, searchQuery]);

  const cardSx = {
    p: { xs: 3, md: 4 },
    borderRadius: 3,
    border: `solid 1px ${alpha(theme.palette.grey[500], 0.12)}`,
    boxShadow: `0 12px 32px -4px ${alpha(theme.palette.common.black, 0.04)}`,
    bgcolor: 'background.paper',
  };

  const faqsByTopic = useMemo(
    () =>
      topics
        .map((t) => ({ ...t, faqs: allFaqs.filter((faq) => faq.relationships?.faqsubject?.data?.id === t.id) }))
        .filter((t) => t.faqs.length > 0),
    [topics, allFaqs]
  );

  // Filter FAQs based on tab or active search query
  const filteredFaqs = useMemo(() => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return allFaqs.filter(
        (faq) =>
          faq.attributes.question.toLowerCase().includes(q) ||
          faq.attributes.answer.toLowerCase().includes(q)
      );
    }

    const currentSubject = topics.find((t) => t.title === topic);
    if (!currentSubject) return [];

    return allFaqs.filter(
      (faq) => faq.relationships?.faqsubject?.data?.id === currentSubject.id
    );
  }, [allFaqs, topics, topic, searchQuery]);

  return (
    <Box sx={{ pb: { xs: 8, md: 12 },  }}>
      <SupportHero searchQuery={searchQuery} onSearchChange={setSearchQuery} lang={lang} />

      {/* Phones: topics as a scrolling row (they were hidden in a side menu), menu for contact */}
      <Stack
        direction="row"
        alignItems="center"
        spacing={1}
        sx={{
          py: 1.5,
          pl: 2,
          pr: 1,
          display: { md: 'none' },
          bgcolor: 'background.paper',
          borderBottom: `solid 1px ${theme.palette.divider}`,
        }}
      >
        <Stack direction="row" spacing={1} sx={{ flexGrow: 1, overflowX: 'auto', '&::-webkit-scrollbar': { display: 'none' } }}>
          {faqsByTopic.map((t) => (
            <Chip
              key={t.id}
              label={t.title}
              onClick={() => handleChangeTopic(null, t.title)}
              color={topic === t.title && !searchQuery ? 'primary' : 'default'}
              variant={topic === t.title && !searchQuery ? 'filled' : 'outlined'}
              sx={{ flexShrink: 0, fontWeight: 600 }}
            />
          ))}
        </Stack>
        <IconButton onClick={mobileOpen.onTrue} aria-label={s.openTopics} sx={{ flexShrink: 0 }}>
          <Iconify icon="solar:hamburger-menu-bold-duotone" />
        </IconButton>
      </Stack>

      <Container maxWidth="lg" sx={{ mt: { xs: 4, md: 6 } }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={{ xs: 3, md: 5 }}>
          <SupportNav
            data={topics}
            topic={topic}
            open={mobileOpen.value}
            onChangeTopic={handleChangeTopic}
            onClose={mobileOpen.onFalse}
            lang={lang}
          />

          <Stack spacing={3} sx={{ flexGrow: 1, minWidth: 0 }}>
            {searchQuery.trim() ? (
              <Card elevation={0} sx={cardSx}>
                <Typography variant="h4" component="h2" sx={{ fontWeight: 800, mb: 3, fontSize: { xs: 22, md: 26 }, lineHeight: 1.3 }}>
                  {s.results(searchQuery)}
                </Typography>
                <SupportContent contents={filteredFaqs} lang={lang} />
              </Card>
            ) : (
              faqsByTopic.map((t) => (
                <Card key={t.id} id={sectionId(t.id)} elevation={0} sx={{ ...cardSx, scrollMarginTop: 96 }}>
                  <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 3 }}>
                    <Box
                      sx={{
                        width: 40,
                        height: 40,
                        flexShrink: 0,
                        borderRadius: 1.5,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'primary.main',
                        bgcolor: alpha(theme.palette.primary.main, 0.1),
                      }}
                    >
                      <Iconify icon="solar:question-square-bold-duotone" width={22} />
                    </Box>
                    <Typography variant="h4" component="h2" sx={{ fontWeight: 800, fontSize: { xs: 20, md: 24 }, lineHeight: 1.3 }}>
                      {t.title}
                    </Typography>
                  </Stack>
                  <SupportContent contents={t.faqs} lang={lang} />
                </Card>
              ))
            )}
          </Stack>
        </Stack>
      </Container>
    </Box>
  );
}

FaqsView.propTypes = {
  faqData: PropTypes.object,
  lang: PropTypes.string,
};
