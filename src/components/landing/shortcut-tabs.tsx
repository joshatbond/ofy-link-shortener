import { LinkIcon, QrCode } from 'lucide-react'

const tabClass =
  'shortcut-tabs__item focus-visible:outline-ofy-orange relative flex w-(--shortcut-tab-size) min-h-17 items-center justify-center rounded-full pt-[0.55rem] pb-[0.85rem] text-ofy-blue no-underline focus-visible:outline-2 focus-visible:outline-offset-[0.35rem]'

export function ShortcutTabs() {
  return (
    <div className="shortcut-tabs grid grid-rows-[auto_1fr]">
      <nav
        aria-label="Shortcut type"
        className="relative z-1 mt-11 max-w-full rounded-t-3xl px-5"
      >
        <span className="shortcut-tabs__notch bg-ofy-copy pointer-events-none absolute rounded-t-lg">
          <span className="absolute inset-x-0 bottom-0 h-0">
            <svg
              className="absolute bottom-0 left-px size-5 -translate-x-full"
              viewBox="0 0 20 20"
            >
              <path
                className="fill-ofy-copy"
                d="M20 0C20 11.046 11.046 20 0 20h20V0z"
              />
            </svg>

            <svg
              className="absolute right-px bottom-0 size-5 translate-x-full -scale-x-100"
              viewBox="0 0 20 20"
            >
              <path
                className="fill-ofy-copy"
                d="M20 0C20 11.046 11.046 20 0 20h20V0z"
              />
            </svg>
          </span>
        </span>

        <ul className="relative z-1 m-0 grid list-none grid-cols-[1fr_auto_auto_1fr] gap-x-(--shortcut-tab-gap) p-0">
          <li className="col-start-2">
            <a
              id="short-link"
              className={tabClass}
              href="#short-link-panel"
              aria-controls="short-link-panel"
            >
              <LinkIcon aria-hidden="true" className="size-[1.7rem]" />

              <span className="sr-only">Short link</span>
            </a>
          </li>

          <li className="col-start-3">
            <a
              id="qr-code"
              className={tabClass}
              href="#qr-code-panel"
              aria-controls="qr-code-panel"
            >
              <QrCode aria-hidden="true" className="size-[1.7rem]" />

              <span className="sr-only">QR code</span>
            </a>
          </li>
        </ul>
      </nav>

      <section
        id="short-link-panel"
        className="bg-ofy-copy hidden w-full scroll-mt-20 rounded-3xl text-center text-white"
        aria-labelledby="short-link"
        tabIndex={-1}
      >
        <h3 className="text-xl">Short link</h3>

        <p className="mt-[0.35rem]">A short link for a destination.</p>
      </section>

      <section
        id="qr-code-panel"
        className="bg-ofy-copy hidden w-full scroll-mt-20 rounded-3xl text-center text-white"
        aria-labelledby="qr-code"
        tabIndex={-1}
      >
        <h3 className="text-xl">QR code</h3>

        <p className="mt-[0.35rem]">A QR code for a destination.</p>
      </section>
    </div>
  )
}
