import { conversationsFromResponse } from '../chatConversations';

describe('conversationsFromResponse', () => {
  it('reads a bare array from GET /api/chat/conversations', () => {
    expect(conversationsFromResponse([{ id: 1 }])).toEqual([{ id: 1 }]);
  });

  it('reads a wrapped conversations payload', () => {
    expect(conversationsFromResponse({ conversations: [{ id: 2 }] })).toEqual([{ id: 2 }]);
  });

  it('returns an empty list for unexpected payloads', () => {
    expect(conversationsFromResponse(null)).toEqual([]);
    expect(conversationsFromResponse({})).toEqual([]);
  });
});
