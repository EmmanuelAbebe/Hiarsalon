"use client";

import React from "react";

export default function Contact() {
  const [count, setCount] = React.useState(0);
  return (
    <div className="font-sans grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-screen p-8 pb-20 gap-16 sm:p-20">
      <div className="flex flex-col gap-8 row-start-2 items-center sm:items-start">
        <h1 className="text-4xl font-bold">Contact Us</h1>
        <div>
          <button
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
            onClick={() => {
              setCount(count + 1);
            }}
          >
            Click Me
          </button>
          <span>{count > 0 ? ` (clicked ${count} times)` : ""}</span>
        </div>

        <p className="font-mono text-sm/6 text-center sm:text-left max-w-xl">
          If you have any questions or would like to get in touch, please feel
          free to reach out via email at{" "}
          <a
            href="mailto:+example@gmail.com"
            className="underline hover:text-foreground hover:underline-offset-4"
          >
            example@gmail.com
          </a>{" "}
          or call us at <a href="tel:+1234567890">+1 (234) 567-890</a>. We look
          forward to hearing from you!
        </p>
      </div>
    </div>
  );
}
