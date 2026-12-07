const AuthSubmitButton = ({
  isSubmitting,
  loadingText,
  children,
}) => (
  <button
    type="submit"
    className="auth-form__submit"
    disabled={isSubmitting}
    aria-busy={isSubmitting}
  >
    {isSubmitting && (
      <span
        className="auth-form__spinner"
        aria-hidden="true"
      />
    )}

    {isSubmitting ? loadingText : children}
  </button>
);

export default AuthSubmitButton;
