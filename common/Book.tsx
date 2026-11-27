import Link from "next/link";

type BookProps = { serviceId: string };

export default function Book({ serviceId }: BookProps) {
  return (
    <Link
      href={{ pathname: "/book", query: { service: serviceId } }}
      className="mt-4 inline-flex items-center justify-center rounded-md px-3 py-2 text-sm font-bold bg-accent text-white shadow-sm transition-transform duration-200 active:scale-[0.98]"
    >
      Book
    </Link>
  );
}
