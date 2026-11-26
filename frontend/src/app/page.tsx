"use client";

import Image from "next/image";
import { ModeToggle } from "@/components/shared/mode-toggle";
import { SignUpAcc } from "@/components/auth/signup-account";
import { SignInAcc } from "@/components/auth/signin-account";
import { Button } from "@/components/ui/button";

const GITHUB_URL = "https://github.com/Umex10/chatex";

const features = [
  {
    title: "Like and comment",
    text: "Every shout has a thread. Like it, reply to it, or open the full conversation underneath.",
    image: "/comment.jpg",
    alt: "A shout with its comment thread",
  },
  {
    title: "Reshout or quote",
    text: "Pass a shout on to your followers as it is, or add your own line on top of it.",
    image: "/reshout.jpg",
    alt: "The reshout and quote menu on a shout",
  },
  {
    title: "Follow people",
    text: "Your home feed is built from the people you follow. Follower lists are public on every profile.",
    image: "/followList.jpg",
    alt: "A profile's follower list",
  },
];

const stack = [
  {
    term: "Frontend",
    detail: "Next.js, TypeScript, Tailwind CSS, Redux Toolkit with RTK Query, STOMP over WebSocket for live chat.",
  },
  {
    term: "Backend",
    detail: "Java and Spring Boot: REST API, Spring Security with JWT access and refresh tokens, Spring Data JPA.",
  },
  {
    term: "Data",
    detail: "PostgreSQL for users, shouts, follows and messages. Runs locally in Docker Compose.",
  },
  {
    term: "Tests",
    detail: "JUnit and Spring Boot integration tests, Vitest for the frontend, Playwright end-to-end against a real backend.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-paper text-ink dark:bg-ink dark:text-paper selection:bg-signal selection:text-ink">
      <header className="border-b-2 border-ink dark:border-paper/20">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
          <a href="#top" className="flex items-center gap-3">
            <Image src="/chatex-logo.svg" width={36} height={36} alt="" priority />
            <span className="text-xl font-extrabold [font-stretch:115%]">Chatex</span>
          </a>
          <nav className="flex items-center gap-2 sm:gap-4">
            <a
              href={GITHUB_URL}
              className="hidden px-2 py-1 text-sm font-medium underline-offset-4 hover:underline sm:inline"
            >
              Source code
            </a>
            <ModeToggle />
            <SignInAcc>
              <Button
                data-testid="sign-in-account"
                variant="ghost"
                className="font-semibold text-ink hover:bg-ink/5 dark:text-paper dark:hover:bg-paper/10"
              >
                Log in
              </Button>
            </SignInAcc>
          </nav>
        </div>
      </header>

      <main id="top">
        <section className="mx-auto grid max-w-6xl gap-12 px-5 pb-20 pt-14 sm:px-8 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:pt-20">
          <div>
            <h1 className="text-[clamp(3.25rem,10vw,7.5rem)] font-black uppercase leading-[0.88] [font-stretch:62%]">
              Shout
              <br />
              out loud.
            </h1>
            <p className="mt-8 max-w-[34rem] text-lg leading-relaxed text-ink/75 dark:text-paper/75">
              Chatex is a small social network. Post short shouts, follow
              people, reshout what you like and keep the conversation going in
              direct messages.
            </p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <SignUpAcc>
                <div data-testid="sign-up-account" className="w-full sm:w-auto">
                  <Button
                    size="lg"
                    className="h-12 w-full rounded-md border-2 border-ink bg-signal px-7 text-base font-bold text-ink hover:bg-signal/85 dark:border-signal"
                  >
                    Create account
                  </Button>
                </div>
              </SignUpAcc>
              <SignInAcc>
                <div className="w-full sm:w-auto">
                  <Button
                    size="lg"
                    variant="outline"
                    className="h-12 w-full rounded-md border-2 border-ink bg-transparent px-7 text-base font-bold text-ink hover:bg-ink/5 dark:border-paper/40 dark:text-paper dark:hover:bg-paper/10"
                  >
                    Log in
                  </Button>
                </div>
              </SignInAcc>
            </div>
          </div>

          <figure className="relative">
            <div className="absolute -bottom-3 -right-3 h-full w-full rounded-lg bg-signal" aria-hidden />
            <div className="relative overflow-hidden rounded-lg border-2 border-ink bg-white dark:border-paper/30">
              <Image
                src="/home.jpg"
                width={1600}
                height={1000}
                priority
                alt="The Chatex home feed"
                className="h-auto w-full object-cover object-top"
              />
            </div>
          </figure>
        </section>

        <section className="border-t-2 border-ink bg-white dark:border-paper/20 dark:bg-ink">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
            <h2 className="text-3xl font-extrabold [font-stretch:80%] sm:text-4xl">
              What you can do
            </h2>
            <div className="mt-14 space-y-20">
              {features.map((f, i) => (
                <div
                  key={f.title}
                  className="grid items-center gap-8 md:grid-cols-2 md:gap-14"
                >
                  <div className={i % 2 === 1 ? "md:order-2" : undefined}>
                    <h3 className="text-2xl font-bold">{f.title}</h3>
                    <p className="mt-3 max-w-md text-base leading-relaxed text-ink/70 dark:text-paper/70">
                      {f.text}
                    </p>
                  </div>
                  <Image
                    src={f.image}
                    alt={f.alt}
                    width={800}
                    height={600}
                    className="h-auto w-full rounded-md border border-ink/15 dark:border-paper/15"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t-2 border-ink dark:border-paper/20">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[1fr_1.4fr]">
            <div>
              <h2 className="text-3xl font-extrabold [font-stretch:80%] sm:text-4xl">
                How it&apos;s built
              </h2>
              <p className="mt-5 max-w-md leading-relaxed text-ink/75 dark:text-paper/75">
                I built Chatex to learn Java and Spring Boot on the backend and
                Docker for the infrastructure, while going deeper with Next.js
                on the frontend. Frontend and backend are two separate apps
                that talk over REST and WebSocket.
              </p>
              <a
                href={GITHUB_URL}
                className="mt-6 inline-block border-b-2 border-signal pb-0.5 font-semibold hover:border-ink dark:hover:border-paper"
              >
                Read the source on GitHub
              </a>
            </div>
            <dl className="divide-y divide-ink/15 border-y border-ink/15 dark:divide-paper/15 dark:border-paper/15">
              {stack.map((s) => (
                <div key={s.term} className="grid gap-1 py-5 sm:grid-cols-[8rem_1fr] sm:gap-6">
                  <dt className="font-bold">{s.term}</dt>
                  <dd className="leading-relaxed text-ink/75 dark:text-paper/75">{s.detail}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="bg-signal text-ink">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-5 py-14 sm:px-8 md:flex-row md:items-center">
            <p className="text-3xl font-black uppercase leading-none [font-stretch:62%] sm:text-5xl">
              Your first shout is one sign-up away.
            </p>
            <SignUpAcc>
              <div className="shrink-0">
                <Button
                  size="lg"
                  className="h-12 rounded-md bg-ink px-7 text-base font-bold text-paper hover:bg-ink/90"
                >
                  Create account
                </Button>
              </div>
            </SignUpAcc>
          </div>
        </section>
      </main>

      <footer className="border-t-2 border-ink dark:border-paper/20">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-8 text-sm text-ink/70 sm:flex-row sm:justify-between sm:px-8 dark:text-paper/70">
          <span>Built by Umejr Dzinovic as a learning project.</span>
          <a href={GITHUB_URL} className="underline underline-offset-4 hover:text-ink dark:hover:text-paper">
            github.com/Umex10/chatex
          </a>
        </div>
      </footer>
    </div>
  );
}
