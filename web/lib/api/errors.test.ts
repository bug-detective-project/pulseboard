import { describe, expect, it } from 'vitest';
import { ApiError, readAnswer, UNREACHABLE } from './errors';

async function failure(response: Response): Promise<ApiError> {
  try {
    await readAnswer(response);
  } catch (error) {
    return error as ApiError;
  }
  throw new Error('readAnswer did not fail');
}

describe('readAnswer', () => {
  it('passes on the API\'s own message and fields', async () => {
    const error = await failure(Response.json({ error: 'Check the highlighted fields', fields: { days: 'Choose 7, 30, 90 or 365 days' } }, { status: 422 }));
    expect(error).toMatchObject({ message: 'Check the highlighted fields', status: 422, fields: { days: 'Choose 7, 30, 90 or 365 days' } });
  });

  it('says the API is not answering when the site could not reach it', async () => {
    // What the site's /api answers when nothing listens behind it.
    const error = await failure(new Response('Internal Server Error', { status: 500 }));
    expect(error).toMatchObject({ message: UNREACHABLE, status: 500 });
  });
});
