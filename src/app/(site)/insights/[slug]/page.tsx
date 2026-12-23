import { Hub, metadata as makeMetadata } from '@/insights/Hub';
import { articles } from '@/insights/catalog';
export const dynamicParams = false;
export function generateStaticParams() { return articles.map(({slug}) => ({slug})); }
type Props = { params: Promise<{slug: string}> };
export async function generateMetadata({params}: Props) { return makeMetadata('en', (await params).slug); }
export default async function Page({params}: Props) { return <Hub lang="en" slug={(await params).slug} />; }
