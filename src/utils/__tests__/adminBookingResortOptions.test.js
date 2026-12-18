import {
  ADMIN_BOOKING_RESORT_FILTER_OPTIONS,
  getNamedAdminBookingResortFilterOptions,
} from '../adminBookingResortOptions';

describe('getNamedAdminBookingResortFilterOptions', () => {
  it('omits the empty all-resorts option so toolbars do not render a blank menu item', () => {
    const options = getNamedAdminBookingResortFilterOptions();

    expect(options.every((option) => option.value && option.label)).toBe(true);
    expect(options.map((option) => option.value)).not.toContain('');
    expect(options).toHaveLength(ADMIN_BOOKING_RESORT_FILTER_OPTIONS.length - 1);
  });

  it('returns only the locked resort when a resort admin cannot change the filter', () => {
    expect(getNamedAdminBookingResortFilterOptions('CHAPELCO')).toEqual([
      { value: 'CHAPELCO', label: 'Chapelco' },
    ]);
  });
});
