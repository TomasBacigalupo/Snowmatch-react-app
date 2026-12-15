import PropTypes from 'prop-types';
import {
  Box,
  Card,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  Typography,
} from '@mui/material';
import Scrollbar from '../../../../components/Scrollbar';
import { TableHeadCustom, TableNoData } from '../../../../components/table';
import AdminBookingIntentTableRow from '../list/AdminBookingIntentTableRow';

const SKELETON_ROWS = 6;

TodayIntentsSection.propTypes = {
  title: PropTypes.string,
  emptyMessage: PropTypes.string,
  loading: PropTypes.bool,
  intents: PropTypes.array,
  tableHead: PropTypes.array,
  onRefreshIntents: PropTypes.func,
};

export default function TodayIntentsSection({
  title,
  emptyMessage,
  loading,
  intents,
  tableHead,
  onRefreshIntents,
}) {
  return (
    <Card sx={{ mb: 3 }}>
      <Box sx={{ px: 3, pt: 3, pb: 2 }}>
        <Typography variant="h6">{title}</Typography>
        {!loading && intents.length === 0 && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            {emptyMessage}
          </Typography>
        )}
      </Box>

      <Scrollbar>
        <TableContainer sx={{ minWidth: 1200 }}>
          <Table size="medium">
            <TableHeadCustom headLabel={tableHead} appendTrailingActionsLabel={false} />
            <TableBody>
              {loading
                ? Array.from({ length: SKELETON_ROWS }).map((_, index) => (
                    <TableRow key={`intent-skeleton-${index}`}>
                      {tableHead.map((headCell) => (
                        <TableCell key={headCell.id} align={headCell.align}>
                          <Skeleton animation="wave" width="80%" height={24} />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                : intents.map((row) => (
                    <AdminBookingIntentTableRow
                      key={row.id}
                      row={row}
                      onRefreshIntents={onRefreshIntents}
                    />
                  ))}
              {!loading && intents.length === 0 && (
                <TableNoData isNotFound title={emptyMessage} hideImage />
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Scrollbar>
    </Card>
  );
}
