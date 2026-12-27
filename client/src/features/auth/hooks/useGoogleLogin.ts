export function useGoogleLogin() {
  const login = () => {
    window.location.assign(`${import.meta.env.VITE_API_URL}/api/v1/auth/google`);
  };

  return { login };
}
