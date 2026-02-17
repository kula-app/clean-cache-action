import { vi, describe, it, expect, beforeEach } from 'vitest';
import * as core from '@actions/core';
import * as github from '@actions/github';
import { run } from '../src/main';
import * as caches from '../src/caches';

vi.mock('@actions/core');
vi.mock('@actions/github');
vi.mock('../src/caches');

const mockedCore = vi.mocked(core);
const mockedGithub = vi.mocked(github);
const mockedCaches = vi.mocked(caches);

const mockCache = (id: number, key: string, sizeInBytes = 1024) => ({
  id,
  ref: 'refs/heads/main',
  key,
  version: 'abc123',
  last_accessed_at: '2024-01-01T00:00:00Z',
  created_at: '2024-01-01T00:00:00Z',
  size_in_bytes: sizeInBytes,
});

beforeEach(() => {
  mockedCore.getInput.mockImplementation((name: string) => {
    switch (name) {
      case 'key':
        return 'test-key';
      case 'ref':
        return '';
      case 'token':
        return 'fake-token';
      default:
        return '';
    }
  });

  Object.defineProperty(mockedGithub, 'context', {
    value: { repo: { owner: 'owner', repo: 'repo' } },
    configurable: true,
  });

  mockedGithub.getOctokit.mockReturnValue({} as never);
});

describe('run', () => {
  it('should delete matching caches and set output', async () => {
    mockedCaches.listCaches.mockResolvedValue([mockCache(1, 'test-key-1'), mockCache(2, 'test-key-2')]);
    mockedCaches.deleteCache.mockResolvedValue(true);

    await run();

    expect(mockedCaches.deleteCache).toHaveBeenCalledTimes(2);
    expect(mockedCore.setOutput).toHaveBeenCalledWith('deleted-count', '2');
  });

  it('should handle no caches found', async () => {
    mockedCaches.listCaches.mockResolvedValue([]);

    await run();

    expect(mockedCaches.deleteCache).not.toHaveBeenCalled();
    expect(mockedCore.setOutput).toHaveBeenCalledWith('deleted-count', '0');
    expect(mockedCore.info).toHaveBeenCalledWith('No matching caches found.');
  });

  it('should handle partial deletion failures', async () => {
    mockedCaches.listCaches.mockResolvedValue([mockCache(1, 'test-key-1'), mockCache(2, 'test-key-2')]);
    mockedCaches.deleteCache.mockResolvedValueOnce(true).mockResolvedValueOnce(false);

    await run();

    expect(mockedCore.setOutput).toHaveBeenCalledWith('deleted-count', '1');
  });

  it('should fail when key input is missing', async () => {
    mockedCore.getInput.mockImplementation((name: string) => {
      if (name === 'key') throw new Error('Input required and not supplied: key');
      if (name === 'token') return 'fake-token';
      return '';
    });

    await run();

    expect(mockedCore.setFailed).toHaveBeenCalledWith(expect.stringContaining('Input required'));
  });

  it('should fail on API error during listing', async () => {
    mockedCaches.listCaches.mockRejectedValue(new Error('API rate limit'));

    await run();

    expect(mockedCore.setFailed).toHaveBeenCalledWith(expect.stringContaining('API rate limit'));
  });
});
