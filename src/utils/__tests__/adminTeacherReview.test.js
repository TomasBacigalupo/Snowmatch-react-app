import { buildTeacherReviewSummaryParams } from '../adminTeacherReview';

describe('buildTeacherReviewSummaryParams', () => {
  it('omits resort when the review list is unfiltered', () => {
    expect(buildTeacherReviewSummaryParams()).toEqual({});
    expect(buildTeacherReviewSummaryParams({ resort: '' })).toEqual({});
    expect(buildTeacherReviewSummaryParams({ resort: '   ' })).toEqual({});
  });

  it('sends the selected resort so top stats match the list filter', () => {
    expect(buildTeacherReviewSummaryParams({ resort: 'CERRO_CATEDRAL' })).toEqual({
      resort: 'CERRO_CATEDRAL',
    });
  });
});
