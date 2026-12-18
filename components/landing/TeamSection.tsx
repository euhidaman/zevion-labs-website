const institutions = [
  { name: "National Taiwan University", logo: "/logos/ntu.svg" },
  { name: "National Taiwan University of Science and Technology", logo: "/logos/ntust.png", style: "" },
  { name: "Mila", logo: "/logos/mila.png" },
  { name: "Heilbronn University of Applied Sciences", logo: "/logos/heilbronn.png" },
  { name: "Université de Montréal", logo: "/logos/udem.svg" },
  { name: "École Polytechnique", logo: "/logos/polytechnique.png", style: "brightness-0 dark:brightness-100" },
];

export function TeamSection() {
  return (
    <section className="border-border border-y py-12" aria-labelledby="team-heading">
      <h2 id="team-heading" className="text-label text-center text-sm font-medium">
        Our researchers come from
      </h2>
      <ul className="mt-10 grid grid-cols-2 items-center gap-x-8 gap-y-10 sm:grid-cols-3 lg:grid-cols-6">
        {institutions.map((item) => (
          <li key={item.name} className="flex justify-center">
            <img
              src={item.logo}
              alt={item.name}
              title={item.name}
              className={`h-14 w-auto max-w-full object-contain lg:h-16 ${
                "style" in item ? item.style : "dark:brightness-0 dark:invert"
              }`}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
