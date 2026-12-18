import PropTypes from 'prop-types';
// @mui
import { Box } from '@mui/material';
import { alpha } from '@mui/material/styles';
// components
import { IconButtonAnimate } from '../../../components/animate';

// ----------------------------------------------------------------------

CollapseButton.propTypes = {
  collapseClick: PropTypes.bool,
  onToggleCollapse: PropTypes.func,
};

export default function CollapseButton({ onToggleCollapse, collapseClick }) {
  return (
    <IconButtonAnimate
      onClick={onToggleCollapse}
      sx={{
        p: 0.75,
        borderRadius: 1.25,
        color: 'text.secondary',
        bgcolor: (theme) => alpha(theme.palette.grey[500], 0.08),
        '&:hover': {
          bgcolor: (theme) => alpha(theme.palette.grey[500], 0.16),
        },
      }}
    >
      <Box
        sx={{
          lineHeight: 0,
          display: 'flex',
          transition: (theme) =>
            theme.transitions.create('transform', {
              duration: theme.transitions.duration.shorter,
            }),
          ...(collapseClick && {
            transform: 'rotate(180deg)',
          }),
        }}
      >
        {icon}
      </Box>
    </IconButtonAnimate>
  );
}

// ----------------------------------------------------------------------

const icon = (
  <svg width="20" height="20" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" fill="none">
    <rect
      x="3"
      y="4"
      width="18"
      height="16"
      rx="2"
      stroke="currentColor"
      strokeWidth="1.75"
    />
    <path d="M9 4v16" stroke="currentColor" strokeWidth="1.75" />
    <path
      d="M14.5 12H18M14.5 12l1.75-1.75M14.5 12l1.75 1.75"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
