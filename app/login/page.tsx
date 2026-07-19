import { LoginForm } from "./login-form";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <div className="flex-1 flex items-center justify-center px-4">
      <div className="w-full max-w-[380px]">
        <div className="text-center mb-8">
          <div
            className="text-2xl font-extrabold uppercase tracking-wide leading-tight"
            style={{
              background: "linear-gradient(135deg,#fff,#A8E063)",
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
            }}
          >
            Meloni
            <br />
            <span className="text-lg">Business Hub</span>
          </div>
        </div>
        <LoginForm next={next} />
      </div>
    </div>
  );
}
