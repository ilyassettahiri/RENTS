'use client';

import PropTypes from 'prop-types';

import ServerErrorView from 'src/sections/error/server-error-view';

// A page that failed on the server (API not answering): a clear message with "Try again"
// instead of Next.js's blank "Application error" screen.
export default function Error({ reset }) {
  return <ServerErrorView lang="en" reset={reset} />;
}

Error.propTypes = {
  reset: PropTypes.func,
};
