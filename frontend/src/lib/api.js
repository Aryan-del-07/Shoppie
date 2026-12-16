const API_URL = process.env.REACT_APP_API_URL || '';

export const apiRequest = async (path, options = {}) => {
  const { headers = {}, json, body, ...requestOptions } = options;
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  const requestBody = json === undefined ? body : JSON.stringify(json);
  const defaultHeaders = json !== undefined || (body !== undefined && !isFormData)
    ? { 'Content-Type': 'application/json' }
    : {};

  const response = await fetch(`${API_URL}${path}`, {
    ...requestOptions,
    headers: { ...defaultHeaders, ...headers },
    ...(requestBody === undefined ? {} : { body: requestBody }),
  });

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message = data && typeof data === 'object' ? data.message : data;
    const error = new Error(message || 'Request failed');
    error.status = response.status;
    throw error;
  }

  return data;
};

export const authHeader = (user) => {
  const currentUser = user === undefined
    ? JSON.parse(localStorage.getItem('userInfo') || 'null')
    : user;
  return currentUser?.token ? { Authorization: `Bearer ${currentUser.token}` } : {};
};
