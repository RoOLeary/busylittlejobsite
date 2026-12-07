import Link from "next/link";

export default function NotFound() {
  return (
    <main className="container mx-auto flex min-h-screen max-w-lg flex-col justify-center px-4 py-16 text-center md:px-8">
      <h1 className="text-4xl font-bold tracking-tighter uppercase">Site not found</h1>
      <p className="mt-4 text-black/60">
        This host is not linked to a tenant. Seed the demo tenant or configure domains in MongoDB.
      </p>
      <Link href="/" className="btn-outline mt-10">
        Home
      </Link>
    </main>
  );
}