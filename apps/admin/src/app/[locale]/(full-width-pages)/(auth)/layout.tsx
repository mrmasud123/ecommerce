import ThemeToggler from "@/components/common/theme-toggler";
import BrandLogo from "@/components/common/brand-logo";
import { site } from "@/config/site";
import { ThemeProvider } from "@/context/theme-context";
import { BarChartIcon, BoxIcon, CartIcon } from "@/icons";

const highlights = [
  { icon: BoxIcon, title: "Products & categories", text: "Add, edit and organise your catalogue." },
  { icon: CartIcon, title: "Orders", text: "Follow every order from checkout to delivery." },
  { icon: BarChartIcon, title: "Reports", text: "See how the store is doing at a glance." },
];

// Sign-in pages: the form on the left, an Alimon Express brand panel on the right (large screens).
// .theme-alimon turns the template's brand colour into the storefront's green (see globals.css).
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <div className="theme-alimon relative z-1 flex min-h-screen w-full bg-white dark:bg-gray-950">
        {children}

        <aside className="relative hidden w-1/2 overflow-hidden bg-linear-to-br from-brand-500 via-brand-600 to-brand-800 lg:flex">
          {/* Decoration: a dot grid and two soft glows */}
          <div
            aria-hidden
            className="absolute inset-0 opacity-20 [background-image:radial-gradient(rgba(255,255,255,0.7)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
          />
          <div aria-hidden className="absolute -top-24 -right-24 size-96 rounded-full bg-white/15 blur-3xl" />
          <div aria-hidden className="absolute -bottom-32 -left-20 size-112 rounded-full bg-brand-300/30 blur-3xl" />

          <div className="relative z-1 flex w-full flex-col justify-between p-12 xl:p-16">
            <BrandLogo light />

            <div className="max-w-md">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-white backdrop-blur">
                <span className="size-1.5 rounded-full bg-brand-200" />
                Admin panel
              </span>
              <h2 className="mt-5 text-4xl leading-tight font-bold text-white xl:text-5xl">
                Run your store,
                <br />
                <span className="text-brand-100">all in one place.</span>
              </h2>
              <p className="mt-4 text-base text-white/75">
                Everything behind {site.name}, from the catalogue to the doorstep.
              </p>

              <ul className="mt-10 space-y-3">
                {highlights.map(({ icon: Icon, title, text }) => (
                  <li
                    key={title}
                    className="flex items-center gap-4 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm transition hover:bg-white/15"
                  >
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white text-brand-600">
                      <Icon className="size-5" />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold text-white">{title}</span>
                      <span className="block text-sm text-white/70">{text}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <p className="text-sm text-white/60">{site.tagline}</p>
          </div>
        </aside>

        <div className="fixed inset-e-6 bottom-6 z-50 hidden sm:block">
          <ThemeToggler />
        </div>
      </div>
    </ThemeProvider>
  );
}
