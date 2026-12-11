"use client";

import { motion, type Variants } from "framer-motion";
import { ThemedCard } from "@/shared/components";

export type CareerJob = {
  _id: string;
  title: string;
  salaryRange?: string;
  experienceLevel?: string;
  deadline?: string;
  responsibilities?: string[];
  requirements?: string[];
  skills?: string[];
  applyLink: string;
};

type CareerListProps = {
  jobs: CareerJob[];
  locale: string;
  labels: {
    salary: string;
    experience: string;
    deadline: string;
    responsibilities: string;
    requirements: string;
    skills: string;
  };
  applyNow: string;
  emptyMessage: string;
};

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 30, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  },
};

const toList = (value: unknown): string[] =>
  Array.isArray(value) ? value.map(String) : value ? [String(value)] : [];

export default function CareerList({
  jobs,
  locale,
  labels,
  applyNow,
  emptyMessage,
}: CareerListProps) {
  if (!jobs.length) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-[#45B7BA]/10 bg-[#032131]/20 p-12 py-30 text-center backdrop-blur-md">
        <p className="text-lg font-medium text-gray-400">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.1 }}
      className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8"
    >
      {jobs.map((job) => {
        const sections: Array<[string, string[], string]> = [
          ["responsibilities", toList(job.responsibilities), labels.responsibilities],
          ["requirements", toList(job.requirements), labels.requirements],
          ["skills", toList(job.skills), labels.skills],
        ];

        return (
          <motion.div key={job._id} variants={cardVariants} className="h-full">
            <ThemedCard className="group relative flex h-full flex-col justify-between rounded-3xl bg-[#032131]/30 p-6 backdrop-blur-md transition-all duration-300 hover:border-[#45B7BA]/40 hover:shadow-[0_10px_30px_rgba(69,183,186,0.15)] sm:p-7">
              <div>
                <h2 className="mb-4 text-xl font-bold text-white transition-colors group-hover:text-[#45B7BA] sm:text-2xl">
                  {job.title}
                </h2>
                <div className="mb-6 flex flex-wrap gap-2 text-xs text-gray-300">
                  {job.salaryRange && <MetaBadge label={labels.salary} value={job.salaryRange} />}
                  {job.experienceLevel && <MetaBadge label={labels.experience} value={job.experienceLevel} />}
                  {job.deadline && (
                    <MetaBadge
                      label={labels.deadline}
                      value={new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(
                        new Date(`${job.deadline}T00:00:00`)
                      )}
                    />
                  )}
                </div>
                <div className="mb-8 space-y-3">
                  {sections.map(([key, items, label]) =>
                    items.length ? (
                      <details key={key} className="rounded-xl border border-[#45B7BA]/10 bg-black/10 p-3 transition-colors hover:border-[#45B7BA]/25">
                        <summary className="cursor-pointer list-none text-xs font-semibold uppercase tracking-widest text-[#45B7BA]">
                          {label}
                        </summary>
                        <ul className="mt-3 space-y-2 text-sm leading-relaxed text-gray-300">
                          {items.map((item) => (
                            <li key={item} className="flex gap-2">
                              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#45B7BA]" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </details>
                    ) : null
                  )}
                </div>
              </div>
              <motion.a
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                href={job.applyLink}
                target="_blank"
                rel="noreferrer"
                className="block w-full rounded-full bg-gradient-to-r from-[#45B7BA] to-[#2F8FA0] px-6 py-3.5 text-center text-sm font-bold tracking-wide text-black transition-shadow duration-300 hover:shadow-[0_0_30px_rgba(69,183,186,0.4)]"
              >
                {applyNow}
              </motion.a>
            </ThemedCard>
          </motion.div>
        );
      })}
    </motion.div>
  );
}

function MetaBadge({ label, value }: { label: string; value: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#45B7BA]/20 bg-white/5 px-3 py-1.5 backdrop-blur-sm">
      <span className="font-medium text-[#45B7BA]">{label}:</span>
      {value}
    </span>
  );
}
