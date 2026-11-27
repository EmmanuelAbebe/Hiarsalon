export default function About() {
  return (
    <section className="font-sans grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-screen p-8 pb-20 gap-16 sm:p-20">
      <div className="flex flex-col gap-8 row-start-2 items-center sm:items-start">
        <h1 className="text-4xl font-bold">About This App</h1>
        <p className="font-mono text-sm/6 text-center sm:text-left max-w-xl">
          This is a sample Next.js application demonstrating the use of the App
          Router and Tailwind CSS for styling. It includes multiple pages,
          including this About page, to showcase navigation and layout
          capabilities.
        </p>
      </div>
    </section>
  );
}
