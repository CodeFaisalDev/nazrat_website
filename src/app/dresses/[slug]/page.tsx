import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { DRESSES } from "@/data/dresses";
import DressDetailClient from "@/components/DressDetailClient";

export function generateStaticParams() {
  return DRESSES.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const dress = DRESSES.find((d) => d.slug === slug);
  if (!dress) return { title: "NAZARAT — Couture Silhouette" };
  return {
    title: `${dress.fullName} — NAZARAT Couture`,
    description: dress.subtitle,
  };
}

export default async function DressDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const dress = DRESSES.find((d) => d.slug === slug);
  if (!dress) notFound();
  return <DressDetailClient dress={dress} />;
}
