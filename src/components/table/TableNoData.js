// @mui
import PropTypes from 'prop-types';
import { TableRow, TableCell } from '@mui/material';
//
import EmptyContent from '../EmptyContent';

// ----------------------------------------------------------------------

TableNoData.propTypes = {
  isNotFound: PropTypes.bool,
  title: PropTypes.string,
  hideImage: PropTypes.bool,
  colSpan: PropTypes.number,
};

export default function TableNoData({
  isNotFound,
  title = "You don't have Clients. Go and create!",
  hideImage = false,
  colSpan = 9,
}) {
  return (
    <>
      {isNotFound ? (
        <TableRow>
          <TableCell colSpan={colSpan}>
            <EmptyContent
              title={title}
              img={hideImage ? false : undefined}
              sx={
                hideImage
                  ? {
                      py: 4,
                      '& .MuiTypography-h5': {
                        typography: 'body1',
                        color: 'text.secondary',
                        fontWeight: 400,
                        maxWidth: 480,
                        mx: 'auto',
                      },
                    }
                  : { '& span.MuiBox-root': { height: 160 } }
              }
            />
          </TableCell>
        </TableRow>
      ) : (
        <TableRow>
          <TableCell colSpan={colSpan} sx={{ p: 0 }} />
        </TableRow>
      )}
    </>
  );
}
