'use client';

import PropTypes from 'prop-types';
import { useMemo, useState, useCallback } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Container from '@mui/material/Container';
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

  const handleChangeTopic = useCallback((_, newValue) => {
    setTopic(newValue);
    setSearchQuery('');
  }, []);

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

      {/* Mobile Drawer Toggle Bar */}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{
          py: 1.5,
          px: 2.5,
          display: { md: 'none' },
          bgcolor: 'background.paper',
          borderBottom: `solid 1px ${theme.palette.divider}`,
        }}
      >
        <Typography variant="subtitle2" color="text.secondary">
          {s.topics}{lang === 'fr' ? ' : ' : ': '}<strong>{topic}</strong>
        </Typography>
        <IconButton onClick={mobileOpen.onTrue} aria-label={s.openTopics}>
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

          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
            <Card
              elevation={0}
              sx={{
                p: { xs: 3, md: 4 },
                borderRadius: 3,
                border: `solid 1px ${alpha(theme.palette.grey[500], 0.12)}`,
                boxShadow: `0 12px 32px -4px ${alpha(theme.palette.common.black, 0.04)}`,
                bgcolor: 'background.paper',
              }}
            >
              <Typography variant="h4" component="h2" sx={{ fontWeight: 800, mb: 3 }}>
                {searchQuery ? s.results(searchQuery) : topic}
              </Typography>

              <SupportContent contents={filteredFaqs} lang={lang} />
            </Card>
          </Box>
        </Stack>
      </Container>
    </Box>
  );
}

FaqsView.propTypes = {
  faqData: PropTypes.object,
  lang: PropTypes.string,
};
