import { auth } from "@/app/(auth)/auth";
import { redirect } from "next/navigation";

export default async function EarnLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen w-full flex-col">
      <main className="flex-1">{children}</main>
    </div>
  );
}
