'use client'

export default function Error({ reset }: { reset: () => void }) {
  return (
    <div className="mx-auto flex min-h-[60vh] w-full max-w-5xl items-center justify-center px-4">
      <div className="w-full rounded-xl border border-red-200 bg-red-50 p-6 text-center">
        <p className="text-lg font-semibold text-red-700">Something went wrong</p>
        <p className="mt-1 text-sm text-red-600">We could not load this page right now.</p>
        <button
          className="mt-4 rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700"
          onClick={reset}
        >
          Try again
        </button>
      </div>
    </div>
  )
}
