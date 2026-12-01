import PropTypes from 'prop-types';

import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';

// Article tags (labels only: there is no page per tag)

export default function PostTags({ tags = [] }) {
  return (
    <Stack direction="row" flexWrap="wrap" useFlexGap spacing={1}>
      {tags.map((tag) => (
        <Chip key={tag} size="small" variant="soft" label={`#${tag}`} />
      ))}
    </Stack>
  );
}

PostTags.propTypes = {
  tags: PropTypes.array,
};
