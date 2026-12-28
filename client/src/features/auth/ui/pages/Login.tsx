const apiBaseUrl = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");

const Login = () => {
  return (
    <div className="h-screen w-screen flex flex-col justify-center items-center">
      <h1 className="text-5xl">Login Page</h1>
      <a
        href={`${apiBaseUrl}/api/v1/auth/google`}
        className="m-10 p-5 border border-black rounded-full"
      >
        Login with google
      </a>
    </div>
  );
};

export default Login;
