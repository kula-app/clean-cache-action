import { vi, describe, it, expect } from 'vitest';
import * as core from '@actions/core';
import { listCaches, deleteCache } from '../src/caches';

vi.mock('@actions/core');

function createMockOctokit(responses: { data: { actions_caches: unknown[] } }[]) {
  let callCount = 0;
  return {
    rest: {
      actions: {
        getActionsCacheList: vi.fn().mockImplementation(() => {
          const response = responses[callCount] ?? { data: { actions_caches: [] } };
          callCount++;
          return Promise.resolve(response);
        }),
        deleteActionsCacheById: vi.fn().mockResolvedValue({}),
      },
    },
  } as never;
}

const mockCache = (id: number, key: string) => ({
  id,
  ref: 'refs/heads/main',
  key,
  version: 'abc123',
  last_accessed_at: '2024-01-01T00:00:00Z',
  created_at: '2024-01-01T00:00:00Z',
  size_in_bytes: 1024,
});

describe('listCaches', () => {
  it('should return caches from a single page', async () => {
    const octokit = createMockOctokit([{ data: { actions_caches: [mockCache(1, 'key-1'), mockCache(2, 'key-2')] } }]);

    const result = await listCaches(octokit, 'owner', 'repo', 'key');

    expect(result).toHaveLength(2);
    expect(result[0].key).toBe('key-1');
    expect(result[1].key).toBe('key-2');
  });

  it('should paginate through multiple pages', async () => {
    const page1 = Array.from({ length: 100 }, (_, i) => mockCache(i + 1, `key-${i + 1}`));
    const page2 = [mockCache(101, 'key-101')];

    const octokit = createMockOctokit([{ data: { actions_caches: page1 } }, { data: { actions_caches: page2 } }]);

    const result = await listCaches(octokit, 'owner', 'repo', 'key');

    expect(result).toHaveLength(101);
  });

  it('should pass ref when provided', async () => {
    const octokit = createMockOctokit([{ data: { actions_caches: [] } }]);

    await listCaches(octokit, 'owner', 'repo', 'key', 'refs/heads/main');

    expect(octokit.rest.actions.getActionsCacheList).toHaveBeenCalledWith(
      expect.objectContaining({ ref: 'refs/heads/main' }),
    );
  });

  it('should return empty array when no caches found', async () => {
    const octokit = createMockOctokit([{ data: { actions_caches: [] } }]);

    const result = await listCaches(octokit, 'owner', 'repo', 'key');

    expect(result).toHaveLength(0);
  });
});

describe('deleteCache', () => {
  it('should return true on successful deletion', async () => {
    const octokit = createMockOctokit([]);

    const result = await deleteCache(octokit, 'owner', 'repo', 1);

    expect(result).toBe(true);
    expect(octokit.rest.actions.deleteActionsCacheById).toHaveBeenCalledWith({
      owner: 'owner',
      repo: 'repo',
      cache_id: 1,
    });
  });

  it('should return false and warn on API error', async () => {
    const octokit = createMockOctokit([]);
    vi.mocked(octokit.rest.actions.deleteActionsCacheById).mockRejectedValue(new Error('Not found'));

    const result = await deleteCache(octokit, 'owner', 'repo', 1);

    expect(result).toBe(false);
    expect(core.warning).toHaveBeenCalledWith(expect.stringContaining('Failed to delete cache ID 1'));
  });
});
