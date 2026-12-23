import { Hub, metadata as makeMetadata } from '@/insights/Hub';
export const metadata = makeMetadata('en');
export default function Page() { return <Hub lang="en" />; }
