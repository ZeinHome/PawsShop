export const getApiError = (
  error,
  defaultMessage = "Сталася помилка",
) => {
  if (!error) {
    return defaultMessage;
  }

  if (
    error.response &&
    error.response.data &&
    error.response.data.message
  ) {
    return error.response.data.message;
  }

  if (error.message) {
    return error.message;
  }

  return defaultMessage;
};
