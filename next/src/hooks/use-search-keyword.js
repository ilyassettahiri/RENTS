'use client';

import { Suspense, useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { useSearchParams } from 'next/navigation';

// Reads ?searchKeyword= from the address bar.
//
// Why not call useSearchParams() in the page view directly: on a cached (static) page,
// Next.js 14 skips the server render of everything inside the component that calls it, up to
// the nearest <Suspense>. The listing cards would then be missing from the HTML Google reads.
// Here only the tiny invisible <KeywordReader> calls it, inside its own <Suspense>, so it alone
// is skipped on the server. The server never used the keyword anyway (it always renders page 1
// without it).
//
// Usage: const [searchKeyword, searchKeywordReader] = useSearchKeyword();
//        ...and render {searchKeywordReader} anywhere in the view.
function KeywordReader({ onChange }) {
  const keyword = useSearchParams().get('searchKeyword');

  useEffect(() => {
    onChange(keyword);
  }, [keyword, onChange]);

  return null;
}

KeywordReader.propTypes = {
  onChange: PropTypes.func.isRequired,
};

export function useSearchKeyword() {
  const [keyword, setKeyword] = useState(null);

  const reader = (
    <Suspense fallback={null}>
      <KeywordReader onChange={setKeyword} />
    </Suspense>
  );

  return [keyword, reader];
}
