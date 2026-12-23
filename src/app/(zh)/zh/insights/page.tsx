import { Hub, metadata as makeMetadata } from '@/insights/Hub';
export const metadata = makeMetadata('zh');
export default function Page() { return <Hub lang="zh" />; }
