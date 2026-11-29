import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About",
  description: "About Dato Sebiskveradze, the developer behind Made by Seby.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="studio-wrap">
      <section className="studio-page-intro studio-about">
        <h1>Hi, I’m Dato.</h1>
        <p>Made by Seby is a home for the web and mobile projects I build. They range from a streetwear storefront to a workout planner and a scorekeeper for the Georgian card game Joker.</p>
        <p>I work with React, Next.js, and React Native. I enjoy taking a project from the first sketch to something people can actually use.</p>
        <a className="studio-button" href="mailto:sebiskveradzed@gmail.com">Get in touch</a>
      </section>
    </div>
  );
}
