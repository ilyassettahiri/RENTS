import PropTypes from 'prop-types';

import Collapse from '@mui/material/Collapse';

import { usePathname } from 'src/routes/hooks';

import { useBoolean } from 'src/hooks/use-boolean';

import { NavSectionVertical } from 'src/components/nav-section';

import NavItem from './nav-item';

// ----------------------------------------------------------------------

export default function NavList({ data, onItemClick }) {
  // The shared useActiveLink only matched addresses ending with "/": the open page was never shown
  const pathname = usePathname() || '';
  const active = !!data.path && (pathname === data.path || pathname.startsWith(`${data.path}/`));

  const menuOpen = useBoolean();

  return (
    <>
      <NavItem
        open={menuOpen.value}
        onClick={menuOpen.onToggle}
        //
        title={data.title}
        path={data.path}
        //
        active={active}
        hasChild={!!data.children}
        externalLink={data.path.includes('http')}


      />

      {!!data.children && (
        <Collapse in={menuOpen.value} unmountOnExit>
          <NavSectionVertical
            data={data.children}
            onItemClick={onItemClick}  // Pass down to NavSectionVertical

            slotProps={{
              rootItem: {
                pl: 1,
                minHeight: 30,
              },
              subheader: {
                pl: 1,
              },
            }}
          />
        </Collapse>
      )}
    </>
  );
}

NavList.propTypes = {
  data: PropTypes.object,
  onItemClick: PropTypes.func,  // Prop type for onItemClick

};
