import Link from "next/link";

export default function NotFound() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-emerald-50 via-white to-emerald-50 dark:from-gray-950 dark:via-gray-900 dark:to-emerald-950/20">
      {/* Animated background elements */}
      <div className="absolute inset-0">
        {/* Gradient orbs */}
        <div className="absolute top-1/4 -left-16 h-64 w-64 rounded-full bg-gradient-to-br from-emerald-400/30 to-teal-400/30 blur-3xl animate-pulse" />
        <div className="absolute top-3/4 -right-16 h-64 w-64 rounded-full bg-gradient-to-tr from-emerald-400/30 to-blue-400/30 blur-3xl animate-pulse delay-700" />
        
        {/* Floating shapes */}
        <div className="absolute top-20 left-[10%] h-32 w-32 rounded-full bg-emerald-200/20 dark:bg-emerald-400/10 blur-2xl animate-float" />
        <div className="absolute bottom-20 right-[10%] h-40 w-40 rounded-full bg-teal-200/20 dark:bg-teal-400/10 blur-2xl animate-float delay-1000" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-48 w-48 rounded-full bg-emerald-300/10 dark:bg-emerald-400/5 blur-3xl animate-float delay-500" />
      </div>

      {/* Main content */}
      <div className="relative z-10 flex min-h-screen items-center justify-center px-4">
        <div className="w-full max-w-lg">
          {/* Card with glassmorphism effect */}
          <div className="relative overflow-hidden rounded-3xl border border-white/20 bg-white/80 backdrop-blur-xl dark:border-gray-800/50 dark:bg-gray-900/80 shadow-2xl">
            {/* Decorative gradient border */}
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/20 via-transparent to-teal-500/20 opacity-50" />
            
            <div className="relative p-8 sm:p-12">
              {/* Logo/Icon */}
              <div className="mb-8 flex justify-center">
                <div className="relative">
                  {/* Glow effect */}
                  <div className="absolute inset-0 animate-pulse rounded-full bg-emerald-500/20 blur-xl" />
                  
                  {/* Icon container */}
                  <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 shadow-lg">
                    <svg
                      className="h-12 w-12 text-white"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </div>
                </div>
              </div>

              {/* 404 Text */}
              <h1 className="mb-2 text-center text-6xl font-bold">
                <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                  404
                </span>
              </h1>

              {/* Title */}
              <h2 className="mb-4 text-center text-2xl font-bold text-gray-900 dark:text-white">
                Oops! Page not found
              </h2>

              {/* Description */}
              <p className="mb-8 text-center text-gray-600 dark:text-gray-400">
                The page you're looking for doesn't exist or has been moved. Let's get you back on track.
              </p>

              {/* CTA Button */}
              <div className="flex justify-center">
                <Link
                  href="/"
                  className="group relative inline-flex items-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-6 py-3 font-semibold text-white shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-xl"
                >
                  {/* Button shimmer effect */}
                  <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                  
                  <svg
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                    />
                  </svg>
                  <span className="relative">Back to Dashboard</span>
                </Link>
              </div>

              {/* Decorative elements */}
              <div className="absolute -bottom-8 -right-8 h-32 w-32 rounded-full bg-gradient-to-br from-emerald-400/10 to-teal-400/10 blur-2xl" />
              <div className="absolute -top-8 -left-8 h-32 w-32 rounded-full bg-gradient-to-tr from-emerald-400/10 to-blue-400/10 blur-2xl" />
            </div>
          </div>

          {/* Help text */}
          <p className="mt-8 text-center text-sm text-gray-600 dark:text-gray-400">
            Need help?{" "}
            <Link
              href="/support"
              className="font-medium text-emerald-600 transition-colors hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300"
            >
              Contact Support
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}