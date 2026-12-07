export const createAuthRequestSequence = () => {
  let sequence = 0;

  return {
    next() {
      sequence += 1;
      return sequence;
    },
    invalidate() {
      sequence += 1;
    },
    isCurrent(requestSequence) {
      return requestSequence === sequence;
    },
  };
};

export const completeAuthenticatedSession = async (
  response,
  { setAuthenticatedUser, mergeGuestCart, closeModal },
) => {
  const user = response?.user;

  if (!user) {
    throw new Error("Ответ авторизации не содержит пользователя");
  }

  setAuthenticatedUser(user);
  await mergeGuestCart(user, response.cart || []);
  closeModal();

  return user;
};

export const registerAndAuthenticate = async (
  registerRequest,
  values,
  sessionActions,
) => {
  const { confirmPassword, ...data } = values;
  const response = await registerRequest(data);

  return completeAuthenticatedSession(response, sessionActions);
};
