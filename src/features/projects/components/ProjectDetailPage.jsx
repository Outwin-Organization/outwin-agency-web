import Image from "next/image";
import { NavbarWrapper, Footer } from "@/components/layouts";

export default function ProjectDetailPage({ project }) {
  if (!project) {
    return (
      <main className="min-h-screen bg-black pt-24 sm:pt-32 md:pt-40 lg:pt-44">
        <NavbarWrapper />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="bg-[#032131] rounded-3xl border border-[#45B7BA]/30 shadow-[0_26px_80px_rgba(0,0,0,0.85)] p-6 sm:p-10 text-center">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              Project not available
            </h1>
            <p className="mt-3 text-gray-300">Please try again later.</p>
          </div>
        </div>
        <Footer />
      </main>
    );
  }

  const results = Array.isArray(project.results) ? project.results : [];
  const technologies = Array.isArray(project.technologies)
    ? project.technologies
    : [];
  const gallery = Array.isArray(project.gallery) ? project.gallery : [];
  const relatedProjects = Array.isArray(project.relatedProjects)
    ? project.relatedProjects
    : [];

  return (
    <main className="min-h-screen bg-black pt-24 sm:pt-32 md:pt-40 lg:pt-44">
      <NavbarWrapper />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="bg-gradient-to-br from-[#003349] to-[#002233] rounded-3xl border border-[#45B7BA]/20 shadow-2xl shadow-teal-900/30 overflow-hidden">
          <div className="p-6 sm:p-8 md:p-10">
            <div className="flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white">
                  {project.title || "Untitled Project"}
                </h1>

                {(project.category || project.year) && (
                  <div className="flex flex-wrap items-center gap-2">
                    {project.category && (
                      <span className="inline-flex items-center rounded-full bg-[#00445C] px-4 py-2 text-xs font-semibold tracking-wide text-white border border-white/10">
                        {project.category}
                      </span>
                    )}
                    {project.year && (
                      <span className="inline-flex items-center rounded-full bg-black/30 px-4 py-2 text-xs font-semibold tracking-wide text-white border border-white/10">
                        {project.year}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {(project.client || project.timeTaken) && (
                <div className="flex flex-wrap gap-3 text-sm text-gray-300">
                  {project.client && (
                    <span className="inline-flex items-center gap-2">
                      <span className="text-gray-400">Client:</span>
                      <span className="text-white/90 font-semibold">
                        {project.client}
                      </span>
                    </span>
                  )}
                  {project.timeTaken && (
                    <span className="inline-flex items-center gap-2">
                      <span className="text-gray-400">Time Taken:</span>
                      <span className="text-white/90 font-semibold">
                        {project.timeTaken}
                      </span>
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="mt-8 relative w-full aspect-[16/9] rounded-2xl overflow-hidden border border-white/10">
              <Image
                src={project.imageUrl || "/images/project-placeholder.jpg"}
                alt={project.title || "Project"}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 80vw, 1200px"
                className="object-cover"
                priority
              />
            </div>

            {project.description && (
              <div className="mt-8">
                <h2 className="text-lg font-semibold text-[#45B7BA] uppercase tracking-wider">
                  Overview
                </h2>
                <p className="mt-3 text-gray-200 leading-relaxed">
                  {project.description}
                </p>
              </div>
            )}

            {(project.challenge || project.solution) && (
              <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
                {project.challenge && (
                  <div className="bg-black/30 rounded-2xl border border-white/10 p-6">
                    <h3 className="text-sm font-semibold text-[#45B7BA] uppercase tracking-wider">
                      Challenge
                    </h3>
                    <p className="mt-3 text-gray-200 leading-relaxed">
                      {project.challenge}
                    </p>
                  </div>
                )}

                {project.solution && (
                  <div className="bg-black/30 rounded-2xl border border-white/10 p-6">
                    <h3 className="text-sm font-semibold text-[#45B7BA] uppercase tracking-wider">
                      Solution
                    </h3>
                    <p className="mt-3 text-gray-200 leading-relaxed">
                      {project.solution}
                    </p>
                  </div>
                )}
              </div>
            )}

            {results.length > 0 && (
              <div className="mt-10 bg-black/30 rounded-2xl border border-white/10 p-6">
                <h3 className="text-sm font-semibold text-[#45B7BA] uppercase tracking-wider">
                  Results
                </h3>
                <ul className="mt-4 space-y-2 text-gray-200">
                  {results.map((item, idx) => (
                    <li key={idx} className="flex gap-3">
                      <span className="mt-1 h-2 w-2 rounded-full bg-[#45B7BA] flex-shrink-0" />
                      <span className="leading-relaxed">{String(item)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {technologies.length > 0 && (
              <div className="mt-10">
                <h3 className="text-sm font-semibold text-[#45B7BA] uppercase tracking-wider">
                  Technologies
                </h3>
                <div className="mt-4 flex flex-wrap gap-2">
                  {technologies.map((tech) => (
                    <span
                      key={tech}
                      className="bg-[#006781] text-white text-xs font-medium px-3 py-2 rounded-full border border-white/10"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {gallery.length > 0 && (
              <div className="mt-12">
                <h3 className="text-sm font-semibold text-[#45B7BA] uppercase tracking-wider">
                  Gallery
                </h3>
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {gallery.map((src, idx) => (
                    <div
                      key={`${src}-${idx}`}
                      className="relative w-full aspect-[16/10] rounded-2xl overflow-hidden border border-white/10"
                    >
                      <Image
                        src={src}
                        alt={`${project.title || "Project"} gallery ${idx + 1}`}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {relatedProjects.length > 0 && (
              <div className="mt-12">
                <h3 className="text-sm font-semibold text-[#45B7BA] uppercase tracking-wider">
                  Related Projects
                </h3>
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {relatedProjects.map((p) => (
                    <a
                      key={p.slug || p.title}
                      href={p.slug ? `/projects/${p.slug}` : "#"}
                      className="group bg-black/30 rounded-2xl border border-white/10 p-5 hover:border-[#45B7BA]/50 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-white font-semibold group-hover:text-[#45B7BA] transition-colors">
                            {p.title || "Untitled"}
                          </p>
                          {p.category && (
                            <p className="mt-1 text-xs text-gray-400">{p.category}</p>
                          )}
                        </div>
                        <span className="text-[#45B7BA] text-sm">↗</span>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </main>
  );
}
