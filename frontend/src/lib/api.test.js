import { apiRequest } from './api';

describe('apiRequest', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    global.fetch = jest.fn();
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('serializes JSON requests and parses JSON responses', async () => {
    const responseData = { id: 'product-1' };
    global.fetch.mockResolvedValue({
      ok: true,
      headers: { get: () => 'application/json; charset=utf-8' },
      json: jest.fn().mockResolvedValue(responseData)
    });

    const result = await apiRequest('/api/products', {
      method: 'POST',
      json: { name: 'Mug' }
    });

    expect(global.fetch).toHaveBeenCalledWith('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Mug' })
    });
    expect(result).toEqual(responseData);
  });

  it('does not set JSON content type for FormData requests', async () => {
    const formData = new FormData();
    formData.append('name', 'Mug');
    global.fetch.mockResolvedValue({
      ok: true,
      headers: { get: () => 'application/json' },
      json: jest.fn().mockResolvedValue({ id: 'product-1' })
    });

    await apiRequest('/api/products', { method: 'POST', body: formData });

    expect(global.fetch).toHaveBeenCalledWith('/api/products', {
      method: 'POST',
      headers: {},
      body: formData
    });
  });

  it('throws an error that includes the response status and message', async () => {
    global.fetch.mockResolvedValue({
      ok: false,
      status: 401,
      headers: { get: () => 'application/json' },
      json: jest.fn().mockResolvedValue({ message: 'Unauthorized' })
    });

    await expect(apiRequest('/api/private')).rejects.toMatchObject({
      message: 'Unauthorized',
      status: 401
    });
  });
});
